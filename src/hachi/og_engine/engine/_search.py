"""The three retrieval passes: BM25 search, peek, and resolve."""

import bisect
import math
from typing import Any

from hachi.og_engine.engine._base import _EngineBase
from hachi.og_engine.engine._tokens import (
    _MIN_PREFIX_SOURCE_LEN,
    ALL_BLOCKS,
    DEFAULT_LOAD_BLOCKS,
    _tokenize,
    estimate_tokens,
)


class _SearchMixin(_EngineBase):
    """Find skills by query and render them a pass at a time."""

    def _rebuild_sorted_tokens(self) -> None:
        """Rebuild the sorted token list from ``_token_index`` keys.

        Called lazily before a prefix search when new tokens were added since the last
        rebuild. Sorting is O(V log V) but amortized over many queries:
        ``load_directory`` is called once at boot and searches happen repeatedly.
        """
        self._sorted_tokens = sorted(self._token_index.keys())
        self._sorted_tokens_dirty = False

    def _prefix_matched_qids(self, qt: str) -> set[str]:
        """Return all qualified node IDs reachable via prefix-of-``qt`` tokens.

        A token in ``_token_index`` qualifies when it is:
        - at least ``_MIN_PREFIX_SOURCE_LEN`` characters long (distinct from
          the shorter ``_MIN_TOKEN_LEN`` used for exact-match indexing, because a 2-3
          char token is too short a prefix source and over-matches unrelated
          longer words),
        - a proper prefix of ``qt`` (tok != qt, and qt.startswith(tok)).

        Uses a sorted token list + ``bisect`` for O(log V) range entry instead of the
        original O(V) full-scan.  Results are identical to the naïve scan.

        Args:
            qt: A single query token (already lower-cased and stopword-filtered).

        Returns:
            Set of qualified node IDs that match any prefix token.
        """
        if self._sorted_tokens_dirty:
            self._rebuild_sorted_tokens()

        result: set[str] = set()
        tokens = self._sorted_tokens
        if not tokens:
            return result

        # All potential prefix tokens start at or after the minimum prefix of qt.
        # Use qt itself as the upper bound because a prefix must be strictly shorter.
        min_prefix = qt[:_MIN_PREFIX_SOURCE_LEN]
        lo = bisect.bisect_left(tokens, min_prefix)
        for i in range(lo, len(tokens)):
            tok = tokens[i]
            # Once the token sorts past qt, no further token can be a prefix of qt.
            if tok >= qt:
                break
            if len(tok) >= _MIN_PREFIX_SOURCE_LEN and qt.startswith(tok):
                result.update(self._token_index[tok])
        return result

    def search(self, query: str) -> list[dict[str, str]]:
        """Search the skill index by keyword matching against a natural language query.

        Returns a lightweight list of matching node summaries (name + role + keywords)
        so the agent can decide which skill to load in full.

        Args:
            query: A natural language query or keyword string from the agent.

        Returns:
            A list of dicts with 'name', 'role', 'keywords', and 'source_file' for each match,
            ranked by BM25 relevance score descending.
        """
        self._pass1_count += 1
        query_tokens = _tokenize(query)
        if not query_tokens:
            return []

        N = len(self._doc_len)
        if N == 0:
            return []
        avg_dl = sum(self._doc_len.values()) / N
        k1, b = 1.5, 0.75

        # Collect candidates via token index.  For each query token, also check
        # prefix-match (e.g. "deployment" → "deploy") so stemming-style recall works.
        # Prefix search uses bisect on _sorted_tokens for O(log V) lookup
        # instead of an O(V) full dict-key scan.
        #
        # Build prefix_qids_per_token in the same pass so _prefix_matched_qids
        # is called exactly once per query token (not once here for candidate
        # collection and again below for the BM25 scoring dict).
        candidate_qids: set[str] = set()
        prefix_qids_per_token: dict[str, set[str]] = {}
        for qt in query_tokens:
            for qid in self._token_index.get(qt, []):
                candidate_qids.add(qid)
            # Prefix match: index token is a prefix of the query token (O(log V))
            pqids = self._prefix_matched_qids(qt)
            prefix_qids_per_token[qt] = pqids
            candidate_qids.update(pqids)

        if not candidate_qids:
            return []

        # BM25 scoring: binary TF (presence) per token per doc
        scores: dict[str, float] = {}
        for qid in candidate_qids:
            node = self._nodes.get(qid)
            if node is None or not self._is_visible(node) or not self._is_skill_node(node):
                continue

            dl = self._doc_len.get(qid, 0)
            score = 0.0
            for qt in query_tokens:
                # Determine whether this query token matches anything in this doc
                tf = 1 if qt in self._token_index and qid in self._token_index[qt] else 0
                if tf == 0:
                    # Check prefix-matched tokens using pre-computed bisect result (O(1))
                    if qid in prefix_qids_per_token[qt]:
                        tf = 1
                if tf == 0:
                    continue

                # Use DF of the actual matched token (exact or closest prefix)
                df = self._df.get(qt, len(self._token_index.get(qt, [])))
                df = max(df, 1)
                idf = math.log((N - df + 0.5) / (df + 0.5) + 1.0)
                norm = k1 * (1 - b + b * dl / max(avg_dl, 1))
                score += idf * tf * (k1 + 1) / (tf + norm)

            if score > 0:
                scores[qid] = score

        # Sort by final score descending; use priority as a tiebreaker so nodes
        # with identical relevance respect their ::traverse priority annotation.
        _PRIORITY_ORDER = {"high": 0, "normal": 1, "low": 2}

        def _sort_key(qid: str) -> tuple[float, int]:
            final_score = -scores[qid]  # negate: lower = better (descending sort)
            priority_rank = _PRIORITY_ORDER.get(
                (self._nodes[qid].traverse or {}).get("priority", "normal"), 1
            )
            return (final_score, priority_rank)

        sorted_qids = sorted(scores, key=_sort_key)
        results = []
        for qid in sorted_qids:
            node = self._nodes.get(qid)
            if node is not None:
                results.append(
                    {
                        "name": node.name,
                        "role": node.role,
                        "keywords": ", ".join(node.keywords),
                        "source_file": node.source_file,
                    }
                )
        return results

    def get_usage_counters(self) -> dict[str, int]:
        """Return M7 pass-depth counters accumulated since last reset."""
        return {
            "pass1_search": self._pass1_count,
            "pass2_peek": self._pass2_count,
            "pass3_resolve": self._pass3_count,
        }

    def reset_usage_counters(self) -> None:
        """Reset M7 pass-depth counters to zero (call before a benchmark run)."""
        self._pass1_count = 0
        self._pass2_count = 0
        self._pass3_count = 0

    def peek(self, names: list[str]) -> dict[str, Any]:
        """Pass 2: return the compressed view of one or more nodes.

        This is the cheap middle step of the 3-pass model. For each requested
        node it returns only the ``dense`` summary (the ~15-token compression),
        any ``warning`` (warnings always surface), the names of required
        dependencies, and a manifest of which heavy blocks exist and roughly how
        many tokens each would cost in a full load. It deliberately does NOT
        return ``full``/``steps``/``code`` bodies; the agent reads this to
        decide whether a Pass-3 ``load_skill`` is even necessary.

        Args:
            names: One or more node identifiers to peek at.

        Returns:
            A dict mapping each requested name to its compressed view, or to an
            ``{"error": ...}`` entry if the node is unknown.
        """
        self._pass2_count += 1
        result: dict[str, Any] = {}
        for name in names:
            qid = self._resolve_name(name)
            node = self._nodes.get(qid) if qid else None
            if not node or not self._is_visible(node):
                result[name] = {"error": f"Skill '{name}' not found."}
                continue

            available: dict[str, int] = {}
            if node.full:
                available["full"] = estimate_tokens(node.full)
            if node.steps:
                available["steps"] = estimate_tokens("\n".join(node.steps))
            if node.code_blocks:
                available["code"] = estimate_tokens("\n".join(node.code_blocks.values()))
            if node.table:
                available["table"] = estimate_tokens(node.table)
            if node.list_items:
                available["list"] = estimate_tokens("\n".join(node.list_items))
            if node.example:
                available["example"] = estimate_tokens(node.example)
            if node.assertions:
                available["assertions"] = estimate_tokens("\n".join(node.assertions))
            if node.note:
                available["note"] = estimate_tokens(node.note)
            if node.reference:
                available["reference"] = estimate_tokens(str(node.reference))

            result[name] = {
                "dense": node.dense or node.summary or "",
                "warning": node.warning,
                "requires": list(node.requires),
                "available_blocks": available,
                "traverse": node.traverse or {},
            }
        return result

    def resolve_node(self, name: str, blocks: list[str] | None = None) -> str:
        """Pass 3: render a single node's heavy content, optionally a subset.

        Renders only the requested ``blocks`` (or :data:`DEFAULT_LOAD_BLOCKS`
        when none are given). Passing ``["all"]`` expands to :data:`ALL_BLOCKS`.

        This does NOT recursively expand the ``->[:requires]`` dependency tree.
        Dependencies are listed by name in a footer so the agent can choose to
        ``load_skill`` them only if needed. This keeps loading selective instead
        of an all-or-nothing dump.

        Args:
            name: The node identifier.
            blocks: Optional list of block names to render (e.g. ``["steps"]``),
                or ``["all"]`` for everything. Defaults to the execution set.

        Returns:
            A formatted string containing only the requested content.
        """
        self._pass3_count += 1
        qid = self._resolve_name(name)
        node = self._nodes.get(qid) if qid else None
        if not node or not self._is_visible(node):
            return f"Error: Skill '{name}' not found in the loaded skills."

        selected = list(blocks) if blocks else list(DEFAULT_LOAD_BLOCKS)
        if "all" in selected:
            selected = list(ALL_BLOCKS)
        want = set(selected)

        sections = [f"=== SKILL: {node.name} (role: {node.role}) ==="]

        if "warning" in want and node.warning:
            sections.append(f"\n⚠️ WARNING: {node.warning}")
        if "dense" in want and node.dense:
            sections.append(f"\n--- Summary (dense) ---\n{node.dense}")
        if "summary" in want and node.summary:
            sections.append(f"\n--- Summary ---\n{node.summary}")
        if "full" in want and node.full:
            sections.append(f"\n--- Full Details ---\n{node.full}")
        if "steps" in want and node.steps:
            sections.append("\n--- Steps ---")
            for i, step in enumerate(node.steps, 1):
                sections.append(f"  {i}. {step}")
        if "code" in want:
            for lang, code in node.code_blocks.items():
                sections.append(f"\n--- Code [{lang}] ---\n{code}")
        if "table" in want and node.table:
            sections.append(f"\n--- Data ---\n{node.table}")
        if "list" in want and node.list_items:
            sections.append("\n--- Items ---")
            for item in node.list_items:
                sections.append(f"  {item}")
        if "example" in want and node.example:
            sections.append(f"\n--- Example ---\n{node.example}")
        if "note" in want and node.note:
            sections.append(f"\n--- Note ---\n{node.note}")
        if "reference" in want and node.reference:
            ref_parts = [f"{k}: {v}" for k, v in node.reference.items()]
            sections.append("\n--- Reference ---\n" + "\n".join(ref_parts))
        if "assertions" in want and node.assertions:
            sections.append("\n--- MANDATORY ASSERTIONS (run these before proceeding) ---")
            for assertion in node.assertions:
                sections.append(f"  - {assertion}")
            sections.append(
                f'  Call check_skill_assertions(name="{node.name}", params=...) with your '
                "intended parameter values before executing this skill's steps."
            )
        if "edges" in want and node.edges:
            sections.append("\n--- Relationships ---")
            for edge in node.edges:
                sections.append(f"  {edge}")

        # Dependency footer: names only. The agent expands these on demand
        # rather than the engine pulling the whole tree at full content.
        deps = list(node.requires)
        for edge_line in node.edges:
            if "[:requires]" in edge_line:
                dep_id = edge_line.split("]")[-1].strip()
                if dep_id and dep_id not in deps:
                    deps.append(dep_id)
        if deps:
            sections.append(
                "\n--- Dependencies (call load_skill on these only if needed) ---\n"
                f"  {', '.join(deps)}"
            )

        return "\n".join(sections)

    def resolve_context(self, name: str) -> str:
        """Pass 3 with default blocks: the behavioral context for a skill node.

        Thin wrapper over :meth:`resolve_node` that renders the execution-default
        block set. Kept for backward compatibility with existing callers.

        Args:
            name: The node identifier.

        Returns:
            A formatted string containing the node's execution-critical content.
        """
        return self.resolve_node(name)

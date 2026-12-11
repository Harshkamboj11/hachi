import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

// Regression guard for BB-204: on a phone, the Authoring grid stacks into one
// column. A bare `1fr` track is `minmax(auto, 1fr)`, so the column can't shrink
// below its widest unbreakable content: a code line (`white-space: pre`) or a long
// target name (`nowrap`). That pushed the viewer and the generate panel past the
// right edge, hiding Edit, Generate, Reject, and Apply. The desktop grid already
// uses `minmax(0, 1fr)` for its flexible column for this reason.
//
// Lives outside `src/` for the reason in interactive-css.test.ts (BB-76): it reads
// a stylesheet from disk, which needs `node:fs`.

const HERE = dirname(fileURLToPath(import.meta.url));
const CSS = readFileSync(join(HERE, '..', 'src', 'styles', 'responsive.css'), 'utf-8').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
);

/** The declarations of `selector` inside the phone `@media (max-width: 767px)` block. */
function phoneRule(selector: string): string {
  const start = CSS.indexOf('@media (max-width: 767px)');
  if (start < 0) throw new Error('no phone media block');
  let depth = 0;
  let end = start;
  for (let i = CSS.indexOf('{', start); i < CSS.length; i += 1) {
    if (CSS[i] === '{') depth += 1;
    if (CSS[i] === '}') depth -= 1;
    if (depth === 0) {
      end = i;
      break;
    }
  }
  const block = CSS.slice(start, end);
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rule = new RegExp(`(?:^|[\\s}])${escaped}\\s*\\{([^}]*)\\}`).exec(block);
  if (!rule) throw new Error(`no phone rule for ${selector}`);
  return rule[1];
}

/** True when every flexible track of a `grid-template-columns` value has a zero minimum. */
function shrinks(columns: string): boolean {
  const tracks = columns.replace(/\s*!important\s*$/, '').match(/minmax\([^)]*\)|\S+/g) ?? [];
  return tracks.every((t) => !/\dfr\b/.test(t) || /^minmax\(\s*0(px)?\s*,/.test(t));
}

describe('Authoring on a phone (BB-204)', () => {
  it('tells a shrinkable track from one held open by its content', () => {
    expect(shrinks('minmax(0, 1fr) !important')).toBe(true);
    expect(shrinks('260px minmax(0,1fr)')).toBe(true);
    expect(shrinks('1fr !important')).toBe(false);
    expect(shrinks('minmax(auto, 1fr)')).toBe(false);
  });

  it('lets the stacked grid column shrink below its widest line', () => {
    const columns = /grid-template-columns:\s*([^;]+);/.exec(phoneRule('.hachi-auth-grid'));
    expect(columns).not.toBeNull();
    expect(shrinks(columns?.[1] ?? '')).toBe(true);
  });
});

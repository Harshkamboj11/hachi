import { useEffect, useState } from 'react';
import { useStore } from '../../lib/store/store';
import type { DiffLine } from '../../lib/data/types';
import { applyAuthoring, generateAuthoring } from '../../lib/data/domains/authoring';

/** The patch you draft for the selected target: the prompt, the generated diff, and its error. */
export interface PatchDraft {
  prompt: string;
  setPrompt: (prompt: string) => void;
  /** The generated diff, or null when there is none to review. */
  diff: DiffLine[] | null;
  error: string | null;
  dismissError: () => void;
  isGenerating: boolean;
  generate: () => Promise<void>;
  reject: () => void;
  apply: () => void;
}

/**
 * Hold the patch drafted for `target`, and start over when the target changes.
 *
 * Args:
 *   target: The selected target's name.
 */
export function usePatchDraft(target: string): PatchDraft {
  const rejectPatch = useStore((s) => s.rejectPatch);

  // LOCAL: prompt input and generated diff state
  const [prompt, setPrompt] = useState('');
  const [generatedDiff, setGeneratedDiff] = useState<DiffLine[] | null>(null);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Reset prompt and stale patch when the selected target changes.
  // Clearing generatedDiff prevents a prior target's diff from appearing under
  // the new target's name and being accidentally applied.
  useEffect(() => {
    setPrompt('');
    setGeneratedDiff(null);
    setGenerateError(null);
  }, [target]);

  // Handle Generate button click
  async function generate() {
    if (!target || !prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    setGenerateError(null);
    setGeneratedDiff(null);
    const result = await generateAuthoring(target, prompt.trim());
    setIsGenerating(false);
    if (result.error) {
      setGenerateError(result.error);
    } else {
      setGeneratedDiff(result.diff);
    }
  }

  return {
    prompt,
    setPrompt,
    diff: generatedDiff,
    error: generateError,
    dismissError: () => setGenerateError(null),
    isGenerating,
    generate,
    reject: () => {
      rejectPatch();
      setGeneratedDiff(null);
      setGenerateError(null);
    },
    apply: () => {
      if (target) void applyAuthoring(target).then(() => setGeneratedDiff(null));
    },
  };
}

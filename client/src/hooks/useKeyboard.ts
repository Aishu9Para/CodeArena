import { useEffect } from 'react';

type Modifier = 'ctrl' | 'meta' | 'shift' | 'alt';

interface ShortcutOptions {
  key: string;
  modifiers?: Modifier[];
  onPress: () => void;
  preventDefault?: boolean;
  enabled?: boolean;
}

/**
 * useKeyboard — registers a keyboard shortcut with optional modifiers.
 *
 * @example
 * useKeyboard({ key: 'k', modifiers: ['ctrl'], onPress: () => setOpen(true) });
 */
export function useKeyboard({ key, modifiers = [], onPress, preventDefault = true, enabled = true }: ShortcutOptions) {
  useEffect(() => {
    if (!enabled) return;
    const handler = (e: KeyboardEvent) => {
      const modMatch = modifiers.every(mod => {
        if (mod === 'ctrl') return e.ctrlKey;
        if (mod === 'meta') return e.metaKey;
        if (mod === 'shift') return e.shiftKey;
        if (mod === 'alt') return e.altKey;
        return false;
      });
      if (e.key.toLowerCase() === key.toLowerCase() && modMatch) {
        if (preventDefault) e.preventDefault();
        onPress();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [key, modifiers, onPress, preventDefault, enabled]);
}

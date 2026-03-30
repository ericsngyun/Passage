// Input handling and word matching
import type { Enemy } from './enemies';
import { getEnemies } from './enemies';

export interface TypingResult {
  destroyed: Enemy | null;
  missed: boolean;
}

// Find the best matching enemy for the current input
export function findMatch(input: string): Enemy | null {
  if (input.length === 0) return null;
  const enemies = getEnemies();
  let best: Enemy | null = null;
  let bestTyped = -1;

  for (const e of enemies) {
    if (!e.alive) continue;
    if (e.word.startsWith(input)) {
      // Prefer the enemy with the most already-typed chars, or closest
      if (input.length > bestTyped) {
        best = e;
        bestTyped = input.length;
      }
    }
  }

  if (best) {
    best.typed = input.length;
  }
  return best;
}

// Process a keystroke, return result
export function processKey(key: string, inputBuffer: string): { newBuffer: string; result: TypingResult } {
  if (key === 'Backspace') {
    const newBuffer = inputBuffer.slice(0, -1);
    // Update typed counts
    clearTypedHighlights();
    if (newBuffer.length > 0) findMatch(newBuffer);
    return { newBuffer, result: { destroyed: null, missed: false } };
  }

  if (key.length !== 1 || key < ' ' || key > '~') {
    return { newBuffer: inputBuffer, result: { destroyed: null, missed: false } };
  }

  const newBuffer = inputBuffer + key.toLowerCase();

  // Check for exact full match
  const enemies = getEnemies();
  for (const e of enemies) {
    if (!e.alive) continue;
    if (e.word === newBuffer) {
      e.alive = false;
      clearTypedHighlights();
      return { newBuffer: '', result: { destroyed: e, missed: false } };
    }
  }

  // Check for partial match
  const match = findMatch(newBuffer);
  if (match) {
    return { newBuffer, result: { destroyed: null, missed: false } };
  }

  // No match at all — could be starting a new word or a mistype
  // Try with just the new character
  const singleMatch = findMatch(key.toLowerCase());
  if (singleMatch) {
    return { newBuffer: key.toLowerCase(), result: { destroyed: null, missed: false } };
  }

  // Complete miss
  clearTypedHighlights();
  return { newBuffer: '', result: { destroyed: null, missed: true } };
}

function clearTypedHighlights() {
  for (const e of getEnemies()) {
    e.typed = 0;
  }
}

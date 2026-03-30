// Thin wrapper around @chenglou/pretext
import { prepareWithSegments, layoutNextLine } from '@chenglou/pretext';
import type { PreparedTextWithSegments, LayoutCursor, LayoutLine } from '@chenglou/pretext';

export type { PreparedTextWithSegments, LayoutCursor, LayoutLine };

const WALL_FONT = '11px "Space Mono", monospace';

export function prepareWallText(text: string): PreparedTextWithSegments {
  return prepareWithSegments(text, WALL_FONT);
}

export function nextLine(
  prepared: PreparedTextWithSegments,
  cursor: LayoutCursor,
  maxWidth: number,
): LayoutLine | null {
  return layoutNextLine(prepared, cursor, maxWidth);
}

export function makeCursor(segmentIndex = 0, graphemeIndex = 0): LayoutCursor {
  return { segmentIndex, graphemeIndex };
}

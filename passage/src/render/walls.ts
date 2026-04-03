// Draw left+right wall text columns using layoutNextLine
import { nextLine, makeCursor } from '../engine/layout';
import type { PreparedTextWithSegments, LayoutCursor } from '../engine/layout';
import { ROWS, ROW_H, current } from '../engine/passage';

const WALL_GAP = 4; // px gap between wall text and passage edge

// Each row has its own cursor into the corpus — two independent streams
let leftCursors: LayoutCursor[] = [];
let rightCursors: LayoutCursor[] = [];
let initialized = false;

export function initWallCursors() {
  leftCursors = [];
  rightCursors = [];
  for (let r = 0; r < ROWS; r++) {
    // Stagger cursors so each row starts at a different point in the corpus
    leftCursors.push(makeCursor(r * 7, 0));
    rightCursors.push(makeCursor(r * 11 + 3, 0));
  }
  initialized = true;
}

export function drawWalls(
  ctx: CanvasRenderingContext2D,
  wallPrep: PreparedTextWithSegments,
  scrollY: number,
  canvasW: number,
  canvasH: number,
  playerRow: number,
) {
  if (!initialized) initWallCursors();

  const totalRows = Math.ceil(canvasH / ROW_H) + 2;

  ctx.font = '11px "Space Mono", monospace';
  ctx.textBaseline = 'alphabetic';

  for (let i = 0; i < totalRows; i++) {
    const y = i * ROW_H - (scrollY % ROW_H);
    const r = Math.floor(Math.abs(i + scrollY / ROW_H)) % ROWS;
    const mw = current[r]; // per-line maxWidth — THE core mechanic

    if (mw < 5) continue; // too narrow to render text

    // Depth cue: wall text fades based on distance from player row
    const distFromPlayer = Math.abs(i - playerRow);
    const alpha = 0.10 + 0.18 * Math.max(0, 1 - distFromPlayer / 15);

    // Neon tint: walls shift between cool purple and teal based on row
    const tint = (r % 20) / 20;
    const rr = Math.round(100 + 80 * tint);
    const gg = Math.round(180 - 60 * tint);
    const bb = Math.round(220 + 35 * tint);
    ctx.fillStyle = `rgba(${rr},${gg},${bb},${alpha.toFixed(3)})`;

    const leftEdge = canvasW / 2 - mw / 2;
    const rightEdge = canvasW / 2 + mw / 2;

    // Left wall — text fills from 0 to leftEdge
    const leftW = leftEdge - WALL_GAP;
    if (leftW > 10) {
      const leftLine = nextLine(wallPrep, leftCursors[r], leftW);
      if (leftLine) {
        // Right-align: text ends at leftEdge - WALL_GAP
        ctx.textAlign = 'right';
        ctx.fillText(leftLine.text, leftEdge - WALL_GAP, y + ROW_H - 4);
        leftCursors[r] = leftLine.end;
      }
    }

    // Right wall — text fills from rightEdge to canvasW
    const rightW = canvasW - rightEdge - WALL_GAP;
    if (rightW > 10) {
      const rightLine = nextLine(wallPrep, rightCursors[r], rightW);
      if (rightLine) {
        ctx.textAlign = 'left';
        ctx.fillText(rightLine.text, rightEdge + WALL_GAP, y + ROW_H - 4);
        rightCursors[r] = rightLine.end;
      }
    }
  }

  ctx.textAlign = 'left';
}

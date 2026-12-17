import {
  BUFFER_COLUMNS,
  PIANO_HEIGHT,
  FALL_SPEED,
  INPUT_WINDOW,
  noteNameInKey,
} from './constants';
import { getKeyGeometry, totalColumns } from './keyMapping';
import type { Note, Particle, GameState } from './types';

// Drawn in CSS pixels: MajorArcanum scales the context to the device's pixel
// ratio. The look is the app's: the page black, white hairlines, the key's
// colour on the notes and nowhere in the chrome.

const FONT = "'Glacial Indifference', system-ui, sans-serif";
/** The page; the columns beside the keys a shade darker, out of play. */
const PAGE = '#101012';
const GUTTER = '#0b0b0d';

/**
 * Get the color for a MIDI note — key color if in scale, otherwise muted.
 */
export function getNoteColor(
  midi: number,
  scaleNotes: number[],
  keyColor: string,
): string {
  return scaleNotes.includes(midi) ? keyColor : '#3f3f46';
}

/** A rectangle with its corners eased, where the canvas can. */
function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, w, h, radius);
  else ctx.rect(x, y, w, h);
}

/**
 * Draw the count-in number centered on the canvas.
 */
export function drawCountIn(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  countInNumber: number,
  keyColor: string,
) {
  if (countInNumber > 0) {
    ctx.fillStyle = keyColor;
    ctx.font = `120px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(countInNumber.toString(), width / 2, height / 2 - 50);
  }
}

/**
 * Draw a red vignette flash when a note is missed.
 */
function drawMissFlash(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  intensity: number,
) {
  if (intensity <= 0) return;
  ctx.save();
  ctx.globalAlpha = intensity * 0.3;

  // Edge vignette
  const gradient = ctx.createRadialGradient(
    width / 2,
    height / 2,
    Math.min(width, height) * 0.3,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.7,
  );
  gradient.addColorStop(0, 'transparent');
  gradient.addColorStop(1, '#ef4444');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.restore();
}

/**
 * Draw the full game frame: grid, notes, piano, particles, miss flash.
 */
export function drawGameFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  st: GameState,
  songTime: number,
  notes: Note[],
  particles: Particle[],
  activeMidiNotes: Set<number>,
) {
  const currentBeatTime = 60 / st.bpm;
  const hitY = height - PIANO_HEIGHT;
  const columnWidth = width / totalColumns(st.display);
  // The keys' own columns: everything beside them is out of play.
  const playLeft = BUFFER_COLUMNS * columnWidth;
  const playRight = width - BUFFER_COLUMNS * columnWidth;

  ctx.fillStyle = PAGE;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = GUTTER;
  ctx.fillRect(0, 0, playLeft, height);
  ctx.fillRect(playRight, 0, width - playRight, height);

  // The hit window's early half (the late half is under the keys), faintly
  // in the key's colour.
  const earlyWindow = FALL_SPEED * INPUT_WINDOW;
  ctx.save();
  ctx.globalAlpha = 0.06;
  ctx.fillStyle = st.currentKeyColor;
  ctx.fillRect(playLeft, hitY - earlyWindow, playRight - playLeft, earlyWindow);
  ctx.restore();

  // Beat lines, the bar's first beat brighter.
  const maxVisibleTime = songTime + hitY / FALL_SPEED;
  const startBeat = Math.floor(songTime / currentBeatTime);
  const endBeat = Math.ceil(maxVisibleTime / currentBeatTime);

  ctx.lineWidth = 1;
  for (let b = startBeat; b <= endBeat; b++) {
    const beatT = b * currentBeatTime;
    const y = Math.round(hitY - (beatT - songTime) * FALL_SPEED) + 0.5;
    ctx.strokeStyle =
      b % 4 === 0 ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.05)';
    ctx.beginPath();
    ctx.moveTo(playLeft, y);
    ctx.lineTo(playRight, y);
    ctx.stroke();
  }

  // Lane lines, across the keys' columns only.
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  const columns = totalColumns(st.display);
  for (let i = BUFFER_COLUMNS; i <= columns - BUFFER_COLUMNS; i++) {
    const x = Math.round(i * columnWidth) + 0.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, hitY);
    ctx.stroke();
  }

  // Each chord's symbol in the left gutter, on the bar line where it starts.
  ctx.save();
  ctx.font = `15px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (const label of st.chordLabels) {
    const y = hitY - (label.time - songTime) * FALL_SPEED;
    if (y < 8 || y > hitY + 2) continue;
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillText(label.symbol, playLeft - 12, y);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(playLeft - 8, Math.round(y), 8, 1);
  }
  ctx.restore();

  // Falling notes
  notes.forEach((note) => {
    const dist = (note.time - songTime) * FALL_SPEED;
    const y = hitY - dist;
    const noteHeight = note.duration * currentBeatTime * FALL_SPEED;
    const visualGap = 2;
    const h = noteHeight - visualGap;

    if (y < -h || y - h > height) return;

    const geom = getKeyGeometry(note.midi, width, st.display);
    if (!geom) return;

    const keyColor = getNoteColor(
      note.midi,
      st.currentScaleNotes,
      st.currentKeyColor,
    );
    const gone = note.missed || note.lost;
    const color = note.completed ? '#ffffff' : keyColor;
    const x = geom.x + 2;
    const w = geom.width - 4;

    ctx.save();
    // A missed note fades to a ghost of itself.
    ctx.globalAlpha = gone ? 0.25 : 1;
    ctx.fillStyle = color;
    roundRect(ctx, x, y - h, w, h, 4);
    ctx.fill();
    // A soft light along the top.
    if (!gone) {
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      roundRect(ctx, x, y - h, w, Math.min(3, h), 2);
      ctx.fill();
    }
    ctx.restore();

    // Hold beam
    if (note.isHolding) {
      ctx.save();
      const beamGrad = ctx.createLinearGradient(0, hitY, 0, y);
      beamGrad.addColorStop(0, keyColor);
      beamGrad.addColorStop(1, 'transparent');
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = beamGrad;
      ctx.fillRect(x + 1, y, w - 2, hitY - y);
      ctx.restore();
    }

    // The note's name, where it meets the keys first.
    if (!gone && h >= 18) {
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.font = `13px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(
        noteNameInKey(note.midi, st.keyRootVal),
        geom.x + geom.width / 2,
        y - 5,
      );
    }
  });

  // Piano keyboard
  drawPiano(ctx, width, height, hitY, st, activeMidiNotes, playLeft, playRight);

  // Particles
  particles.forEach((p) => {
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1.0;

  // Miss flash vignette
  if (st.missFlashTime > 0) {
    const elapsed = songTime - st.missFlashTime;
    const duration = 0.3;
    if (elapsed < duration) {
      const intensity = 1 - elapsed / duration;
      drawMissFlash(ctx, width, height, intensity);
    }
  }
}

function drawPiano(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  hitY: number,
  st: GameState,
  activeMidiNotes: Set<number>,
  playLeft: number,
  playRight: number,
) {
  ctx.fillStyle = GUTTER;
  ctx.fillRect(0, hitY, width, PIANO_HEIGHT);

  const first = st.display.low;
  const last = st.display.low + 12 * Math.ceil(st.display.whiteKeys / 7);
  const label = (
    midi: number,
    x: number,
    y: number,
    active: boolean,
    onBlack: boolean,
  ) => {
    const text = st.keyLabels[midi];
    if (!text) return;
    ctx.fillStyle = active ? '#101012' : onBlack ? '#a1a1aa' : '#71717a';
    ctx.font = `${onBlack ? 12 : 13}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(text, x, y);
  };

  // White keys
  for (let i = first; i <= last; i++) {
    const geom = getKeyGeometry(i, width, st.display);
    if (geom && !geom.isBlack) {
      const isActive = activeMidiNotes.has(i);
      ctx.fillStyle = isActive
        ? getNoteColor(i, st.currentScaleNotes, st.currentKeyColor)
        : '#e8e8ea';
      roundRect(ctx, geom.x + 1, hitY + 2, geom.width - 2, PIANO_HEIGHT - 4, 5);
      ctx.fill();
      label(i, geom.x + geom.width / 2, height - 12, isActive, false);
    }
  }

  // Black keys
  for (let i = first; i <= last; i++) {
    const geom = getKeyGeometry(i, width, st.display);
    if (geom && geom.isBlack) {
      const isActive = activeMidiNotes.has(i);
      ctx.fillStyle = isActive
        ? getNoteColor(i, st.currentScaleNotes, st.currentKeyColor)
        : '#1c1c20';
      roundRect(ctx, geom.x, hitY, geom.width, PIANO_HEIGHT * 0.62, 4);
      ctx.fill();
      label(
        i,
        geom.x + geom.width / 2,
        hitY + PIANO_HEIGHT * 0.62 - 8,
        isActive,
        true,
      );
    }
  }

  // The hit line, with a faint glow in the key's colour.
  ctx.save();
  ctx.shadowColor = st.currentKeyColor;
  ctx.shadowBlur = 10;
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fillRect(playLeft, hitY - 1, playRight - playLeft, 2);
  ctx.restore();
}

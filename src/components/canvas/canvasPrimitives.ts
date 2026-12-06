export interface Pt {
  x: number;
  y: number;
}

export const COLORS = {
  ElectricCyan: '#00E5FF',
  ElectricCyanDark: '#0094B8',
  BioEmerald: '#10B981',
  AmberEnzyme: '#F59E0B',
  CrimsonAlert: '#EF4444',
  NeuralIndigo: '#818CF8',
  OncologyViolet: '#C084FC',
  RoseThyroid: '#F43F5E',
  TealThymus: '#14B8A6',
  PinkMarrow: '#F472B6',
  SkyKidney: '#38BDF8',
  PurpleSpleen: '#A855F7',
  PinkGramNeg: '#FB7185',
  VioletGramPos: '#8B5CF6',
  TextPrimaryDark: '#EFF8FF',
  TextPrimaryLight: '#0B1929',
  TextMutedDark: '#93B0CA',
  TextMutedLight: '#526A84',
};

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

export function lerpOffset(a: Pt, b: Pt, t: number): Pt {
  const ct = clamp(t, 0, 1);
  return { x: a.x + (b.x - a.x) * ct, y: a.y + (b.y - a.y) * ct };
}

export function withAlpha(hex: string, alpha: number): string {
  const a = clamp(alpha, 0, 1);
  if (hex.startsWith('rgba') || hex.startsWith('rgb')) {
    return hex;
  }
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const r = parseInt(full.slice(0, 2), 16) || 0;
  const g = parseInt(full.slice(2, 4), 16) || 0;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  return `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
}

export function fillCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string
) {
  if (r <= 0) return;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function strokeCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  lineWidth = 2,
  dash?: number[]
) {
  if (r <= 0) return;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (dash) ctx.setLineDash(dash);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
  ctx.restore();
}

export function fillOval(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, y + h * 0.5, Math.max(1, w * 0.5), Math.max(1, h * 0.5), 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function strokeOval(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  lineWidth = 2,
  dash?: number[]
) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, y + h * 0.5, Math.max(1, w * 0.5), Math.max(1, h * 0.5), 0, 0, Math.PI * 2);
  if (dash) ctx.setLineDash(dash);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
  ctx.restore();
}

export function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, Math.abs(w) * 0.5, Math.abs(h) * 0.5);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, rad);
}

export function fillRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  color: string
) {
  roundedRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

export function strokeRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  color: string,
  lineWidth = 2,
  dash?: number[]
) {
  ctx.save();
  roundedRectPath(ctx, x, y, w, h, r);
  if (dash) ctx.setLineDash(dash);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
  ctx.restore();
}

export function drawLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  lineWidth = 2,
  cap: CanvasLineCap = 'round',
  dash?: number[]
) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  if (dash) ctx.setLineDash(dash);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = cap;
  ctx.stroke();
  ctx.restore();
}

export function drawLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  pos: Pt,
  color: string,
  w: number,
  h: number,
  fontSize = 10,
  bold = true
) {
  ctx.save();
  ctx.font = `${bold ? 700 : 500} ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillStyle = color;
  ctx.textBaseline = 'top';
  const measuredW = Math.min(w - 16, ctx.measureText(text).width);
  const x = clamp(pos.x, 8, Math.max(8, w - measuredW - 10));
  const y = clamp(pos.y, 20, Math.max(20, h - fontSize - 6));
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawSceneLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  pos: Pt,
  color: string,
  w: number,
  h: number
) {
  drawLabel(ctx, text, pos, color, w, h, 9.5, true);
}

export function drawCellLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  pos: Pt,
  color: string,
  w: number,
  h: number
) {
  drawLabel(ctx, text, pos, color, w, h, 9.5, true);
}

export function drawMicroLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  pos: Pt,
  color: string,
  w: number,
  h: number
) {
  drawLabel(ctx, text, pos, color, w, h, 9.5, true);
}

export function drawOutcomeBanner(
  ctx: CanvasRenderingContext2D,
  text: string,
  center: Pt,
  accent: string,
  intensity: number,
  w: number,
  h: number
) {
  if (intensity <= 0.1) return;
  const a = clamp(intensity, 0, 1);
  ctx.save();
  ctx.font = '700 9.5px "Space Grotesk", "Plus Jakarta Sans", sans-serif';
  const textW = ctx.measureText(text).width;
  const boxW = Math.min(w - 20, textW + 16);
  const boxH = 20;
  const bx = clamp(center.x - boxW * 0.5, 10, Math.max(10, w - boxW - 10));
  const by = clamp(center.y - boxH * 0.5, 22, Math.max(22, h - boxH - 8));

  fillRoundRect(ctx, bx, by, boxW, boxH, 7, withAlpha('#07111C', 0.85 * a));
  strokeRoundRect(ctx, bx, by, boxW, boxH, 7, withAlpha(accent, 0.9 * a), 1.5);
  ctx.fillStyle = withAlpha('#EFF8FF', a);
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + 8, by + boxH * 0.5 + 0.5, boxW - 16);
  ctx.restore();
}

export function drawBlockX(
  ctx: CanvasRenderingContext2D,
  center: Pt,
  r: number,
  color: string
) {
  drawLine(ctx, center.x - r, center.y - r, center.x + r, center.y + r, color, 2.8, 'round');
  drawLine(ctx, center.x + r, center.y - r, center.x - r, center.y + r, color, 2.8, 'round');
}

export function drawReceptorCup(
  ctx: CanvasRenderingContext2D,
  center: Pt,
  label: string,
  baseColor: string,
  activeColor: string,
  activation: number,
  w: number,
  h: number,
  effectTag = ''
) {
  const act = clamp(activation, 0, 1);
  const tone = act > 0.35 ? activeColor : baseColor;
  if (act > 0.15) {
    fillCircle(ctx, center.x, center.y, 20, withAlpha(tone, 0.22 * act));
  }
  fillRoundRect(ctx, center.x - 9, center.y - 5, 18, 20, 4, withAlpha(tone, 0.25));
  strokeRoundRect(ctx, center.x - 9, center.y - 5, 18, 20, 4, tone, 2);
  drawLine(ctx, center.x - 11, center.y - 14, center.x - 5, center.y - 5, tone, 2.6, 'round');
  drawLine(ctx, center.x + 11, center.y - 14, center.x + 5, center.y - 5, tone, 2.6, 'round');
  drawSceneLabel(ctx, label, { x: center.x - 20, y: center.y - 28 }, tone, w, h);
  if (effectTag && act > 0.3) {
    drawSceneLabel(ctx, effectTag, { x: center.x - 20, y: center.y + 18 }, withAlpha(activeColor, act), w, h);
  }
}

export function drawIonChannel(
  ctx: CanvasRenderingContext2D,
  center: Pt,
  label: string,
  color: string,
  openAmount: number,
  w: number,
  h: number,
  blocked = false
) {
  const gap = 4 + 7 * clamp(openAmount, 0, 1);
  fillRoundRect(ctx, center.x - gap - 8, center.y - 14, 8, 28, 3, withAlpha(color, 0.28));
  strokeRoundRect(ctx, center.x - gap - 8, center.y - 14, 8, 28, 3, color, 1.8);
  fillRoundRect(ctx, center.x + gap, center.y - 14, 8, 28, 3, withAlpha(color, 0.28));
  strokeRoundRect(ctx, center.x + gap, center.y - 14, 8, 28, 3, color, 1.8);
  if (blocked) {
    fillCircle(ctx, center.x, center.y, 5, COLORS.CrimsonAlert);
    drawBlockX(ctx, center, 8, COLORS.CrimsonAlert);
  }
  drawSceneLabel(ctx, label, { x: center.x - 22, y: center.y - 28 }, color, w, h);
}

export function drawEnzymePocket(
  ctx: CanvasRenderingContext2D,
  center: Pt,
  label: string,
  color: string,
  w: number,
  h: number,
  locked = false,
  progress = 1
) {
  const r = 14;
  fillCircle(ctx, center.x, center.y, r, withAlpha(color, 0.22));
  strokeCircle(ctx, center.x, center.y, r, color, 2.2);
  if (locked && progress > 0.25) {
    drawBlockX(ctx, center, 7.5, COLORS.CrimsonAlert);
  } else {
    fillCircle(ctx, center.x, center.y, 4.5, withAlpha(color, 0.78));
  }
  drawSceneLabel(ctx, label, { x: center.x - 22, y: center.y - 28 }, color, w, h);
}

export function drawTransporterGate(
  ctx: CanvasRenderingContext2D,
  center: Pt,
  label: string,
  color: string,
  w: number,
  h: number,
  blocked = false
) {
  fillRoundRect(ctx, center.x - 13, center.y - 8, 26, 16, 6, withAlpha(color, 0.22));
  strokeRoundRect(ctx, center.x - 13, center.y - 8, 26, 16, 6, color, 2);
  if (blocked) {
    drawBlockX(ctx, center, 7.5, COLORS.CrimsonAlert);
  } else {
    drawLine(ctx, center.x - 6, center.y, center.x + 6, center.y, color, 2, 'round');
  }
  drawSceneLabel(ctx, label, { x: center.x - 18, y: center.y - 22 }, color, w, h);
}

export function drawLigandOrb(
  ctx: CanvasRenderingContext2D,
  center: Pt,
  tag: string,
  color: string,
  w: number,
  h: number,
  radius = 6
) {
  fillCircle(ctx, center.x, center.y, radius * 1.65, withAlpha(color, 0.28));
  fillCircle(ctx, center.x, center.y, radius, color);
  fillCircle(ctx, center.x, center.y, radius * 0.36, 'rgba(255,255,255,0.85)');
  if (tag) {
    drawSceneLabel(ctx, tag, { x: center.x - 14, y: center.y - radius - 13 }, color, w, h);
  }
}

export function drawAntibodyShape(
  ctx: CanvasRenderingContext2D,
  base: Pt,
  color: string,
  scale = 1
) {
  const s = scale;
  drawLine(ctx, base.x, base.y + 10 * s, base.x, base.y, color, 2.8, 'round');
  drawLine(ctx, base.x, base.y, base.x - 8 * s, base.y - 8 * s, color, 2.8, 'round');
  drawLine(ctx, base.x, base.y, base.x + 8 * s, base.y - 8 * s, color, 2.8, 'round');
}

export function drawSceneArrow(
  ctx: CanvasRenderingContext2D,
  start: Pt,
  end: Pt,
  color: string,
  progress = 1
) {
  const tip = lerpOffset(start, end, clamp(progress, 0, 1));
  drawLine(ctx, start.x, start.y, tip.x, tip.y, color, 2.2, 'round');
  if (progress > 0.2) {
    fillCircle(ctx, tip.x, tip.y, 3.5, color);
  }
}

export function drawPentamerRing(
  ctx: CanvasRenderingContext2D,
  center: Pt,
  radius: number,
  color: string,
  highlightSubunitColor: string,
  poreOpenFactor: number
) {
  for (let i = 0; i < 5; i++) {
    const a = ((i * 72 - 90) * Math.PI) / 180;
    const subX = center.x + radius * Math.cos(a);
    const subY = center.y + radius * Math.sin(a);
    const c = i === 0 || i === 2 ? highlightSubunitColor : color;
    fillCircle(ctx, subX, subY, 8, withAlpha(c, 0.34));
    strokeCircle(ctx, subX, subY, 8, c, 2);
  }
  const poreR = 4 + 5 * clamp(poreOpenFactor, 0, 1);
  fillCircle(ctx, center.x, center.y, poreR, withAlpha(COLORS.BioEmerald, 0.25 + 0.35 * poreOpenFactor));
}

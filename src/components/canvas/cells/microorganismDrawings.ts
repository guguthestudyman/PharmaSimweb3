import type {
  BacteriaSubtypeId,
  FungusSubtypeId,
  MechanismVisualProfile,
  ProtozoaSubtypeId,
} from '../../../data/mechanisms/mechanismVisualProfile';
import {
  COLORS,
  clamp,
  drawLine,
  drawMicroLabel,
  drawOutcomeBanner,
  drawTransporterGate,
  fillCircle,
  fillOval,
  fillRoundRect,
  strokeCircle,
  strokeOval,
  strokeRoundRect,
  withAlpha,
} from '../canvasPrimitives';
import { drawMicrobeMechanismOverlay } from './microbeOverlays';

export function drawBacteriaBySubtype(
  ctx: CanvasRenderingContext2D,
  subtype: BacteriaSubtypeId,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  switch (subtype) {
    case 'GRAM_POSITIVA':
      drawBacteriaGramPositiva(ctx, profile, w, h, minD, progress, outcome);
      break;
    case 'GRAM_NEGATIVA':
      drawBacteriaGramNegativa(ctx, profile, w, h, minD, progress, outcome);
      break;
    case 'MICOBACTERIA':
      drawBacteriaMicobacteria(ctx, profile, w, h, minD, progress, outcome);
      break;
    case 'HELICOBACTER_PYLORI':
      drawBacteriaHelicobacterPylori(ctx, profile, w, h, minD, progress, outcome);
      break;
    case 'CLOSTRIDIOIDES_DIFFICILE':
      drawBacteriaClostridioides(ctx, profile, w, h, minD, progress, outcome);
      break;
    case 'TREPONEMA_PALLIDUM':
      drawBacteriaTreponema(ctx, profile, w, h, minD, progress, outcome);
      break;
    case 'PSEUDOMONAS_AERUGINOSA':
      drawBacteriaPseudomonas(ctx, profile, w, h, minD, progress, outcome);
      break;
    case 'MYCOPLASMA_ATIPICA':
      drawBacteriaMycoplasma(ctx, profile, w, h, minD, progress, outcome);
      break;
  }
}

function drawBacteriaGramPositiva(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  const cx = w * 0.56;
  const cy = h * 0.52;
  const rx = minD * 0.34 * (1 + 0.05 * outcome);
  const ry = minD * 0.30 * (1 + 0.05 * outcome);
  const gramViolet = COLORS.VioletGramPos;

  fillOval(ctx, cx - rx, cy - ry, rx * 2, ry * 2, withAlpha(gramViolet, 0.16 * (1 - 0.55 * outcome)));
  strokeOval(
    ctx,
    cx - rx,
    cy - ry,
    rx * 2,
    ry * 2,
    withAlpha(gramViolet, 1 - 0.35 * outcome),
    10,
    outcome > 0.25 ? [20, 12 * outcome] : undefined
  );

  for (let i = 0; i < 10; i++) {
    const a = (i * 36 * Math.PI) / 180;
    drawLine(
      ctx,
      cx + rx * 0.88 * Math.cos(a),
      cy + ry * 0.88 * Math.sin(a),
      cx + rx * 1.1 * Math.cos(a),
      cy + ry * 1.1 * Math.sin(a),
      withAlpha(COLORS.AmberEnzyme, 1 - 0.5 * outcome),
      2.4,
      'round'
    );
  }

  strokeOval(ctx, cx - rx * 0.8, cy - ry * 0.8, rx * 1.6, ry * 1.6, withAlpha(COLORS.ElectricCyan, 1 - 0.45 * outcome), 2.5);
  fillRoundRect(ctx, cx - rx * 0.88, cy - 12, 16, 24, 4, progress > 0.35 ? COLORS.BioEmerald : COLORS.CrimsonAlert);
  strokeOval(ctx, cx - rx * 0.35, cy - ry * 0.3, rx * 0.7, ry * 0.55, withAlpha(COLORS.NeuralIndigo, 1 - 0.4 * outcome), 2.5);
  fillCircle(ctx, cx + rx * 0.42, cy - 14, 8, COLORS.BioEmerald);
  fillCircle(ctx, cx + rx * 0.36, cy + 20, 8, COLORS.BioEmerald);

  if (outcome > 0.15) {
    for (let i = 0; i < 6; i++) {
      const a = ((i * 60 + 15) * Math.PI) / 180;
      const r0 = minD * 0.25;
      const r1 = r0 + minD * 0.18 * outcome;
      drawLine(ctx, cx + r0 * Math.cos(a), cy + r0 * Math.sin(a), cx + r1 * Math.cos(a), cy + r1 * Math.sin(a), withAlpha(COLORS.CrimsonAlert, 0.85 * outcome), 3, 'round');
    }
  }

  drawMicroLabel(ctx, 'Gram (+): Peptidoglicano Espesso + Ác. Teicoico', { x: cx - rx, y: cy - ry - 22 }, gramViolet, w, h);
  drawMicroLabel(ctx, `${profile.targetLabel} • ${profile.reactantLabel}`, { x: cx - rx, y: cy + ry + 6 }, COLORS.AmberEnzyme, w, h);
  drawMicrobeMechanismOverlay(ctx, profile, w, h, minD, progress, outcome);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: cx, y: cy }, COLORS.BioEmerald, outcome, w, h);
}

function drawBacteriaGramNegativa(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  const bx = w * 0.24;
  const by = h * 0.29;
  const bw = w * 0.64;
  const bh = h * 0.44;
  const pinkGramNeg = COLORS.PinkGramNeg;

  fillRoundRect(ctx, bx, by, bw, bh, bh / 2, withAlpha(pinkGramNeg, 0.12 * (1 - 0.5 * outcome)));
  strokeRoundRect(ctx, bx, by, bw, bh, bh / 2, withAlpha(pinkGramNeg, 1 - 0.35 * outcome), 4.5, outcome > 0.3 ? [22, 10 * outcome] : undefined);

  for (let i = 0; i <= 8; i++) {
    const lx = bx + 28 + i * ((bw - 56) / 8);
    drawLine(ctx, lx, by, lx, by - 11, pinkGramNeg, 2, 'round');
  }

  const porinColor = progress > 0.3 ? COLORS.BioEmerald : COLORS.ElectricCyan;
  fillRoundRect(ctx, bx + bw * 0.24, by - 6, 20, 14, 4, porinColor);
  fillRoundRect(ctx, bx + bw * 0.64, by - 6, 20, 14, 4, porinColor);

  strokeRoundRect(ctx, bx + 12, by + 12, bw - 24, bh - 24, (bh - 24) / 2, withAlpha(COLORS.AmberEnzyme, 1 - 0.5 * outcome), 2.2, [8, 6]);
  strokeRoundRect(ctx, bx + 22, by + 22, bw - 44, bh - 44, (bh - 44) / 2, withAlpha(COLORS.BioEmerald, 1 - 0.4 * outcome), 2.5);
  strokeOval(ctx, bx + bw * 0.22, by + bh * 0.34, bw * 0.32, bh * 0.32, COLORS.OncologyViolet, 2.8, outcome > 0.2 ? [10, 8 * outcome] : undefined);
  fillCircle(ctx, bx + bw * 0.45, by + 13, 7, withAlpha(COLORS.AmberEnzyme, clamp(0.4 + 0.5 * progress, 0, 1)));

  drawMicroLabel(ctx, 'Gram (-): Memb. Externa (LPS) + Porinas OmpF', { x: bx, y: by - 26 }, pinkGramNeg, w, h);
  drawMicroLabel(ctx, `${profile.targetLabel} • ${profile.reactantLabel}`, { x: bx, y: by + bh + 6 }, COLORS.ElectricCyan, w, h);
  drawMicrobeMechanismOverlay(ctx, profile, w, h, minD, progress, outcome);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: bx + bw * 0.52, y: by + bh * 0.5 }, COLORS.BioEmerald, outcome, w, h);
}

function drawBacteriaMicobacteria(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  const bx = w * 0.24;
  const by = h * 0.29;
  const bw = w * 0.64;
  const bh = h * 0.44;
  const mTbGreen = COLORS.BioEmerald;

  strokeRoundRect(ctx, bx - 8, by - 8, bw + 16, bh + 16, (bh + 16) / 2, withAlpha(mTbGreen, 0.22 * (1 - 0.6 * outcome)), 2.2, [6, 6]);
  for (let i = 0; i <= 7; i++) {
    const fx = bx + 26 + i * ((bw - 52) / 7);
    const wave = Math.sin(progress * 3 + i * 0.9) * 3 * (1 - outcome);
    drawLine(ctx, fx, by, fx + wave, by - 9, withAlpha(mTbGreen, 0.55 * (1 - 0.5 * outcome)), 2, 'round');
    drawLine(ctx, fx, by + bh, fx - wave, by + bh + 9, withAlpha(mTbGreen, 0.55 * (1 - 0.5 * outcome)), 2, 'round');
  }

  fillRoundRect(ctx, bx, by, bw, bh, bh / 2, withAlpha(mTbGreen, 0.14 * (1 - 0.5 * outcome)));
  strokeRoundRect(ctx, bx, by, bw, bh, bh / 2, withAlpha(mTbGreen, 1 - 0.35 * outcome), 7, outcome > 0.22 ? [22, 12 * outcome] : undefined);
  strokeRoundRect(ctx, bx + 12, by + 12, bw - 24, bh - 24, (bh - 22) / 2, withAlpha(COLORS.AmberEnzyme, 1 - 0.45 * outcome), 3, [11, 5]);
  strokeRoundRect(ctx, bx + 22, by + 22, bw - 44, bh - 44, (bh - 42) / 2, withAlpha(COLORS.ElectricCyan, 1 - 0.35 * outcome), 2.2);
  strokeOval(ctx, bx + bw * 0.18, by + bh * 0.3, bw * 0.32, bh * 0.4, COLORS.OncologyViolet, 2.8);

  const atpCenter = { x: bx + bw * 0.72, y: by + bh - 22 };
  fillCircle(ctx, atpCenter.x, atpCenter.y, 11, withAlpha(COLORS.ElectricCyan, 0.28));
  strokeCircle(ctx, atpCenter.x, atpCenter.y, 11, outcome > 0.4 ? COLORS.CrimsonAlert : COLORS.ElectricCyan, 2.4);

  const burstCenter = { x: bx + bw * 0.66, y: by + bh * 0.47 };
  const burstScale = clamp((progress - 0.25) / 0.75, 0, 1);
  fillCircle(ctx, burstCenter.x, burstCenter.y, 11 + 15 * burstScale, withAlpha(COLORS.CrimsonAlert, 0.25 + 0.45 * burstScale));
  fillCircle(ctx, burstCenter.x, burstCenter.y, 7.5, COLORS.AmberEnzyme);

  drawMicroLabel(ctx, 'Mycobacterium tuberculosis (BAAR): Ác. Micólicos + Cord Factor', { x: bx, y: by - 25 }, mTbGreen, w, h);
  drawMicroLabel(ctx, `${profile.targetLabel} → ${profile.reactantLabel}`, { x: bx, y: by + bh + 11 }, COLORS.AmberEnzyme, w, h);
  drawMicrobeMechanismOverlay(ctx, profile, w, h, minD, progress, outcome);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: bx + bw * 0.5, y: by + bh * 0.5 }, COLORS.BioEmerald, outcome, w, h);
}

function drawBacteriaHelicobacterPylori(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  const cx = w * 0.56;
  const cy = h * 0.52;
  const rx = minD * 0.28;
  const ry = minD * 0.14;

  fillCircle(ctx, cx, cy, rx * 1.15, withAlpha(COLORS.AmberEnzyme, 0.18 * (1 - 0.7 * outcome)));

  ctx.beginPath();
  ctx.moveTo(cx - rx, cy);
  ctx.bezierCurveTo(cx - rx * 0.35, cy - ry * 1.4, cx + rx * 0.35, cy + ry * 0.8, cx + rx, cy - ry * 0.2);
  ctx.bezierCurveTo(cx + rx * 0.85, cy + ry * 1.1, cx - rx * 0.25, cy + ry * 1.4, cx - rx, cy);
  ctx.closePath();
  ctx.fillStyle = withAlpha(COLORS.CrimsonAlert, 0.18 * (1 - 0.4 * outcome));
  ctx.fill();
  ctx.strokeStyle = outcome > 0.5 ? COLORS.BioEmerald : COLORS.CrimsonAlert;
  ctx.lineWidth = 3.6;
  ctx.lineJoin = 'round';
  ctx.stroke();

  for (let f = -1; f <= 2; f++) {
    const sx = cx - rx;
    const sy = cy + f * 4;
    const wave = Math.sin(progress * 6 * Math.PI + f) * 8 * (1 - outcome);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.bezierCurveTo(sx - 24, sy - 10 + wave, sx - 46, sy + 12 - wave, sx - 68, sy + f * 6);
    ctx.strokeStyle = withAlpha(COLORS.ElectricCyan, 1 - 0.35 * outcome);
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  drawMicroLabel(ctx, 'Helicobacter pylori: Bacilo Espiralado + Flagelos + Urease (NH₃)', { x: w * 0.18, y: cy - ry * 2.1 }, COLORS.CrimsonAlert, w, h);
  drawMicroLabel(ctx, `${profile.targetLabel} • ${profile.reactantLabel}`, { x: w * 0.2, y: cy + ry * 1.8 }, COLORS.AmberEnzyme, w, h);
  drawMicrobeMechanismOverlay(ctx, profile, w, h, minD, progress, outcome);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: cx, y: cy }, COLORS.BioEmerald, outcome, w, h);
}

function drawBacteriaClostridioides(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  const bx = w * 0.24;
  const by = h * 0.33;
  const bw = w * 0.6;
  const bh = h * 0.38;

  fillRoundRect(ctx, bx, by, bw, bh, bh / 2, withAlpha(COLORS.OncologyViolet, 0.14 * (1 - 0.4 * outcome)));
  strokeRoundRect(ctx, bx, by, bw, bh, bh / 2, withAlpha(COLORS.OncologyViolet, 1 - 0.35 * outcome), 6, outcome > 0.25 ? [18, 9 * outcome] : undefined);
  const spore = { x: bx + bw - bh * 0.45, y: by + bh * 0.5 };
  fillOval(ctx, spore.x - 18, spore.y - 14, 36, 28, withAlpha(COLORS.AmberEnzyme, 0.25 * (1 - 0.4 * outcome)));
  strokeOval(ctx, spore.x - 18, spore.y - 14, 36, 28, COLORS.AmberEnzyme, 2.6);
  fillCircle(ctx, bx + bw * 0.28, by + bh * 0.36, 6, withAlpha(COLORS.CrimsonAlert, 0.65 * (1 - outcome)));

  drawMicroLabel(ctx, 'Clostridioides difficile: Anaeróbio + Endósporo + Toxinas TcdA/B', { x: bx, y: by - 22 }, COLORS.OncologyViolet, w, h);
  drawMicroLabel(ctx, `${profile.targetLabel} • ${profile.reactantLabel}`, { x: bx, y: by + bh + 6 }, COLORS.AmberEnzyme, w, h);
  drawMicrobeMechanismOverlay(ctx, profile, w, h, minD, progress, outcome);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: bx + bw * 0.5, y: by + bh * 0.5 }, COLORS.BioEmerald, outcome, w, h);
}

function drawBacteriaTreponema(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  const startX = w * 0.22;
  const endX = w * 0.86;
  const midY = h * 0.52;
  const steps = 40;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(startX, midY);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const x = startX + (endX - startX) * t;
    const y = midY + Math.sin(t * 7 * Math.PI) * minD * 0.11 * (1 - 0.25 * outcome);
    ctx.lineTo(x, y);
  }
  ctx.strokeStyle = withAlpha(COLORS.ElectricCyan, 1 - 0.35 * outcome);
  ctx.lineWidth = 8.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (outcome > 0.35) ctx.setLineDash([18, 10 * outcome]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = withAlpha(COLORS.NeuralIndigo, 0.7);
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.restore();

  drawMicroLabel(ctx, 'Treponema pallidum: Espiroqueta Helicoidal + Endoflagelos', { x: startX, y: h * 0.24 }, COLORS.ElectricCyan, w, h);
  drawMicroLabel(ctx, `${profile.targetLabel} • ${profile.reactantLabel}`, { x: startX, y: h * 0.78 }, COLORS.BioEmerald, w, h);
  drawMicrobeMechanismOverlay(ctx, profile, w, h, minD, progress, outcome);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: (startX + endX) * 0.5, y: midY }, COLORS.BioEmerald, outcome, w, h);
}

function drawBacteriaPseudomonas(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  const bx = w * 0.25;
  const by = h * 0.32;
  const bw = w * 0.58;
  const bh = h * 0.38;

  fillRoundRect(ctx, bx - 12, by - 12, bw + 24, bh + 24, bh * 0.7, withAlpha(COLORS.BioEmerald, 0.12 * (1 - 0.5 * outcome)));
  fillRoundRect(ctx, bx, by, bw, bh, bh / 2, withAlpha(COLORS.BioEmerald, 0.2));
  strokeRoundRect(ctx, bx, by, bw, bh, bh / 2, outcome > 0.5 ? COLORS.CrimsonAlert : COLORS.ElectricCyan, 4);

  ctx.beginPath();
  ctx.moveTo(bx + bw, by + bh * 0.5);
  ctx.bezierCurveTo(bx + bw + 26, by + bh * 0.2, bx + bw + 44, by + bh * 0.8, bx + bw + 66, by + bh * 0.45);
  ctx.strokeStyle = COLORS.AmberEnzyme;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.stroke();

  drawTransporterGate(ctx, { x: bx + bw * 0.3, y: by }, 'OprD', COLORS.ElectricCyan, w, h);
  drawTransporterGate(ctx, { x: bx + bw * 0.7, y: by + bh }, 'MexAB', COLORS.AmberEnzyme, w, h, outcome > 0.4);

  drawMicroLabel(ctx, 'Pseudomonas aeruginosa: Biofilme Alginato + Porina OprD + Flagelo', { x: bx - 8, y: by - 28 }, COLORS.ElectricCyan, w, h);
  drawMicrobeMechanismOverlay(ctx, profile, w, h, minD, progress, outcome);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: bx + bw * 0.5, y: by + bh * 0.5 }, COLORS.BioEmerald, outcome, w, h);
}

function drawBacteriaMycoplasma(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  const cx = w * 0.56;
  const cy = h * 0.52;
  const r = minD * 0.26;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - r * 1.15, cy);
  ctx.bezierCurveTo(cx - r * 0.9, cy - r * 0.9, cx + r * 0.2, cy - r * 1.05, cx + r, cy - r * 0.35);
  ctx.bezierCurveTo(cx + r * 1.25, cy + r * 0.5, cx + r * 0.1, cy + r * 1.05, cx - r * 0.95, cy + r * 0.65);
  ctx.closePath();
  ctx.fillStyle = withAlpha(COLORS.AmberEnzyme, 0.14);
  ctx.fill();
  ctx.setLineDash([10, 5]);
  ctx.strokeStyle = COLORS.AmberEnzyme;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  drawMicroLabel(ctx, 'Atípica (Mycoplasma): SEM Parede Peptidoglicano (Esterois)', { x: w * 0.2, y: cy - r * 1.25 }, COLORS.AmberEnzyme, w, h);
  drawMicrobeMechanismOverlay(ctx, profile, w, h, minD, progress, outcome);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: cx, y: cy }, COLORS.BioEmerald, outcome, w, h);
}

export function drawFungoBySubtype(
  ctx: CanvasRenderingContext2D,
  subtype: FungusSubtypeId,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  if (subtype === 'LEVEDURA') {
    const cx = w * 0.5;
    const cy = h * 0.54;
    const rx = minD * 0.28;
    const ry = minD * 0.23;

    fillOval(ctx, cx - rx, cy - ry, rx * 2, ry * 2, withAlpha(COLORS.AmberEnzyme, 0.16 * (1 - 0.45 * outcome)));
    strokeOval(ctx, cx - rx, cy - ry, rx * 2, ry * 2, withAlpha(COLORS.AmberEnzyme, 1 - 0.35 * outcome), 7.5, outcome > 0.25 ? [20, 10 * outcome] : undefined);

    const budX = cx + rx * 0.98;
    const budY = cy - ry * 0.48;
    const budR = minD * 0.12 * (1 - 0.2 * outcome);
    fillCircle(ctx, budX, budY, budR, withAlpha(COLORS.AmberEnzyme, 0.16));
    strokeCircle(ctx, budX, budY, budR, COLORS.AmberEnzyme, 5.5);
    strokeCircle(ctx, budX, budY, budR * 0.78, COLORS.BioEmerald, 2);

    strokeOval(ctx, cx - rx * 0.83, cy - ry * 0.83, rx * 1.66, ry * 1.66, COLORS.BioEmerald, 2.8, [9, 5]);
    fillCircle(ctx, cx - 10, cy, minD * 0.09, withAlpha(COLORS.NeuralIndigo, 0.35));
    strokeCircle(ctx, cx - 10, cy, minD * 0.09, COLORS.NeuralIndigo, 2.5);

    const porePos = { x: cx - rx * 0.83, y: cy };
    fillCircle(ctx, porePos.x, porePos.y, 7 + 5 * progress, COLORS.CrimsonAlert);
    if (outcome > 0.1) {
      for (let k = 0; k <= 2; k++) {
        fillCircle(ctx, porePos.x - 18 * (k + 1) * outcome, porePos.y + (k - 1) * 14 * outcome, 4.5, withAlpha(COLORS.AmberEnzyme, outcome));
      }
    }

    drawMicroLabel(ctx, 'Levedura: Parede 1,3-β-Glucana + Brotamento', { x: cx - rx, y: cy - ry - 22 }, COLORS.AmberEnzyme, w, h);
    drawMicroLabel(ctx, `${profile.targetLabel} • ${profile.reactantLabel}`, { x: cx - rx, y: cy + ry + 6 }, COLORS.BioEmerald, w, h);
    drawMicrobeMechanismOverlay(ctx, profile, w, h, minD, progress, outcome);
    drawOutcomeBanner(ctx, profile.outcomeBanner, { x: cx, y: cy }, COLORS.BioEmerald, outcome, w, h);
  } else if (subtype === 'FILAMENTOSO') {
    const startX = w * 0.18;
    const endX = w * 0.84;
    const midY = h * 0.56;
    const halfH = minD * 0.11;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(startX, midY - halfH);
    ctx.lineTo(endX - halfH, midY - halfH);
    ctx.bezierCurveTo(endX + 10, midY - halfH, endX + 10, midY + halfH, endX - halfH, midY + halfH);
    ctx.lineTo(startX, midY + halfH);
    ctx.closePath();
    ctx.fillStyle = withAlpha(COLORS.AmberEnzyme, 0.16 * (1 - 0.5 * outcome));
    ctx.fill();
    ctx.strokeStyle = withAlpha(COLORS.AmberEnzyme, 1 - 0.35 * outcome);
    ctx.lineWidth = 5.5;
    if (outcome > 0.25) ctx.setLineDash([20, 10 * outcome]);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(w * 0.45, midY - halfH);
    ctx.bezierCurveTo(w * 0.48, midY - halfH * 2.2, w * 0.56, midY - halfH * 2.6, w * 0.65, midY - halfH * 2.4);
    ctx.bezierCurveTo(w * 0.67, midY - halfH * 1.9, w * 0.57, midY - halfH * 1.7, w * 0.53, midY - halfH);
    ctx.fillStyle = withAlpha(COLORS.AmberEnzyme, 0.14);
    ctx.fill();
    ctx.strokeStyle = withAlpha(COLORS.AmberEnzyme, 1 - 0.4 * outcome);
    ctx.lineWidth = 4.5;
    ctx.stroke();

    drawLine(ctx, startX + 10, midY - halfH + 8, endX - halfH, midY - halfH + 8, COLORS.BioEmerald, 2.2, 'butt', [8, 5]);
    drawLine(ctx, startX + 10, midY + halfH - 8, endX - halfH, midY + halfH - 8, COLORS.BioEmerald, 2.2, 'butt', [8, 5]);

    [w * 0.34, w * 0.52, w * 0.7].forEach((sx, idx) => {
      drawLine(ctx, sx, midY - halfH, sx, midY - 6, COLORS.AmberEnzyme, 3);
      drawLine(ctx, sx, midY + 6, sx, midY + halfH, COLORS.AmberEnzyme, 3);
      fillCircle(ctx, sx - w * 0.08, midY, 8, withAlpha(COLORS.NeuralIndigo, 0.75 * (1 - 0.4 * outcome)));
      if (idx === 1) fillCircle(ctx, sx + w * 0.08, midY - 4, 7, withAlpha(COLORS.NeuralIndigo, 0.75 * (1 - 0.4 * outcome)));
    });

    const tipPos = { x: endX - 12, y: midY };
    fillCircle(ctx, tipPos.x, tipPos.y, 14 * (1 - 0.45 * outcome), withAlpha(COLORS.CrimsonAlert, (1 - 0.65 * outcome) * 0.75));
    fillCircle(ctx, tipPos.x, tipPos.y, 6, outcome > 0.5 ? COLORS.BioEmerald : COLORS.ElectricCyan);

    drawMicroLabel(ctx, 'Hifa Septada Ramificada (Quitina / Glucana / CYP51)', { x: startX, y: midY - halfH * 2.9 }, COLORS.AmberEnzyme, w, h);
    drawMicroLabel(ctx, `${profile.targetLabel} • ${profile.reactantLabel}`, { x: startX, y: midY + halfH + 10 }, COLORS.ElectricCyan, w, h);
    drawMicrobeMechanismOverlay(ctx, profile, w, h, minD, progress, outcome);
    drawOutcomeBanner(ctx, profile.outcomeBanner, { x: (startX + endX) * 0.5, y: midY }, COLORS.BioEmerald, outcome, w, h);
  } else {
    const startX = w * 0.22;
    const endX = w * 0.84;
    const midY = h * 0.53;
    const halfH = minD * 0.1;
    fillRoundRect(ctx, startX, midY - halfH, endX - startX, halfH * 2, halfH, withAlpha(COLORS.AmberEnzyme, 0.15));
    strokeRoundRect(ctx, startX, midY - halfH, endX - startX, halfH * 2, halfH, COLORS.AmberEnzyme, 3.6);
    for (let i = 0; i <= 3; i++) {
      fillCircle(ctx, startX + 36 + i * 48, midY, 5 + 7 * outcome, withAlpha(COLORS.CrimsonAlert, 0.25 + 0.65 * progress));
    }
    drawMicroLabel(ctx, 'Dermatófito (Trichophyton): Queratina + Acúmulo Esqualeno', { x: startX, y: midY - halfH - 22 }, COLORS.AmberEnzyme, w, h);
    drawMicrobeMechanismOverlay(ctx, profile, w, h, minD, progress, outcome);
    drawOutcomeBanner(ctx, profile.outcomeBanner, { x: (startX + endX) * 0.5, y: midY + halfH + 18 }, COLORS.BioEmerald, outcome, w, h);
  }
}

export function drawProtozoaGiardia(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  const cx = w * 0.56;
  const cy = h * 0.49;
  const rx = minD * 0.24;
  const ry = minD * 0.31;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, cy - ry);
  ctx.bezierCurveTo(cx + rx * 1.25, cy - ry * 0.95, cx + rx * 1.1, cy + ry * 0.25, cx, cy + ry);
  ctx.bezierCurveTo(cx - rx * 1.1, cy + ry * 0.25, cx - rx * 1.25, cy - ry * 0.95, cx, cy - ry);
  ctx.closePath();
  ctx.fillStyle = withAlpha(COLORS.ElectricCyan, 0.14 * (1 - 0.45 * outcome));
  ctx.fill();
  ctx.strokeStyle = outcome > 0.5 ? COLORS.CrimsonAlert : COLORS.ElectricCyan;
  ctx.lineWidth = 3.2;
  if (outcome > 0.3) ctx.setLineDash([18, 9 * outcome]);
  ctx.stroke();
  ctx.restore();

  strokeOval(ctx, cx - rx * 0.66, cy - ry * 0.72, rx * 1.32, ry * 0.62, withAlpha(COLORS.AmberEnzyme, 0.55), 2, [5, 4]);
  for (const s of [-1, 1]) {
    fillCircle(ctx, cx + s * rx * 0.32, cy - ry * 0.4, minD * 0.055, withAlpha(COLORS.NeuralIndigo, 0.4));
    strokeCircle(ctx, cx + s * rx * 0.32, cy - ry * 0.4, minD * 0.055, COLORS.NeuralIndigo, 2);
  }

  const sway = Math.sin(progress * 6 * Math.PI) * 7 * (1 - outcome);
  for (const side of [-1, 1]) {
    drawLine(ctx, cx + side * rx * 0.7, cy - ry * 0.3, cx + side * rx * 1.35, cy - ry * 0.5 + sway, COLORS.BioEmerald, 2);
    drawLine(ctx, cx + side * rx * 0.55, cy + ry * 0.3, cx + side * rx * 1.2, cy + ry * 0.55 - sway, COLORS.BioEmerald, 2);
  }
  drawLine(ctx, cx - 4, cy + ry, cx - 12, cy + ry + 26 + sway, COLORS.BioEmerald, 2);
  drawLine(ctx, cx + 4, cy + ry, cx + 12, cy + ry + 26 - sway, COLORS.BioEmerald, 2);

  drawMicroLabel(ctx, 'Giardia lamblia: 2 Núcleos + Disco Suctorial + 8 Flagelos', { x: w * 0.2, y: cy - ry - 20 }, COLORS.ElectricCyan, w, h);
  drawMicrobeMechanismOverlay(ctx, profile, w, h, minD, progress, outcome);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: cx, y: cy + 8 }, COLORS.BioEmerald, outcome, w, h);
}

export function drawProtozoaKinetoplastOrApicoplast(
  ctx: CanvasRenderingContext2D,
  subtype: ProtozoaSubtypeId,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  const cx = w * 0.56;
  const cy = h * 0.52;
  const rx = minD * 0.34;
  const ry = minD * 0.14;

  ctx.beginPath();
  ctx.moveTo(cx - rx, cy + 8);
  ctx.bezierCurveTo(cx - rx * 0.3, cy - ry * 1.6, cx + rx * 0.4, cy - ry * 1.1, cx + rx, cy - 6);
  ctx.bezierCurveTo(cx + rx * 0.4, cy + ry * 1.3, cx - rx * 0.3, cy + ry * 1.4, cx - rx, cy + 8);
  ctx.closePath();
  ctx.fillStyle = withAlpha(COLORS.AmberEnzyme, 0.15 * (1 - 0.4 * outcome));
  ctx.fill();
  ctx.strokeStyle = outcome > 0.5 ? COLORS.CrimsonAlert : COLORS.AmberEnzyme;
  ctx.lineWidth = 3;
  ctx.stroke();

  fillCircle(ctx, cx, cy, minD * 0.06, withAlpha(COLORS.NeuralIndigo, 0.4));

  if (subtype === 'LEISHMANIA_TRYPANOSOMA') {
    fillOval(ctx, cx - rx * 0.65, cy - 4, 14, 9, COLORS.CrimsonAlert);
    ctx.beginPath();
    ctx.moveTo(cx - rx * 0.55, cy);
    ctx.bezierCurveTo(cx - rx * 0.1, cy - ry * 1.9, cx + rx * 0.4, cy - ry * 1.4, cx + rx * 1.18, cy - ry);
    ctx.strokeStyle = COLORS.ElectricCyan;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    drawMicroLabel(ctx, 'Trypanosoma / Leishmania: Cinetoplasto (kDNA) + Membrana Ondulante', { x: w * 0.18, y: cy - ry * 2.1 }, COLORS.AmberEnzyme, w, h);
  } else {
    fillCircle(ctx, cx - rx * 0.85, cy + 4, 7, COLORS.BioEmerald);
    drawMicroLabel(ctx, 'Toxoplasma gondii: Taquizoíto + Conoide Apical + DHFR', { x: w * 0.18, y: cy - ry * 2.1 }, COLORS.OncologyViolet, w, h);
  }
  drawMicrobeMechanismOverlay(ctx, profile, w, h, minD, progress, outcome);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: cx, y: cy + ry * 1.5 }, COLORS.BioEmerald, outcome, w, h);
}

export function drawRealisticHelminto(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  const motility = clamp(1 - outcome, 0, 1);
  const sway = Math.sin(progress * 4 * Math.PI) * 11 * motility;
  const head = { x: w * 0.2, y: h * 0.54 - sway * 0.4 };
  const mid1 = { x: w * 0.38, y: h * 0.36 + sway * 0.6 };
  const mid2 = { x: w * 0.62, y: h * 0.68 - sway * 0.6 };
  const tail = { x: w * 0.84, y: h * 0.44 + sway * 0.4 };

  ctx.beginPath();
  ctx.moveTo(head.x - 10, head.y);
  ctx.bezierCurveTo(head.x + 8, head.y - 26, mid1.x - 20, mid1.y - 32, mid1.x + 18, mid1.y - 28);
  ctx.bezierCurveTo(w * 0.52, h * 0.32, mid2.x - 30, mid2.y - 34, mid2.x + 18, mid2.y - 26);
  ctx.bezierCurveTo(w * 0.74, h * 0.66, tail.x - 28, tail.y + 8, tail.x + 10, tail.y);
  ctx.bezierCurveTo(tail.x - 26, tail.y + 26, mid2.x + 28, mid2.y + 28, mid2.x - 10, mid2.y + 26);
  ctx.bezierCurveTo(w * 0.48, h * 0.68, mid1.x + 22, mid1.y + 26, mid1.x - 12, mid1.y + 22);
  ctx.bezierCurveTo(head.x + 12, head.y + 22, head.x - 4, head.y + 12, head.x - 10, head.y);
  ctx.closePath();
  ctx.fillStyle = withAlpha(COLORS.BioEmerald, 0.2 * (1 - 0.35 * outcome));
  ctx.fill();
  ctx.strokeStyle = withAlpha(COLORS.BioEmerald, 1 - 0.25 * outcome);
  ctx.lineWidth = 3.6;
  ctx.lineJoin = 'round';
  ctx.stroke();

  const spineSamples = 14;
  for (let i = 1; i < spineSamples; i++) {
    const t = i / spineSamples;
    const omt = 1 - t;
    const sx = omt ** 3 * head.x + 3 * omt ** 2 * t * mid1.x + 3 * omt * t ** 2 * mid2.x + t ** 3 * tail.x;
    const sy = omt ** 3 * head.y + 3 * omt ** 2 * t * mid1.y + 3 * omt * t ** 2 * mid2.y + t ** 3 * tail.y;
    const ringHalfH = clamp(1 - Math.abs(t - 0.45) * 1.15, 0.28, 1) * 24;
    drawLine(ctx, sx - 3, sy - ringHalfH, sx + 3, sy + ringHalfH, withAlpha(COLORS.BioEmerald, 0.38), 1.6, 'round');
  }

  ctx.beginPath();
  ctx.moveTo(head.x - 6, head.y);
  ctx.bezierCurveTo(mid1.x, mid1.y, mid2.x, mid2.y, tail.x - 10, tail.y + 4);
  ctx.strokeStyle = withAlpha(COLORS.AmberEnzyme, 0.85 * (1 - 0.45 * outcome));
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.save();
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(head.x + 14, head.y + 9);
  ctx.bezierCurveTo(mid1.x, mid1.y + 12, mid2.x, mid2.y + 12, tail.x - 18, tail.y + 10);
  ctx.strokeStyle = COLORS.OncologyViolet;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.restore();

  strokeOval(ctx, head.x + 12, head.y - 12, 14, 24, COLORS.ElectricCyan, 2.5);
  fillCircle(ctx, head.x - 8, head.y, 4.5, COLORS.CrimsonAlert);

  for (const bc of [
    { x: w * 0.42, y: h * 0.44 + sway * 0.3 },
    { x: w * 0.58, y: h * 0.58 - sway * 0.3 },
  ]) {
    for (let k = -1; k <= 1; k++) {
      drawLine(ctx, bc.x - 14, bc.y + k * 5 - 4, bc.x + 14 * (1 - 0.55 * outcome), bc.y + k * 5 + 4, outcome > 0.4 ? withAlpha(COLORS.CrimsonAlert, 0.75) : COLORS.ElectricCyan, 2.2, 'round');
    }
  }

  drawMicroLabel(ctx, 'Cutícula Anelada • Anel Nervoso & Microtúbulos β-Tubulina', { x: w * 0.16, y: h * 0.16 }, COLORS.ElectricCyan, w, h);
  drawMicroLabel(ctx, `${profile.targetLabel} • ${profile.reactantLabel}`, { x: w * 0.18, y: h * 0.82 }, COLORS.AmberEnzyme, w, h);
  drawMicrobeMechanismOverlay(ctx, profile, w, h, minD, progress, outcome);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: w * 0.54, y: h * 0.52 }, COLORS.BioEmerald, outcome, w, h);
}

export function drawHelmintoPlatelminto(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  const cx = w * 0.56;
  const cy = h * 0.53;
  const rx = minD * 0.34;
  const ry = minD * 0.2;

  fillOval(ctx, cx - rx, cy - ry, rx * 2, ry * 2, withAlpha(COLORS.OncologyViolet, 0.16));
  strokeOval(ctx, cx - rx, cy - ry, rx * 2, ry * 2, outcome > 0.4 ? COLORS.CrimsonAlert : COLORS.OncologyViolet, 3.6);
  strokeCircle(ctx, cx - rx * 0.8, cy, 11, COLORS.AmberEnzyme, 2.8);
  strokeCircle(ctx, cx - rx * 0.32, cy - ry * 0.25, 13, COLORS.AmberEnzyme, 2.8);

  drawMicroLabel(ctx, 'Platelminto (Schistosoma/Taenia): Ventosas + Tegumento Ca²⁺', { x: cx - rx, y: cy - ry - 22 }, COLORS.OncologyViolet, w, h);
  drawMicrobeMechanismOverlay(ctx, profile, w, h, minD, progress, outcome);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: cx, y: cy + ry + 14 }, COLORS.BioEmerald, outcome, w, h);
}

import type { MechanismVisualProfile } from '../../../data/mechanisms/mechanismVisualProfile';
import {
  COLORS,
  clamp,
  drawAntibodyShape,
  drawEnzymePocket,
  drawIonChannel,
  drawLigandOrb,
  drawLine,
  drawOutcomeBanner,
  drawReceptorCup,
  drawSceneLabel,
  drawTransporterGate,
  fillCircle,
  fillRoundRect,
  lerpOffset,
  strokeCircle,
  strokeRoundRect,
  withAlpha,
} from '../canvasPrimitives';

export function drawParietalGastricaLayout(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  _minD: number,
  progress: number,
  outcome: number
) {
  const s1 = clamp(progress / 0.34, 0, 1);
  const s2 = clamp((progress - 0.3) / 0.42, 0, 1);
  const left = w * 0.24;
  const top = h * 0.3;
  const cw = w * 0.6;
  const ch = h * 0.48;

  fillRoundRect(ctx, left, top, cw, ch, 18, withAlpha(COLORS.AmberEnzyme, 0.11));
  strokeRoundRect(ctx, left, top, cw, ch, 18, outcome > 0.5 ? COLORS.BioEmerald : COLORS.AmberEnzyme, 3);

  ctx.beginPath();
  ctx.moveTo(left + cw * 0.34, top);
  ctx.lineTo(left + cw * 0.34, top + ch * 0.46);
  ctx.quadraticCurveTo(left + cw * 0.5, top + ch * 0.58, left + cw * 0.66, top + ch * 0.46);
  ctx.lineTo(left + cw * 0.66, top);
  ctx.strokeStyle = withAlpha(COLORS.CrimsonAlert, 1 - 0.55 * outcome);
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.stroke();

  if (profile.drugId === 'omeprazol') {
    const pump = { x: left + cw * 0.5, y: top + ch * 0.52 };
    drawTransporterGate(ctx, pump, 'H⁺/K⁺-ATPase (Cys813)', COLORS.AmberEnzyme, w, h, s2 > 0.25);
    drawLigandOrb(ctx, lerpOffset({ x: left + 12, y: top + ch * 0.65 }, pump, s1), 'Sulfenamida', COLORS.CrimsonAlert, w, h, 6);
    if (s2 > 0.25) drawSceneLabel(ctx, 'pH Gástrico ↑ (Sem HCl)', { x: left + cw * 0.22, y: top - 14 }, COLORS.BioEmerald, w, h);
  } else {
    const h2 = { x: left + 4, y: top + ch * 0.52 };
    drawReceptorCup(ctx, h2, 'Receptor H2 (Gs)', COLORS.ElectricCyan, COLORS.BioEmerald, s2, w, h, '↓ AMPc / ↓ H⁺');
    drawLigandOrb(ctx, lerpOffset({ x: left - 34, y: h2.y }, h2, s1), 'FAMOTID.', COLORS.ElectricCyan, w, h, 6);
  }

  drawSceneLabel(ctx, 'Célula Parietal Gástrica • Canalículo HCl', { x: left, y: top - 24 }, COLORS.AmberEnzyme, w, h);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: left + cw * 0.5, y: top + ch + 14 }, COLORS.BioEmerald, outcome, w, h);
}

export function drawMusculoLisoBronquicoLayout(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  const s1 = clamp(progress / 0.34, 0, 1);
  const s2 = clamp((progress - 0.3) / 0.42, 0, 1);
  const cx = w * 0.56;
  const cy = h * 0.54;
  const rx = minD * 0.38 * (1 + 0.08 * outcome);
  const ry = minD * 0.2;

  ctx.beginPath();
  ctx.moveTo(cx - rx, cy);
  ctx.quadraticCurveTo(cx, cy - ry * 1.45, cx + rx, cy);
  ctx.quadraticCurveTo(cx, cy + ry * 1.45, cx - rx, cy);
  ctx.closePath();
  ctx.fillStyle = withAlpha(COLORS.BioEmerald, 0.14);
  ctx.fill();
  ctx.strokeStyle = COLORS.BioEmerald;
  ctx.lineWidth = 3;
  ctx.stroke();

  for (let k = -1; k <= 1; k++) {
    drawLine(ctx, cx - rx * 0.55, cy + k * 11, cx + rx * 0.55, cy + k * 11, withAlpha(COLORS.ElectricCyan, 0.35), 2);
  }

  if (profile.drugId === 'salbutamol') {
    const b2 = { x: cx - rx * 0.48, y: cy - ry * 0.72 };
    const mlck = { x: cx + rx * 0.25, y: cy };
    drawReceptorCup(ctx, b2, 'β2-AR (Gs → AMPc)', COLORS.BioEmerald, COLORS.ElectricCyan, s1, w, h, '↑ PKA');
    drawEnzymePocket(ctx, mlck, 'MLCK Inativa', COLORS.ElectricCyan, w, h, true, progress);
    drawLigandOrb(ctx, lerpOffset({ x: cx - rx * 0.85, y: cy - ry * 1.25 }, b2, s1), 'SALBUT.', COLORS.BioEmerald, w, h, 6);
  } else {
    const m3 = { x: cx - rx * 0.48, y: cy - ry * 0.72 };
    drawReceptorCup(ctx, m3, 'M3 Vagal (34h)', COLORS.OncologyViolet, COLORS.BioEmerald, s2, w, h, '↓ IP3 / Ca²⁺');
    drawLigandOrb(ctx, lerpOffset({ x: cx - rx * 0.85, y: cy - ry * 1.25 }, m3, s1), 'TIOTRÓP.', COLORS.OncologyViolet, w, h, 6);
  }

  drawSceneLabel(ctx, 'Músculo Liso Brônquico • Broncodilatação', { x: cx - rx * 0.9, y: cy - ry * 1.65 }, COLORS.BioEmerald, w, h);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: cx, y: cy + ry * 1.55 }, COLORS.BioEmerald, outcome, w, h);
}

export function drawAdipocitoMusculoLayout(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  const s1 = clamp(progress / 0.34, 0, 1);
  const s2 = clamp((progress - 0.3) / 0.42, 0, 1);
  const cx = w * 0.56;
  const cy = h * 0.54;
  const r = minD * 0.31;

  fillCircle(ctx, cx, cy, r, withAlpha(COLORS.AmberEnzyme, 0.13));
  strokeCircle(ctx, cx, cy, r, COLORS.BioEmerald, 3);
  fillCircle(ctx, cx + r * 0.12, cy, r * 0.52, withAlpha(COLORS.AmberEnzyme, 0.24));
  const nuc = { x: cx - r * 0.52, y: cy + r * 0.26 };
  fillCircle(ctx, nuc.x, nuc.y, r * 0.2, withAlpha(COLORS.NeuralIndigo, 0.36));

  if (profile.drugId === 'pioglitazona') {
    const glut4 = { x: cx + r * 0.55, y: cy - r * 0.72 };
    drawEnzymePocket(ctx, nuc, 'PPAR-γ / RXR', COLORS.AmberEnzyme, w, h);
    drawTransporterGate(ctx, glut4, 'GLUT4 ↑ (Glicose)', COLORS.BioEmerald, w, h, false);
    drawLigandOrb(ctx, lerpOffset({ x: cx - r * 1.15, y: cy }, nuc, s1), 'PIOGL.', COLORS.AmberEnzyme, w, h, 6);
    if (s2 > 0.2) drawLigandOrb(ctx, lerpOffset({ x: glut4.x + 28, y: glut4.y - 26 }, { x: cx + 12, y: cy - 12 }, s2), 'Glicose In', COLORS.ElectricCyan, w, h, 5.4);
  } else {
    const b3 = { x: cx - r * 0.78, y: cy - r * 0.36 };
    drawReceptorCup(ctx, b3, 'β3-AR (Gs)', COLORS.ElectricCyan, COLORS.AmberEnzyme, s1, w, h, '↑ AMPc → UCP1');
    drawLigandOrb(ctx, lerpOffset({ x: cx - r * 1.2, y: cy - r * 0.4 }, b3, s1), 'MIRABEG.', COLORS.ElectricCyan, w, h, 6);
  }

  drawSceneLabel(ctx, 'Adipócito & Músculo Esquelético (PPAR-γ / GLUT4 / β3)', { x: cx - r, y: cy - r - 22 }, COLORS.AmberEnzyme, w, h);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: cx, y: cy + r + 14 }, COLORS.BioEmerald, outcome, w, h);
}

export function drawOssoOsteoclastoLayout(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  const s1 = clamp(progress / 0.34, 0, 1);
  const s2 = clamp((progress - 0.3) / 0.42, 0, 1);
  const left = w * 0.22;
  const right = w * 0.88;
  const boneTop = h * 0.68;

  fillRoundRect(ctx, left, boneTop, right - left, h * 0.16, 10, withAlpha(COLORS.AmberEnzyme, 0.24));
  drawLine(ctx, left, boneTop, right, boneTop, COLORS.AmberEnzyme, 3.5);

  const cx = (left + right) * 0.5;
  const cy = boneTop - minD * 0.16;
  ctx.beginPath();
  ctx.moveTo(cx - minD * 0.28, boneTop);
  ctx.bezierCurveTo(cx - minD * 0.28, boneTop - minD * 0.34, cx + minD * 0.28, boneTop - minD * 0.34, cx + minD * 0.28, boneTop);
  ctx.closePath();
  ctx.fillStyle = withAlpha(COLORS.OncologyViolet, 0.15 * (1 - 0.35 * outcome));
  ctx.fill();
  ctx.strokeStyle = outcome > 0.5 ? COLORS.BioEmerald : COLORS.OncologyViolet;
  ctx.lineWidth = 3;
  ctx.stroke();

  fillCircle(ctx, cx - 24, cy, 9, withAlpha(COLORS.NeuralIndigo, 0.35));
  fillCircle(ctx, cx + 24, cy, 9, withAlpha(COLORS.NeuralIndigo, 0.35));

  if (profile.drugId === 'alendronato') {
    const fpps = { x: cx, y: cy + 4 };
    drawEnzymePocket(ctx, fpps, 'FPPS (Mevalonato)', COLORS.CrimsonAlert, w, h, true, progress);
    drawLigandOrb(ctx, lerpOffset({ x: cx - 60, y: boneTop - 6 }, fpps, s1), 'ALENDR.', COLORS.AmberEnzyme, w, h, 6);
    if (s2 > 0.2) drawSceneLabel(ctx, 'Borda Franjada Desmontada', { x: cx - 50, y: boneTop + 10 }, COLORS.BioEmerald, w, h);
  } else {
    const rank = { x: cx - minD * 0.24, y: cy - 12 };
    const ranklPos = { x: left + 26, y: boneTop - 44 };
    drawReceptorCup(ctx, rank, 'RANK', COLORS.OncologyViolet, COLORS.BioEmerald, 1 - s2, w, h);
    drawAntibodyShape(ctx, lerpOffset({ x: left + 20, y: h * 0.28 }, ranklPos, s1), COLORS.ElectricCyan, 1.15);
    drawSceneLabel(ctx, 'Denosumabe Neutraliza RANKL', { x: left, y: h * 0.26 }, COLORS.ElectricCyan, w, h);
  }

  drawSceneLabel(ctx, 'Osteoclasto & Matriz Óssea (Hidroxiapatita)', { x: left, y: h * 0.18 }, COLORS.AmberEnzyme, w, h);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: cx, y: boneTop + 26 }, COLORS.BioEmerald, outcome, w, h);
}

export function drawTireocitoLayout(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  const s1 = clamp(progress / 0.34, 0, 1);
  const s2 = clamp((progress - 0.3) / 0.42, 0, 1);
  const left = w * 0.24;
  const top = h * 0.32;
  const tw = w * 0.36;
  const th = h * 0.46;

  fillRoundRect(ctx, left, top, tw, th, 14, withAlpha(COLORS.ElectricCyan, 0.12));
  strokeRoundRect(ctx, left, top, tw, th, 14, COLORS.ElectricCyan, 3);
  fillRoundRect(ctx, left + tw + 8, top, w * 0.24, th, 14, withAlpha(COLORS.AmberEnzyme, 0.14));
  drawSceneLabel(ctx, 'Coloide', { x: left + tw + 18, y: top + 8 }, COLORS.AmberEnzyme, w, h);

  if (profile.drugId === 'metimazol') {
    const nis = { x: left, y: top + th * 0.48 };
    const tpo = { x: left + tw + 2, y: top + th * 0.48 };
    drawTransporterGate(ctx, nis, 'NIS I⁻', COLORS.ElectricCyan, w, h);
    drawEnzymePocket(ctx, tpo, 'TPO (Heme)', COLORS.CrimsonAlert, w, h, true, progress);
    drawLigandOrb(ctx, lerpOffset({ x: left - 24, y: top + th * 0.48 }, tpo, s1), 'METIMAZ.', COLORS.AmberEnzyme, w, h, 6);
    if (s2 > 0.2) drawSceneLabel(ctx, '↓ Organificação MIT/DIT → ↓ T3/T4', { x: left, y: top + th + 6 }, COLORS.BioEmerald, w, h);
  } else {
    const dio = { x: left + tw * 0.45, y: top + th * 0.46 };
    const tr = { x: left + tw * 0.72, y: top + th * 0.68 };
    drawEnzymePocket(ctx, dio, 'DIO1/2 (T4→T3)', COLORS.BioEmerald, w, h);
    fillCircle(ctx, tr.x, tr.y, minD * 0.08, withAlpha(COLORS.NeuralIndigo, 0.32));
    drawSceneLabel(ctx, 'TRα/β', { x: tr.x - 12, y: tr.y - 6 }, COLORS.ElectricCyan, w, h);
    drawLigandOrb(ctx, lerpOffset({ x: left - 24, y: dio.y }, tr, progress), 'T4 → T3', COLORS.ElectricCyan, w, h, 6);
  }

  drawSceneLabel(ctx, 'Tireócito (Folículo Tireoidiano) • Síntese T3/T4', { x: left, y: top - 22 }, COLORS.ElectricCyan, w, h);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: w * 0.56, y: top + th + 14 }, COLORS.BioEmerald, outcome, w, h);
}

export function drawUrotelioProstataLayout(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  const s1 = clamp(progress / 0.34, 0, 1);
  const s2 = clamp((progress - 0.3) / 0.42, 0, 1);
  const left = w * 0.25;
  const top = h * 0.32;
  const pw = w * 0.58;
  const ph = h * 0.46;

  fillRoundRect(ctx, left, top, pw, ph, 18, withAlpha(COLORS.OncologyViolet, 0.12));
  strokeRoundRect(ctx, left, top, pw, ph, 18, outcome > 0.5 ? COLORS.BioEmerald : COLORS.OncologyViolet, 3);
  const nuc = { x: left + pw * 0.62, y: top + ph * 0.54 };
  fillCircle(ctx, nuc.x, nuc.y, minD * 0.09, withAlpha(COLORS.NeuralIndigo, 0.3));

  if (profile.drugId === 'tansulosina') {
    const alpha1a = { x: left + 4, y: top + ph * 0.44 };
    drawReceptorCup(ctx, alpha1a, 'α1A-AR (Gq)', COLORS.ElectricCyan, COLORS.BioEmerald, s2, w, h, 'Relaxa Estroma');
    drawLigandOrb(ctx, lerpOffset({ x: left - 34, y: alpha1a.y }, alpha1a, s1), 'TANSUL.', COLORS.ElectricCyan, w, h, 6);
    if (s2 > 0.2) drawSceneLabel(ctx, 'Uretra Prostática Aberta ↑ Fluxo', { x: left + 20, y: top + ph + 6 }, COLORS.BioEmerald, w, h);
  } else {
    drawEnzymePocket(ctx, nuc, '5α-Redutase 2', COLORS.OncologyViolet, w, h, true, progress);
    drawLigandOrb(ctx, lerpOffset({ x: left + 12, y: nuc.y }, nuc, s1), 'FINAST.', COLORS.OncologyViolet, w, h, 6);
    if (s2 > 0.2) drawSceneLabel(ctx, 'Testosterona ─┤ DHT (-90%)', { x: left + 20, y: top + ph + 6 }, COLORS.BioEmerald, w, h);
  }

  drawSceneLabel(ctx, 'Próstata & Urotélio • Tônus α1A & Androgênico', { x: left, y: top - 22 }, COLORS.OncologyViolet, w, h);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: left + pw * 0.5, y: top + ph + 16 }, COLORS.BioEmerald, outcome, w, h);
}

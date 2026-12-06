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
  fillOval,
  fillRoundRect,
  lerpOffset,
  strokeCircle,
  strokeOval,
  strokeRoundRect,
  withAlpha,
} from '../canvasPrimitives';

export function drawBetaPancreaticaLayout(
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

  fillCircle(ctx, cx, cy, r, withAlpha(COLORS.BioEmerald, 0.12));
  strokeCircle(ctx, cx, cy, r, COLORS.BioEmerald, 3);
  fillCircle(ctx, cx - r * 0.32, cy + r * 0.16, r * 0.28, withAlpha(COLORS.NeuralIndigo, 0.25));

  const isOpener = profile.archetype === 'PANCREAS_BETA_KATP_OPENER';
  const exocytosisShift = isOpener ? 0 : outcome * 26;
  for (const gp of [
    { x: cx + r * 0.38, y: cy - r * 0.15 },
    { x: cx + r * 0.54, y: cy + r * 0.18 },
  ]) {
    fillCircle(ctx, gp.x + exocytosisShift, gp.y, 11, withAlpha(COLORS.AmberEnzyme, 0.28));
    fillCircle(ctx, gp.x + exocytosisShift, gp.y, 5.5, COLORS.ElectricCyan);
  }

  if (profile.drugId === 'gliclazida' || profile.drugId === 'glimepirida') {
    const katp = { x: cx - r * 0.78, y: cy - r * 0.28 };
    const cav = { x: cx + r * 0.1, y: cy + r * 0.82 };
    drawIonChannel(ctx, katp, 'SUR1 / K_ATP', COLORS.AmberEnzyme, 1 - s2, w, h, s2 > 0.25);
    drawIonChannel(ctx, cav, 'Cav1.2 (Ca²⁺)', COLORS.BioEmerald, s2, w, h);
    drawLigandOrb(ctx, lerpOffset({ x: cx - r * 1.25, y: cy - r * 0.32 }, katp, s1), profile.drugId.slice(0, 5).toUpperCase(), COLORS.AmberEnzyme, w, h, 6);
    if (s2 > 0.25) drawSceneLabel(ctx, 'Insulina Liberada ↑', { x: cx + r * 0.35, y: cy - r * 0.5 }, COLORS.BioEmerald, w, h);
  } else if (profile.drugId === 'sitagliptina') {
    const dpp4 = { x: cx - r * 1.1, y: cy - r * 0.45 };
    const glp1r = { x: cx, y: cy - r * 0.88 };
    drawEnzymePocket(ctx, dpp4, 'DPP-4 Plasm.', COLORS.CrimsonAlert, w, h, true, progress);
    drawReceptorCup(ctx, glp1r, 'GLP-1R (Gs)', COLORS.ElectricCyan, COLORS.BioEmerald, s2, w, h, '↑ AMPc / EPAC2');
    drawLigandOrb(ctx, lerpOffset({ x: cx - r * 1.35, y: cy - r * 0.5 }, dpp4, s1), 'SITA', COLORS.ElectricCyan, w, h, 5.8);
    if (s2 > 0.15) drawLigandOrb(ctx, lerpOffset({ x: dpp4.x + 20, y: dpp4.y }, glp1r, s2), 'GLP-1 Ativo', COLORS.BioEmerald, w, h, 5.6);
  } else if (profile.drugId === 'diazoxido') {
    const katp = { x: cx - r * 0.78, y: cy - r * 0.2 };
    drawIonChannel(ctx, katp, 'K_ATP ABERTO (K⁺ Out)', COLORS.AmberEnzyme, 0.9 * progress, w, h);
    drawLigandOrb(ctx, lerpOffset({ x: cx - r * 1.25, y: cy - r * 0.22 }, katp, s1), 'DIAZÓXIDO', COLORS.AmberEnzyme, w, h, 6);
    if (s2 > 0.2) {
      drawLigandOrb(ctx, lerpOffset(katp, { x: katp.x - 42, y: katp.y - 16 }, s2), 'K⁺ Out (-75mV)', COLORS.ElectricCyan, w, h, 5);
      drawSceneLabel(ctx, 'Exocitose Insulina Retida', { x: cx + r * 0.1, y: cy + r * 0.45 }, COLORS.AmberEnzyme, w, h);
    }
  } else {
    drawIonChannel(ctx, { x: cx - r * 0.78, y: cy }, profile.targetLabel.slice(0, 18), COLORS.BioEmerald, outcome, w, h);
  }

  drawSceneLabel(ctx, 'Ilhota: Célula Beta (β) Pancreática • Insulina', { x: cx - r * 0.95, y: cy - r - 22 }, COLORS.BioEmerald, w, h);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: cx, y: cy + r + 14 }, COLORS.BioEmerald, outcome, w, h);
}

export function drawAlfaPancreaticaLayout(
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
  const r = minD * 0.3;

  fillCircle(ctx, cx, cy, r, withAlpha(COLORS.OncologyViolet, 0.13));
  strokeCircle(ctx, cx, cy, r, COLORS.OncologyViolet, 3);
  fillCircle(ctx, cx - r * 0.3, cy + r * 0.16, r * 0.26, withAlpha(COLORS.NeuralIndigo, 0.26));

  for (const gp of [
    { x: cx + r * 0.32, y: cy - r * 0.18 },
    { x: cx + r * 0.42, y: cy + r * 0.22 },
  ]) {
    fillCircle(ctx, gp.x, gp.y, 10, withAlpha(COLORS.CrimsonAlert, 0.24));
    fillCircle(ctx, gp.x, gp.y, 5, COLORS.AmberEnzyme);
  }

  if (profile.drugId === 'octreotida') {
    const sstr = { x: cx - r * 0.85, y: cy - r * 0.22 };
    const girk = { x: cx + r * 0.1, y: cy - r * 0.86 };
    drawReceptorCup(ctx, sstr, 'SSTR2/5 (Gi)', COLORS.OncologyViolet, COLORS.BioEmerald, s1, w, h, '↓ AMPc');
    drawIonChannel(ctx, girk, 'GIRK K⁺ Out', COLORS.ElectricCyan, s2, w, h);
    drawLigandOrb(ctx, lerpOffset({ x: cx - r * 1.25, y: cy - r * 0.3 }, sstr, s1), 'OCTREOT.', COLORS.OncologyViolet, w, h, 6);
    drawSceneLabel(ctx, 'Grânulos de Glucagon Retidos', { x: cx - r * 0.1, y: cy + r * 0.45 }, COLORS.BioEmerald, w, h);
  } else {
    const amyr = { x: cx - r * 0.8, y: cy - r * 0.2 };
    drawReceptorCup(ctx, amyr, 'Eixo AMYR / α-Freio', COLORS.BioEmerald, COLORS.AmberEnzyme, s1, w, h, '↓ Glucagon');
    drawLigandOrb(ctx, lerpOffset({ x: cx - r * 1.22, y: cy - r * 0.26 }, amyr, s1), 'PRAMLINT.', COLORS.BioEmerald, w, h, 6);
    drawSceneLabel(ctx, 'Freio Pós-Prandial de Glucagon', { x: cx - r * 0.15, y: cy + r * 0.42 }, COLORS.AmberEnzyme, w, h);
  }

  drawSceneLabel(ctx, 'Ilhota: Célula Alfa (α) Pancreática • Glucagon', { x: cx - r * 0.95, y: cy - r - 22 }, COLORS.OncologyViolet, w, h);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: cx, y: cy + r + 14 }, COLORS.BioEmerald, outcome, w, h);
}

export function drawGamaPancreaticaLayout(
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
  const rx = minD * 0.33;
  const ry = minD * 0.26;

  fillOval(ctx, cx - rx, cy - ry, rx * 2, ry * 2, withAlpha(COLORS.AmberEnzyme, 0.12));
  strokeOval(ctx, cx - rx, cy - ry, rx * 2, ry * 2, COLORS.AmberEnzyme, 3);
  fillCircle(ctx, cx - rx * 0.35, cy + ry * 0.2, minD * 0.08, withAlpha(COLORS.NeuralIndigo, 0.26));

  const isSecretagogue = profile.drugId === 'betanecol';
  const ppShift = isSecretagogue ? outcome * 24 : 0;
  for (const gp of [
    { x: cx + rx * 0.36, y: cy - ry * 0.22 },
    { x: cx + rx * 0.48, y: cy + ry * 0.18 },
  ]) {
    fillCircle(ctx, gp.x + ppShift, gp.y, 9.5, withAlpha(COLORS.AmberEnzyme, 0.3));
    fillCircle(ctx, gp.x + ppShift, gp.y, 4.8, COLORS.BioEmerald);
  }

  if (isSecretagogue) {
    const m3 = { x: cx - rx * 0.85, y: cy - ry * 0.25 };
    const erCa = { x: cx + rx * 0.05, y: cy + ry * 0.2 };
    drawReceptorCup(ctx, m3, 'M3 Vagal (Gq)', COLORS.BioEmerald, COLORS.AmberEnzyme, s1, w, h, 'PLCβ → IP3');
    drawEnzymePocket(ctx, erCa, 'RE Ca²⁺ → PP', COLORS.AmberEnzyme, w, h);
    drawLigandOrb(ctx, lerpOffset({ x: cx - rx * 1.25, y: cy - ry * 0.28 }, m3, s1), 'BETANEC.', COLORS.BioEmerald, w, h, 6);
  } else {
    const sstr = { x: cx - rx * 0.85, y: cy - ry * 0.25 };
    const cav = { x: cx + rx * 0.05, y: cy + ry * 0.82 };
    drawReceptorCup(ctx, sstr, 'SSTR2/5 (Gi)', COLORS.OncologyViolet, COLORS.BioEmerald, s1, w, h, '↓ AMPc');
    drawIonChannel(ctx, cav, 'Cav Fechado', COLORS.CrimsonAlert, 1 - s2, w, h, s2 > 0.25);
    drawLigandOrb(ctx, lerpOffset({ x: cx - rx * 1.25, y: cy - ry * 0.28 }, sstr, s1), 'LANREOT.', COLORS.OncologyViolet, w, h, 6);
  }

  drawSceneLabel(ctx, 'Ilhota: Célula Gama (γ / PP) • Polipeptídeo Pancreático', { x: cx - rx, y: cy - ry - 22 }, COLORS.AmberEnzyme, w, h);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: cx, y: cy + ry + 14 }, COLORS.BioEmerald, outcome, w, h);
}

export function drawEndotelioVascularLayout(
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
  const left = w * 0.22;
  const right = w * 0.88;
  const lumenTop = h * 0.28;
  const vasodilationExpand = outcome * 14;
  const endoY = h * 0.48 + vasodilationExpand * 0.4;
  const smBottom = h * 0.78 + vasodilationExpand;

  fillRoundRect(ctx, left, lumenTop, right - left, endoY - lumenTop, 12, withAlpha(COLORS.CrimsonAlert, 0.08));
  drawLine(ctx, left, endoY, right, endoY, COLORS.ElectricCyan, 4, 'round');
  fillRoundRect(ctx, left, endoY + 4, right - left, smBottom - endoY, 14, withAlpha(COLORS.BioEmerald, 0.12));
  strokeRoundRect(ctx, left, endoY + 4, right - left, smBottom - endoY, 14, outcome > 0.5 ? COLORS.BioEmerald : COLORS.OncologyViolet, 2.6);

  if (profile.drugId === 'losartana') {
    const at1r = { x: left + (right - left) * 0.35, y: endoY + 8 };
    drawReceptorCup(ctx, at1r, 'AT1R (Gq)', COLORS.ElectricCyan, COLORS.BioEmerald, s2, w, h, 'Vasodilatação');
    drawLigandOrb(ctx, lerpOffset({ x: left + 20, y: lumenTop + 18 }, at1r, s1), 'EXP3174', COLORS.ElectricCyan, w, h, 6);
  } else if (profile.drugId === 'enalapril') {
    const eca = { x: left + (right - left) * 0.32, y: endoY - 4 };
    const enos = { x: left + (right - left) * 0.65, y: endoY + 18 };
    drawEnzymePocket(ctx, eca, 'ECA (Zn²⁺)', COLORS.AmberEnzyme, w, h, true, progress);
    drawEnzymePocket(ctx, enos, 'eNOS → NO•', COLORS.BioEmerald, w, h);
    drawLigandOrb(ctx, lerpOffset({ x: left + 16, y: lumenTop + 18 }, eca, s1), 'Enalaprilato', COLORS.BioEmerald, w, h, 5.8);
    if (s2 > 0.2) drawLigandOrb(ctx, lerpOffset(enos, { x: enos.x, y: smBottom - 20 }, s2), 'NO•', COLORS.ElectricCyan, w, h, 5.2);
  } else if (profile.drugId === 'anlodipino') {
    const cav = { x: left + (right - left) * 0.45, y: endoY + 10 };
    drawIonChannel(ctx, cav, 'Cav1.2 Vascular', COLORS.AmberEnzyme, 1 - s2, w, h, s2 > 0.25);
    drawLigandOrb(ctx, lerpOffset({ x: left + 20, y: lumenTop + 18 }, cav, s1), 'ANLOD.', COLORS.AmberEnzyme, w, h, 6);
  } else if (profile.drugId === 'sildenafila') {
    const sgc = { x: left + (right - left) * 0.32, y: endoY + 42 };
    const pde5 = { x: left + (right - left) * 0.64, y: endoY + 42 };
    drawEnzymePocket(ctx, sgc, 'sGC (GMPc↑)', COLORS.ElectricCyan, w, h);
    drawEnzymePocket(ctx, pde5, 'PDE5', COLORS.OncologyViolet, w, h, true, progress);
    drawLigandOrb(ctx, lerpOffset({ x: left + 20, y: lumenTop + 16 }, pde5, s1), 'SILDEN.', COLORS.ElectricCyan, w, h, 6);
    if (s2 > 0.2) drawSceneLabel(ctx, 'GMPc → PKG → Relaxamento', { x: sgc.x, y: smBottom - 24 }, COLORS.BioEmerald, w, h);
  } else {
    const aldh = { x: left + (right - left) * 0.32, y: endoY + 34 };
    const sgc = { x: left + (right - left) * 0.64, y: endoY + 34 };
    drawEnzymePocket(ctx, aldh, 'ALDH2 → NO•', COLORS.CrimsonAlert, w, h);
    drawEnzymePocket(ctx, sgc, 'sGC (↑GMPc)', COLORS.BioEmerald, w, h);
    drawLigandOrb(ctx, lerpOffset({ x: left + 18, y: lumenTop + 18 }, aldh, s1), 'NTG', COLORS.CrimsonAlert, w, h, 5.8);
    if (s2 > 0.15) drawLigandOrb(ctx, lerpOffset(aldh, sgc, s2), 'NO•', COLORS.ElectricCyan, w, h, 5.5);
  }

  drawSceneLabel(ctx, 'Endotélio Vascular & Músculo Liso Arteriolar', { x: left, y: lumenTop - 14 }, COLORS.ElectricCyan, w, h);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: (left + right) * 0.5, y: smBottom + 14 }, COLORS.BioEmerald, outcome, w, h);
}

export function drawPlaquetaLayout(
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
  const cy = h * 0.53;
  const rx = minD * 0.34;
  const ry = minD * 0.22;

  fillOval(ctx, cx - rx, cy - ry, rx * 2, ry * 2, withAlpha(COLORS.CrimsonAlert, 0.13 * (1 - 0.3 * outcome)));
  strokeOval(ctx, cx - rx, cy - ry, rx * 2, ry * 2, outcome > 0.5 ? COLORS.BioEmerald : COLORS.CrimsonAlert, 3.2);
  fillCircle(ctx, cx - rx * 0.4, cy, 8, withAlpha(COLORS.AmberEnzyme, 0.4));
  fillCircle(ctx, cx + rx * 0.4, cy + 6, 7, withAlpha(COLORS.AmberEnzyme, 0.4));

  if (profile.drugId === 'aspirina') {
    const cox1 = { x: cx, y: cy };
    drawEnzymePocket(ctx, cox1, 'COX-1 (Ser530)', COLORS.CrimsonAlert, w, h, true, progress);
    drawLigandOrb(ctx, lerpOffset({ x: cx - rx * 1.15, y: cy }, cox1, s1), 'AAS (Acetila)', COLORS.CrimsonAlert, w, h, 6);
    if (s2 > 0.2) drawSceneLabel(ctx, 'TXA2 Bloqueado por 7-10 dias', { x: cx - rx * 0.65, y: cy + ry + 6 }, COLORS.BioEmerald, w, h);
  } else if (profile.drugId === 'clopidogrel' || profile.drugId === 'ticagrelor') {
    const p2y12 = { x: cx - rx * 0.65, y: cy - ry * 0.72 };
    const gpiib = { x: cx + rx * 0.65, y: cy - ry * 0.72 };
    const label = profile.drugId === 'clopidogrel' ? 'P2Y12 (Cys97 S-S)' : 'P2Y12 (Alostérico)';
    drawReceptorCup(ctx, p2y12, label, COLORS.AmberEnzyme, COLORS.BioEmerald, s2, w, h, 'AMPc/VASP ↑');
    drawTransporterGate(ctx, gpiib, 'GPIIb/IIIa Fechada', COLORS.BioEmerald, w, h, true);
    drawLigandOrb(ctx, lerpOffset({ x: cx - rx * 1.15, y: cy - ry * 1.1 }, p2y12, s1), profile.drugId.slice(0, 5).toUpperCase(), COLORS.AmberEnzyme, w, h, 6);
  } else {
    const gpiib = { x: cx, y: cy - ry * 0.9 };
    drawTransporterGate(ctx, gpiib, 'GPIIb/IIIa (Sítio RGD)', COLORS.CrimsonAlert, w, h, s2 > 0.2);
    drawLigandOrb(ctx, lerpOffset({ x: cx - rx, y: cy - ry * 1.25 }, gpiib, s1), 'TIROFIBANA', COLORS.ElectricCyan, w, h, 6);
    if (s2 > 0.25) drawSceneLabel(ctx, 'Fibrinogênio Deslocado', { x: cx - 48, y: cy + ry + 6 }, COLORS.BioEmerald, w, h);
  }

  drawSceneLabel(ctx, 'Plaqueta (Trombócito) • Hemostasia Primária', { x: cx - rx, y: cy - ry - 28 }, COLORS.CrimsonAlert, w, h);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: cx, y: cy + ry + 18 }, COLORS.BioEmerald, outcome, w, h);
}

export function drawCelulaImuneLayout(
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

  fillCircle(ctx, cx, cy, r, withAlpha(COLORS.OncologyViolet, 0.14));
  strokeCircle(ctx, cx, cy, r, outcome > 0.5 ? COLORS.BioEmerald : COLORS.OncologyViolet, 3);
  fillCircle(ctx, cx, cy + 8, r * 0.34, withAlpha(COLORS.NeuralIndigo, 0.28));

  if (profile.drugId === 'loratadina') {
    const h1 = { x: cx - r * 0.8, y: cy - r * 0.2 };
    drawReceptorCup(ctx, h1, 'Receptor H1 (Gq)', COLORS.ElectricCyan, COLORS.BioEmerald, s2, w, h, 'Estado Inativo');
    drawLigandOrb(ctx, lerpOffset({ x: cx - r * 1.25, y: cy - r * 0.25 }, h1, s1), 'DESLORAT.', COLORS.ElectricCyan, w, h, 6);
  } else if (profile.drugId === 'montelucaste') {
    const cys = { x: cx - r * 0.8, y: cy - r * 0.2 };
    drawReceptorCup(ctx, cys, 'CysLT1 (Gq)', COLORS.AmberEnzyme, COLORS.BioEmerald, s2, w, h, 'Bloq. LTD4');
    drawLigandOrb(ctx, lerpOffset({ x: cx - r * 1.25, y: cy - r * 0.25 }, cys, s1), 'MONTEL.', COLORS.AmberEnzyme, w, h, 6);
  } else if (profile.drugId === 'ciclosporina') {
    const cycA = { x: cx - r * 0.38, y: cy - 6 };
    const calc = { x: cx + r * 0.28, y: cy - 6 };
    drawEnzymePocket(ctx, cycA, 'Ciclofilina A', COLORS.ElectricCyan, w, h);
    drawEnzymePocket(ctx, calc, 'Calcineurina ─┤ NFAT', COLORS.OncologyViolet, w, h, true, progress);
    drawLigandOrb(ctx, lerpOffset({ x: cx - r * 1.05, y: cy - 12 }, calc, progress), 'CsA', COLORS.OncologyViolet, w, h, 6);
  } else {
    const cd20 = { x: cx - r * 0.85, y: cy - r * 0.25 };
    const nk = { x: cx + r * 0.85, y: cy - r * 0.35 };
    drawReceptorCup(ctx, cd20, 'CD20', COLORS.ElectricCyan, COLORS.CrimsonAlert, s1, w, h);
    drawAntibodyShape(ctx, { x: cd20.x - 16 * (1 - s1), y: cd20.y - 10 }, COLORS.ElectricCyan, 1.15);
    drawEnzymePocket(ctx, nk, 'C1q + NK (ADCC)', COLORS.CrimsonAlert, w, h);
  }

  drawSceneLabel(ctx, 'Célula Imune / Mastócito / Linfócito', { x: cx - r * 0.95, y: cy - r - 22 }, COLORS.OncologyViolet, w, h);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: cx, y: cy + r + 14 }, COLORS.BioEmerald, outcome, w, h);
}

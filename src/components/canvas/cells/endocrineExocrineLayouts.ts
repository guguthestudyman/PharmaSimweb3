import type { MechanismVisualProfile } from '../../../data/mechanisms/mechanismVisualProfile';
import {
  COLORS,
  clamp,
  drawEnzymePocket,
  drawIonChannel,
  drawLigandOrb,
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

export function drawHipofisariaLayout(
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
  const r = minD * 0.3;

  const pitAccent = COLORS.SkyKidney;
  fillCircle(ctx, cx, cy, r, withAlpha(pitAccent, 0.13));
  strokeCircle(ctx, cx, cy, r, outcome > 0.5 ? COLORS.BioEmerald : pitAccent, 3);
  fillCircle(ctx, cx + r * 0.2, cy - r * 0.14, r * 0.3, withAlpha(COLORS.NeuralIndigo, 0.25));

  if (profile.drugId === 'cabergolina') {
    const d2 = { x: cx - r, y: cy - r * 0.15 };
    const granules = { x: cx + r * 0.22, y: cy + r * 0.38 };
    drawReceptorCup(ctx, d2, 'Receptor D2 (Gi)', pitAccent, COLORS.BioEmerald, s2, w, h, '↓ AMPc');
    drawLigandOrb(ctx, lerpOffset({ x: cx - r * 1.48, y: d2.y }, d2, s1), 'CABERG.', pitAccent, w, h, 5.8);
    fillCircle(ctx, granules.x, granules.y, 10, withAlpha(COLORS.AmberEnzyme, clamp(1 - 0.65 * outcome, 0.25, 1)));
    drawSceneLabel(ctx, 'Prolactina Retida', { x: granules.x - 42, y: granules.y + 14 }, COLORS.BioEmerald, w, h);
  } else if (profile.drugId === 'leuprolida') {
    const gnrh = { x: cx - r, y: cy };
    drawReceptorCup(ctx, gnrh, 'GnRH-R (Contínuo)', COLORS.OncologyViolet, COLORS.BioEmerald, s2, w, h, 'Down-reg.');
    drawLigandOrb(ctx, lerpOffset({ x: cx - r * 1.48, y: gnrh.y }, gnrh, s1), 'LEUPR.', COLORS.OncologyViolet, w, h, 5.8);
    if (s2 > 0.2) {
      drawSceneLabel(ctx, '↓↓ LH & ↓↓ FSH (Dessensibilizado)', { x: cx - 60, y: cy + r * 0.42 }, COLORS.BioEmerald, w, h);
    }
  } else {
    const v2 = { x: cx - r, y: cy };
    drawReceptorCup(ctx, v2, 'Eixo ADH / V2 (Gs)', COLORS.ElectricCyan, COLORS.BioEmerald, s1, w, h, '↑ AMPc → AQP2');
    drawLigandOrb(ctx, lerpOffset({ x: cx - r * 1.48, y: v2.y }, v2, s1), 'DDAVP', COLORS.ElectricCyan, w, h, 5.8);
  }

  drawSceneLabel(ctx, 'Célula Hipofisária • Adeno/Neuro-Hipófise', { x: cx - r, y: cy - r - 22 }, pitAccent, w, h);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: cx, y: cy + r + 18 }, COLORS.BioEmerald, outcome, w, h);
}

export function drawParatireoideLayout(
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
  const r = minD * 0.29;

  fillCircle(ctx, cx, cy, r, withAlpha(COLORS.AmberEnzyme, 0.13));
  strokeCircle(ctx, cx, cy, r, outcome > 0.5 ? COLORS.BioEmerald : COLORS.AmberEnzyme, 3);
  fillCircle(ctx, cx + r * 0.18, cy - r * 0.08, r * 0.32, withAlpha(COLORS.NeuralIndigo, 0.26));

  const pthAlpha = clamp(1 - 0.65 * outcome, 0.25, 1);
  fillCircle(ctx, cx + r * 0.35, cy + r * 0.42, 9, withAlpha(COLORS.CrimsonAlert, pthAlpha));
  fillCircle(ctx, cx - r * 0.1, cy + r * 0.48, 8, withAlpha(COLORS.CrimsonAlert, pthAlpha));

  if (profile.drugId === 'cinacalcete') {
    const casr = { x: cx - r, y: cy - 10 };
    drawReceptorCup(ctx, casr, 'CaSR Alostérico (+Ca²⁺)', COLORS.AmberEnzyme, COLORS.BioEmerald, s2, w, h, '↓↓ Exocitose PTH');
    drawLigandOrb(ctx, lerpOffset({ x: cx - r * 1.48, y: casr.y }, casr, s1), 'CINACALC.', COLORS.AmberEnzyme, w, h, 5.8);
  } else {
    const vdr = { x: cx + r * 0.18, y: cy - r * 0.08 };
    drawEnzymePocket(ctx, vdr, 'VDR-RXR Nuclear', COLORS.ElectricCyan, w, h, true, progress);
    drawLigandOrb(ctx, lerpOffset({ x: cx - r * 1.35, y: cy }, vdr, s1), 'CALCITR.', COLORS.ElectricCyan, w, h, 5.8);
  }

  drawSceneLabel(ctx, 'Célula Principal Paratireoide • Regulação de PTH', { x: cx - r, y: cy - r - 22 }, COLORS.AmberEnzyme, w, h);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: cx, y: cy + r + 18 }, COLORS.BioEmerald, outcome, w, h);
}

export function drawAdrenocorticalLayout(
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
  const cx = w * 0.56;
  const cy = h * 0.53;
  const cw = w * 0.56;
  const ch = h * 0.46;
  const left = cx - cw / 2;
  const top = cy - ch / 2;

  fillRoundRect(ctx, left, top, cw, ch, 20, withAlpha(COLORS.AmberEnzyme, 0.12));
  strokeRoundRect(ctx, left, top, cw, ch, 20, outcome > 0.5 ? COLORS.BioEmerald : COLORS.AmberEnzyme, 3);
  fillOval(ctx, left + cw * 0.52, top + ch * 0.22, cw * 0.3, ch * 0.34, withAlpha(COLORS.CrimsonAlert, 0.24));
  strokeOval(ctx, left + cw * 0.52, top + ch * 0.22, cw * 0.3, ch * 0.34, COLORS.CrimsonAlert, 2.2);

  if (profile.drugId === 'metirapona') {
    const cyp11 = { x: left + cw * 0.67, y: top + ch * 0.39 };
    drawEnzymePocket(ctx, cyp11, 'CYP11B1 (11β-OH)', COLORS.CrimsonAlert, w, h, true, progress);
    drawLigandOrb(ctx, lerpOffset({ x: left - 24, y: cy }, cyp11, s1), 'METIRAP.', COLORS.AmberEnzyme, w, h, 6);
  } else if (profile.drugId === 'fentolamina') {
    const aR = { x: left + 4, y: cy };
    drawReceptorCup(ctx, aR, 'α1/α2-AR (Crise Adrenal)', COLORS.CrimsonAlert, COLORS.BioEmerald, s2, w, h, 'Vasodilatação');
    drawLigandOrb(ctx, lerpOffset({ x: left - 34, y: cy }, aR, s1), 'FENTOL.', COLORS.CrimsonAlert, w, h, 6);
  } else {
    const mr = { x: left + cw * 0.34, y: top + ch * 0.56 };
    drawEnzymePocket(ctx, mr, 'MR Nuclear (Addison)', COLORS.BioEmerald, w, h, true, s2);
    drawLigandOrb(ctx, lerpOffset({ x: left - 24, y: mr.y }, mr, s1), 'FLUDRO.', COLORS.BioEmerald, w, h, 6);
  }

  drawSceneLabel(ctx, 'Célula Suprarrenal (Córtex & Medula Cromafim)', { x: left, y: top - 22 }, COLORS.AmberEnzyme, w, h);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: cx, y: top + ch + 16 }, COLORS.BioEmerald, outcome, w, h);
}

export function drawAcinarExocrinaLayout(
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
  const left = w * 0.26;
  const top = h * 0.3;
  const cw = w * 0.58;
  const ch = h * 0.46;

  ctx.beginPath();
  ctx.moveTo(left, top + 14);
  ctx.lineTo(left + cw * 0.72, top);
  ctx.lineTo(left + cw * 0.72, top + ch);
  ctx.lineTo(left, top + ch - 14);
  ctx.closePath();
  ctx.fillStyle = withAlpha(COLORS.BioEmerald, 0.12);
  ctx.fill();
  ctx.strokeStyle = outcome > 0.5 ? COLORS.BioEmerald : COLORS.ElectricCyan;
  ctx.lineWidth = 3;
  ctx.stroke();

  fillRoundRect(ctx, left + cw * 0.76, top + 8, cw * 0.22, ch - 16, 12, withAlpha(COLORS.ElectricCyan, 0.18));
  strokeRoundRect(ctx, left + cw * 0.76, top + 8, cw * 0.22, ch - 16, 12, COLORS.ElectricCyan, 2.2);

  if (profile.drugId === 'pilocarpina') {
    const m3 = { x: left + 4, y: top + ch * 0.5 };
    drawReceptorCup(ctx, m3, 'M3 Basolateral (Gq)', COLORS.BioEmerald, COLORS.ElectricCyan, s1, w, h, '↑ Ca²⁺ → Saliva');
    drawLigandOrb(ctx, lerpOffset({ x: left - 34, y: m3.y }, m3, s1), 'PILOC.', COLORS.BioEmerald, w, h, 6);
    if (s2 > 0.2) {
      drawLigandOrb(ctx, lerpOffset({ x: left + cw * 0.5, y: top + ch * 0.5 }, { x: left + cw * 0.87, y: top + ch * 0.4 }, s2), 'AQP5/H₂O', COLORS.ElectricCyan, w, h, 5.5);
    }
  } else if (profile.drugId === 'ivacaftor') {
    const cftr = { x: left + cw * 0.72, y: top + ch * 0.48 };
    drawIonChannel(ctx, cftr, 'CFTR Apical (Cl⁻/HCO₃⁻)', COLORS.ElectricCyan, progress, w, h);
    drawLigandOrb(ctx, lerpOffset({ x: left + cw * 0.3, y: cftr.y }, cftr, s1), 'IVACAF.', COLORS.ElectricCyan, w, h, 6);
    if (s2 > 0.2) {
      drawLigandOrb(ctx, lerpOffset(cftr, { x: left + cw * 0.92, y: cftr.y }, s2), 'Cl⁻ Out', COLORS.BioEmerald, w, h, 5);
    }
  } else {
    const zym = { x: left + cw * 0.55, y: top + ch * 0.48 };
    fillCircle(ctx, zym.x, zym.y, 14, withAlpha(COLORS.AmberEnzyme, 0.35));
    drawLigandOrb(ctx, lerpOffset(zym, { x: left + cw * 0.87, y: zym.y }, progress), 'Lipase/Amil.', COLORS.AmberEnzyme, w, h, 6);
  }

  drawSceneLabel(ctx, 'Célula Acinar Exócrina • Ducto Secretor', { x: left, y: top - 22 }, COLORS.BioEmerald, w, h);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: left + cw * 0.5, y: top + ch + 16 }, COLORS.BioEmerald, outcome, w, h);
}

export function drawEsplenicaTimocitoLayout(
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
  const r = minD * 0.3;
  const spleenAccent = COLORS.PurpleSpleen;

  fillCircle(ctx, cx, cy, r, withAlpha(spleenAccent, 0.14));
  strokeCircle(ctx, cx, cy, r, outcome > 0.5 ? COLORS.BioEmerald : spleenAccent, 3);
  fillCircle(ctx, cx + 12, cy + 6, r * 0.3, withAlpha(COLORS.NeuralIndigo, 0.25));

  if (profile.drugId === 'fostamatinibe') {
    const fcr = { x: cx - r, y: cy - 8 };
    const syk = { x: cx - r * 0.28, y: cy - 8 };
    drawReceptorCup(ctx, fcr, 'FcγR (Macrófago Baço)', spleenAccent, COLORS.BioEmerald, s2, w, h, 'Sem Fagocitose');
    drawEnzymePocket(ctx, syk, 'Quinase SYK', COLORS.CrimsonAlert, w, h, true, progress);
    drawLigandOrb(ctx, lerpOffset({ x: cx - r * 1.45, y: cy }, syk, s1), 'R406', COLORS.BioEmerald, w, h, 6);
    drawSceneLabel(ctx, 'Plaqueta Poupada ✓', { x: cx + r * 0.15, y: cy - r * 0.65 }, COLORS.BioEmerald, w, h);
  } else {
    const calc = { x: cx - r * 0.18, y: cy };
    const nuc = { x: cx + 12, y: cy + 6 };
    drawEnzymePocket(ctx, calc, 'FKBP12-Calcineurina', COLORS.ElectricCyan, w, h, true, progress);
    drawLigandOrb(ctx, lerpOffset({ x: cx - r * 1.4, y: cy }, calc, s1), 'TAC', COLORS.ElectricCyan, w, h, 6);
    if (s2 > 0.25) {
      drawSceneLabel(ctx, 'NFAT Bloq. → ↓↓ IL-2', { x: nuc.x - 42, y: nuc.y + 30 }, COLORS.BioEmerald, w, h);
    }
  }

  drawSceneLabel(ctx, 'Baço / Timo • Célula Esplênica & Linfócito T', { x: cx - r, y: cy - r - 22 }, spleenAccent, w, h);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: cx, y: cy + r + 18 }, COLORS.BioEmerald, outcome, w, h);
}

export function drawGonadalLayout(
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
  const r = minD * 0.3;

  fillCircle(ctx, cx, cy, r, withAlpha(COLORS.OncologyViolet, 0.13));
  strokeCircle(ctx, cx, cy, r, outcome > 0.5 ? COLORS.BioEmerald : COLORS.OncologyViolet, 3);
  fillCircle(ctx, cx + r * 0.18, cy, r * 0.32, withAlpha(COLORS.NeuralIndigo, 0.26));

  if (profile.drugId === 'anastrozol') {
    const aro = { x: cx - r * 0.26, y: cy - 10 };
    drawEnzymePocket(ctx, aro, 'CYP19A1 Aromatase', COLORS.OncologyViolet, w, h, true, progress);
    drawLigandOrb(ctx, lerpOffset({ x: cx - r * 1.4, y: cy - 10 }, aro, s1), 'ANASTR.', COLORS.OncologyViolet, w, h, 6);
    if (s2 > 0.25) drawSceneLabel(ctx, '↓↓ Estradiol (E2 -97%)', { x: cx - 24, y: cy + 36 }, COLORS.BioEmerald, w, h);
  } else if (profile.drugId === 'abiraterona') {
    const cyp17 = { x: cx - r * 0.26, y: cy - 10 };
    drawEnzymePocket(ctx, cyp17, 'CYP17A1 (Leydig)', COLORS.AmberEnzyme, w, h, true, progress);
    drawLigandOrb(ctx, lerpOffset({ x: cx - r * 1.4, y: cy - 10 }, cyp17, s1), 'ABIRAT.', COLORS.AmberEnzyme, w, h, 6);
    if (s2 > 0.25) drawSceneLabel(ctx, 'Zero DHEA / Testosterona', { x: cx - 32, y: cy + 36 }, COLORS.BioEmerald, w, h);
  } else {
    const er = { x: cx + r * 0.18, y: cy };
    drawEnzymePocket(ctx, er, 'ERα (Hélice H12)', COLORS.ElectricCyan, w, h, true, progress);
    drawLigandOrb(ctx, lerpOffset({ x: cx - r * 1.4, y: cy }, er, s1), 'ENDOXIF.', COLORS.ElectricCyan, w, h, 6);
  }

  drawSceneLabel(ctx, 'Célula Gonadal (Granulosa / Leydig) • Esteroides', { x: cx - r, y: cy - r - 22 }, COLORS.OncologyViolet, w, h);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: cx, y: cy + r + 18 }, COLORS.BioEmerald, outcome, w, h);
}

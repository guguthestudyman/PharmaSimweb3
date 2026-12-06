import type { MechanismVisualProfile } from '../../../data/mechanisms/mechanismVisualProfile';
import {
  COLORS,
  clamp,
  drawAntibodyShape,
  drawEnzymePocket,
  drawIonChannel,
  drawLigandOrb,
  drawReceptorCup,
  drawSceneLabel,
  drawTransporterGate,
  fillCircle,
  lerpOffset,
  strokeCircle,
  withAlpha,
} from '../canvasPrimitives';

export function drawExclusiveHepatocyteScene(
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
  const cy = h * 0.52;
  const r = minD * 0.3;

  switch (profile.drugId) {
    case 'entacapona':
    case 'tolcapona': {
      const comt = { x: cx - r * 0.3, y: cy - 8 };
      drawEnzymePocket(
        ctx,
        comt,
        profile.drugId === 'tolcapona' ? 'COMT Dual (BHE+Fíg.)' : 'COMT Periférica',
        COLORS.AmberEnzyme,
        w,
        h,
        true,
        progress
      );
      drawLigandOrb(ctx, lerpOffset({ x: cx - r * 0.9, y: cy - 8 }, comt, s1), profile.drugId.slice(0, 5).toUpperCase(), COLORS.AmberEnzyme, w, h, 6);
      if (s2 > 0.2) drawLigandOrb(ctx, lerpOffset({ x: cx, y: cy + 16 }, { x: cx + r * 0.85, y: cy - 16 }, s2), 'L-DOPA Intacta', COLORS.BioEmerald, w, h, 6);
      break;
    }
    case 'sinvastatina': {
      const oatp = { x: cx - r * 0.72, y: cy };
      const hmg = { x: cx - 10, y: cy + 8 };
      const ldlr = { x: cx + r * 0.25, y: cy - r * 0.8 };
      drawTransporterGate(ctx, oatp, 'OATP1B1', COLORS.ElectricCyan, w, h);
      drawEnzymePocket(ctx, hmg, 'HMG-CoA Red.', COLORS.AmberEnzyme, w, h, true, progress);
      drawReceptorCup(ctx, ldlr, 'LDL-R (↑SREBP2)', COLORS.ElectricCyan, COLORS.BioEmerald, outcome, w, h, 'Depura LDL');
      drawLigandOrb(ctx, lerpOffset(oatp, hmg, s1), 'Sinv.-Ácido', COLORS.ElectricCyan, w, h, 5.8);
      break;
    }
    case 'insulina': {
      const ir = { x: cx, y: cy - r * 0.76 };
      drawReceptorCup(ctx, ir, 'Receptor IR (α/β TK)', COLORS.ElectricCyan, COLORS.BioEmerald, s2, w, h, 'PI3K → GLUT4');
      drawLigandOrb(ctx, lerpOffset({ x: cx - 54, y: cy - r - 12 }, { x: ir.x, y: ir.y - 10 }, s1), 'INSULINA', COLORS.ElectricCyan, w, h, 6.2);
      if (s2 > 0.2) drawSceneLabel(ctx, 'Síntese Glicogênio ↑ • Glicose ↓', { x: cx - 48, y: cy + 26 }, COLORS.BioEmerald, w, h);
      break;
    }
    case 'tirzepatida': {
      const gipr = { x: cx - 32, y: cy - r * 0.74 };
      const glp1r = { x: cx + 32, y: cy - r * 0.74 };
      drawReceptorCup(ctx, gipr, 'GIPR', COLORS.BioEmerald, COLORS.BioEmerald, s2, w, h);
      drawReceptorCup(ctx, glp1r, 'GLP-1R', COLORS.ElectricCyan, COLORS.BioEmerald, s2, w, h);
      drawLigandOrb(ctx, lerpOffset({ x: cx - 60, y: cy - r - 16 }, { x: cx, y: cy - r * 0.84 }, s1), 'GIP+GLP1', COLORS.BioEmerald, w, h, 6.2);
      break;
    }
    case 'paracetamol': {
      const cyp2e1 = { x: cx - 24, y: cy - 8 };
      const gsh = { x: cx + 28, y: cy + 14 };
      drawEnzymePocket(ctx, cyp2e1, 'CYP2E1', COLORS.CrimsonAlert, w, h);
      drawLigandOrb(ctx, lerpOffset({ x: cx - r, y: cy - 10 }, cyp2e1, s1), 'APAP', COLORS.AmberEnzyme, w, h, 6);
      if (s2 > 0.1) {
        drawLigandOrb(ctx, lerpOffset(cyp2e1, gsh, s2), 'NAPQI Tóxico', COLORS.CrimsonAlert, w, h, 6.4);
        drawSceneLabel(ctx, 'Depleção GSH → Necrose (Dar NAC!)', { x: cx - 56, y: cy + 36 }, COLORS.CrimsonAlert, w, h);
      }
      break;
    }
    case 'nac': {
      const gshPool = { x: cx, y: cy + 6 };
      fillCircle(ctx, gshPool.x, gshPool.y, 20, withAlpha(COLORS.BioEmerald, 0.28 + 0.4 * outcome));
      strokeCircle(ctx, gshPool.x, gshPool.y, 20, COLORS.BioEmerald, 2);
      drawLigandOrb(ctx, lerpOffset({ x: cx - r, y: cy }, gshPool, s1), 'NAC (Cisteína)', COLORS.ElectricCyan, w, h, 6);
      drawLigandOrb(ctx, lerpOffset({ x: cx + 50, y: cy - 26 }, gshPool, s1), 'NAPQI', COLORS.CrimsonAlert, w, h, 5.5);
      if (s2 > 0.35) drawSceneLabel(ctx, 'GSH Regenerado → Ác. Mercaptúrico', { x: cx - 58, y: cy + 32 }, COLORS.BioEmerald, w, h);
      break;
    }
    case 'fomepizol':
    case 'etanol': {
      const adh = { x: cx, y: cy };
      drawEnzymePocket(ctx, adh, 'ADH (Zn²⁺)', COLORS.AmberEnzyme, w, h, profile.drugId === 'fomepizol', progress);
      drawLigandOrb(ctx, lerpOffset({ x: cx - r, y: cy }, adh, s1), profile.drugId === 'fomepizol' ? 'FOMEPIZOL' : 'ETANOL', COLORS.BioEmerald, w, h, 6);
      drawLigandOrb(ctx, lerpOffset({ x: cx + 42, y: cy - 26 }, { x: cx + 68, y: cy - 36 }, s2), 'Metanol Bloq.', COLORS.CrimsonAlert, w, h, 5.2);
      break;
    }
    case 'vitamina_k': {
      const vkor = { x: cx - 26, y: cy };
      const ggcx = { x: cx + 28, y: cy };
      drawEnzymePocket(ctx, vkor, 'VKOR → KH₂', COLORS.AmberEnzyme, w, h);
      drawEnzymePocket(ctx, ggcx, 'GGCX (II,VII,IX,X)', COLORS.BioEmerald, w, h);
      drawLigandOrb(ctx, lerpOffset({ x: cx - r, y: cy }, ggcx, progress), 'Vit. K₁ (KH₂)', COLORS.BioEmerald, w, h, 6);
      break;
    }
    case 'idarucizumabe':
    case 'protamina':
    case 'azul_metileno':
    case 'leucovorina': {
      const center = { x: cx, y: cy };
      const tag =
        profile.drugId === 'idarucizumabe'
          ? 'Fab 1:1 + Dabigatrana'
          : profile.drugId === 'protamina'
            ? 'Arg(+) + Heparina(-)'
            : profile.drugId === 'azul_metileno'
              ? 'Leucometileno Fe³⁺→Fe²⁺'
              : '5-Formil-THF (Bypass DHFR)';
      if (profile.drugId === 'idarucizumabe') drawAntibodyShape(ctx, center, COLORS.BioEmerald, 1.2);
      drawLigandOrb(ctx, lerpOffset({ x: cx - r, y: cy }, center, s1), profile.drugId.slice(0, 6).toUpperCase(), COLORS.ElectricCyan, w, h, 6);
      drawSceneLabel(ctx, tag, { x: cx - 48, y: cy + 26 }, COLORS.BioEmerald, w, h);
      break;
    }
    case 'cimetidina':
    case 'claritromicina':
    case 'efavirenz':
    case 'dipirona': {
      const cypPos = { x: cx - 10, y: cy };
      const isInducer = profile.drugId === 'efavirenz';
      const isProdrug = profile.drugId === 'dipirona';
      drawEnzymePocket(
        ctx,
        cypPos,
        profile.targetLabel.slice(0, 20),
        isInducer || isProdrug ? COLORS.BioEmerald : COLORS.CrimsonAlert,
        w,
        h,
        !isInducer && !isProdrug,
        progress
      );
      drawLigandOrb(ctx, lerpOffset({ x: cx - r, y: cy }, cypPos, s1), profile.drugId.slice(0, 6).toUpperCase(), profile.accentColor, w, h, 6);
      break;
    }
    default: {
      drawEnzymePocket(ctx, { x: cx, y: cy }, profile.targetLabel.slice(0, 18), profile.accentColor, w, h);
      break;
    }
  }
}

export function drawExclusiveEnterocyteScene(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  progress: number,
  outcome: number
) {
  const s1 = clamp(progress / 0.34, 0, 1);
  const s2 = clamp((progress - 0.3) / 0.42, 0, 1);
  const left = w * 0.28;
  const top = h * 0.32;
  const ew = w * 0.54;
  const eh = h * 0.46;

  switch (profile.drugId) {
    case 'semaglutida':
    case 'liraglutida':
    case 'dulaglutida': {
      const glp1r = { x: left + ew * 0.48, y: top + 6 };
      const note =
        profile.drugId === 'semaglutida'
          ? 'GLP-1R (SNAC / Semanal)'
          : profile.drugId === 'liraglutida'
            ? 'GLP-1R (Albumina C16)'
            : 'GLP-1R (Fc-IgG4)';
      drawReceptorCup(ctx, glp1r, note, COLORS.ElectricCyan, COLORS.BioEmerald, s2, w, h, 'Gs → ↑AMPc');
      drawLigandOrb(ctx, lerpOffset({ x: left + 12, y: top - 24 }, { x: glp1r.x, y: glp1r.y - 10 }, s1), profile.drugId.slice(0, 4).toUpperCase(), COLORS.ElectricCyan, w, h, 6);
      break;
    }
    case 'gliclazida':
    case 'glimepirida': {
      const sur1 = { x: left + ew * 0.36, y: top + eh * 0.38 };
      const cav = { x: left + ew * 0.72, y: top + eh * 0.44 };
      drawIonChannel(ctx, sur1, 'SUR1 / K_ATP', COLORS.AmberEnzyme, 1 - s2, w, h, s2 > 0.25);
      drawIonChannel(ctx, cav, 'Cav (Ca²⁺→Insulina)', COLORS.BioEmerald, outcome, w, h);
      drawLigandOrb(ctx, lerpOffset({ x: left - 18, y: top + 20 }, sur1, s1), profile.drugId.slice(0, 5).toUpperCase(), COLORS.AmberEnzyme, w, h, 6);
      break;
    }
    case 'metformina': {
      const oct1 = { x: left + ew * 0.32, y: top + 4 };
      const ampk = { x: left + ew * 0.56, y: top + eh * 0.55 };
      drawTransporterGate(ctx, oct1, 'OCT1', COLORS.BioEmerald, w, h);
      drawEnzymePocket(ctx, ampk, 'Complexo I → AMPK', COLORS.BioEmerald, w, h);
      drawLigandOrb(ctx, lerpOffset({ x: left + 16, y: top - 22 }, ampk, progress), 'METFORMINA', COLORS.BioEmerald, w, h, 6);
      break;
    }
    case 'carbidopa':
    case 'benserazida': {
      const ddc = { x: left + ew * 0.52, y: top + eh * 0.48 };
      drawEnzymePocket(ctx, ddc, profile.drugId === 'carbidopa' ? 'DDC (PLP Hidrazona)' : 'AADC Mucosa', COLORS.AmberEnzyme, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: left, y: top + 16 }, ddc, s1), profile.drugId.slice(0, 5).toUpperCase(), COLORS.AmberEnzyme, w, h, 6);
      if (s2 > 0.2) drawLigandOrb(ctx, lerpOffset({ x: left + 20, y: top + eh - 14 }, { x: left + ew * 0.84, y: top + eh + 8 }, s2), 'L-DOPA → BHE', COLORS.BioEmerald, w, h, 5.8);
      break;
    }
    case 'ondansetrona': {
      const h5t3 = { x: left + ew * 0.55, y: top + eh };
      drawIonChannel(ctx, h5t3, '5-HT3 Vagal', COLORS.ElectricCyan, 1 - s2, w, h, s2 > 0.25);
      drawLigandOrb(ctx, lerpOffset({ x: left + 24, y: top + eh * 0.5 }, h5t3, s1), 'ONDANS.', COLORS.ElectricCyan, w, h, 6);
      break;
    }
    case 'aspirina': {
      const cox1 = { x: left + ew * 0.52, y: top + eh * 0.48 };
      drawEnzymePocket(ctx, cox1, 'COX-1 (Ser530-OH)', COLORS.CrimsonAlert, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: left, y: top + 16 }, cox1, s1), 'AAS (Acetila)', COLORS.CrimsonAlert, w, h, 6);
      break;
    }
    default: {
      drawReceptorCup(ctx, { x: left + ew * 0.5, y: top + 6 }, profile.targetLabel.slice(0, 18), COLORS.BioEmerald, COLORS.ElectricCyan, outcome, w, h);
      break;
    }
  }
}

export function drawExclusiveNephronScene(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  progress: number,
  outcome: number
) {
  const s1 = clamp(progress / 0.34, 0, 1);
  const s2 = clamp((progress - 0.3) / 0.42, 0, 1);

  switch (profile.drugId) {
    case 'dapagliflozina': {
      const sglt2 = { x: w * 0.5, y: h * 0.42 };
      drawTransporterGate(ctx, sglt2, 'SGLT2 Proximal', COLORS.ElectricCyan, w, h, s2 > 0.25);
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.32, y: h * 0.42 }, sglt2, s1), 'DAPA', COLORS.ElectricCyan, w, h, 6);
      if (s2 > 0.2) drawLigandOrb(ctx, { x: w * 0.78, y: h * (0.76 - 0.34 * outcome) }, 'Glicose+Na⁺', COLORS.AmberEnzyme, w, h, 5.5);
      break;
    }
    case 'gentamicina':
    case 'amicacina': {
      const megalin = { x: w * 0.5, y: h * 0.42 };
      const lyso = { x: w * 0.5, y: h * 0.62 };
      drawReceptorCup(ctx, megalin, 'Receptor Megalina', COLORS.AmberEnzyme, COLORS.CrimsonAlert, s1, w, h);
      fillCircle(ctx, lyso.x, lyso.y, 16, withAlpha(COLORS.CrimsonAlert, 0.28 + 0.45 * outcome));
      strokeCircle(ctx, lyso.x, lyso.y, 16, COLORS.CrimsonAlert, 2);
      drawSceneLabel(ctx, `Lisossomo Tubular (${profile.drugId.slice(0, 4).toUpperCase()})`, { x: lyso.x - 42, y: lyso.y + 18 }, COLORS.CrimsonAlert, w, h);
      drawLigandOrb(ctx, lerpOffset(megalin, lyso, s2), profile.drugId.slice(0, 4).toUpperCase(), COLORS.AmberEnzyme, w, h, 5.8);
      break;
    }
    case 'litio': {
      const enac = { x: w * 0.78, y: h * 0.56 };
      drawIonChannel(ctx, enac, 'ENaC Coletor', COLORS.ElectricCyan, 0.7, w, h);
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.62, y: h * 0.56 }, { x: enac.x + 14, y: enac.y }, progress), 'Li⁺ (↓AQP2)', COLORS.ElectricCyan, w, h, 6);
      break;
    }
    default: {
      drawTransporterGate(ctx, { x: w * 0.5, y: h * 0.42 }, profile.targetLabel.slice(0, 16), COLORS.BioEmerald, w, h);
      break;
    }
  }
}

export function drawExclusiveBronchialScene(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  progress: number,
  outcome: number
) {
  const s1 = clamp(progress / 0.34, 0, 1);
  const s2 = clamp((progress - 0.3) / 0.42, 0, 1);
  const left = w * 0.25;
  const top = h * 0.34;
  const bw = w * 0.58;
  const bh = h * 0.44;

  switch (profile.drugId) {
    case 'prednisona':
    case 'dexametasona': {
      const gr = { x: left + bw * 0.34, y: top + bh * 0.52 };
      const nfkb = { x: left + bw * 0.68, y: top + bh * 0.54 };
      drawReceptorCup(ctx, gr, 'GR Citosol', COLORS.ElectricCyan, COLORS.BioEmerald, s1, w, h);
      drawEnzymePocket(ctx, nfkb, 'NF-κB Nuclear', COLORS.CrimsonAlert, w, h, true, progress);
      const label = profile.drugId === 'prednisona' ? 'Prednisolona' : 'Dexametasona';
      drawLigandOrb(ctx, lerpOffset({ x: left + 12, y: top + 16 }, nfkb, progress), label.slice(0, 6), COLORS.BioEmerald, w, h, 6);
      break;
    }
    case 'gmcsf': {
      const gmcsfr = { x: left + bw * 0.5, y: top + 4 };
      drawReceptorCup(ctx, gmcsfr, 'GM-CSFRβ (JAK2)', COLORS.ElectricCyan, COLORS.BioEmerald, s2, w, h, 'Limpa Alvéolo');
      drawLigandOrb(ctx, lerpOffset({ x: left + 18, y: top - 22 }, { x: gmcsfr.x, y: gmcsfr.y - 10 }, s1), 'Sargramostim', COLORS.ElectricCyan, w, h, 6);
      break;
    }
    default: {
      void outcome;
      break;
    }
  }
}

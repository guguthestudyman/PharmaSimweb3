import type { MechanismVisualProfile } from '../../../data/mechanisms/mechanismVisualProfile';
import {
  COLORS,
  clamp,
  drawAntibodyShape,
  drawBlockX,
  drawEnzymePocket,
  drawIonChannel,
  drawLigandOrb,
  drawLine,
  drawReceptorCup,
  drawSceneArrow,
  drawSceneLabel,
  drawTransporterGate,
  fillCircle,
  fillOval,
  lerpOffset,
  strokeCircle,
  withAlpha,
} from '../canvasPrimitives';

export function drawExclusiveTumorScene(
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
  const r = minD * 0.31 * (1 - 0.16 * outcome);
  const topMembraneY = cy - r;

  switch (profile.drugId) {
    case 'zongertinibe': {
      drawReceptorCup(ctx, { x: cx - 26, y: topMembraneY }, 'HER2 (Cys805)', COLORS.ElectricCyan, COLORS.BioEmerald, s2, w, h, 'Tioéter S-C');
      drawReceptorCup(ctx, { x: cx + 34, y: topMembraneY }, 'EGFR (Poupado)', '#94A3B8', '#94A3B8', 0, w, h);
      const pocket = { x: cx - 26, y: topMembraneY + 26 };
      drawEnzymePocket(ctx, pocket, 'Bolsão ATP', COLORS.BioEmerald, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.16, y: cy }, pocket, s1), 'ZONG', COLORS.BioEmerald, w, h, 6.2);
      if (s2 > 0.25) drawSceneLabel(ctx, 'Sem MAPK/PI3K → Apoptose G1', { x: cx - 46, y: cy + r + 10 }, COLORS.BioEmerald, w, h);
      break;
    }

    case 'erlotinibe': {
      drawReceptorCup(ctx, { x: cx, y: topMembraneY }, 'EGFR (HER1)', COLORS.ElectricCyan, COLORS.AmberEnzyme, s2, w, h, 'Bloq. ATP Rev.');
      const tk = { x: cx, y: topMembraneY + 26 };
      drawEnzymePocket(ctx, tk, 'TK EGFR', COLORS.AmberEnzyme, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.18, y: cy }, tk, s1), 'ERLOT.', COLORS.ElectricCyan, w, h, 6);
      break;
    }

    case 'imatinibe': {
      const bcrAbl = { x: cx, y: cy - 12 };
      drawEnzymePocket(ctx, bcrAbl, 'BCR-ABL (t9;22)', COLORS.AmberEnzyme, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.18, y: cy - 12 }, bcrAbl, s1), 'IMATINIBE', COLORS.AmberEnzyme, w, h, 6.2);
      if (s2 > 0.25) drawSceneLabel(ctx, 'Trava DFG-Out • Clone Ph+ ↓', { x: cx - 48, y: cy + 28 }, COLORS.BioEmerald, w, h);
      break;
    }

    case 'trastuzumabe': {
      const her2 = { x: cx - 22, y: topMembraneY };
      const nk = { x: w * 0.2 + (cx - r - w * 0.2 - 18) * s2, y: cy - 18 };
      drawReceptorCup(ctx, her2, 'HER2 (Sub IV)', COLORS.OncologyViolet, COLORS.BioEmerald, s1, w, h);
      drawAntibodyShape(ctx, { x: her2.x, y: her2.y - 14 }, COLORS.ElectricCyan, 1.15);
      fillCircle(ctx, nk.x, nk.y, 20, withAlpha(COLORS.BioEmerald, 0.28));
      strokeCircle(ctx, nk.x, nk.y, 20, COLORS.BioEmerald, 2.4);
      drawSceneLabel(ctx, 'Célula NK (FcγRIIIa)', { x: nk.x - 36, y: nk.y - 34 }, COLORS.BioEmerald, w, h);
      if (s2 > 0.35) drawSceneArrow(ctx, nk, { x: her2.x - 6, y: her2.y - 8 }, COLORS.CrimsonAlert, s2);
      break;
    }

    case 'nivolumabe':
    case 'pembrolizumabe':
    case 'ipilimumabe': {
      const tCell = { x: w * 0.2 + 42 * s2, y: cy - 12 };
      const ligandPos = { x: cx - r, y: cy - 12 };
      const targetTag = profile.drugId === 'ipilimumabe' ? 'CTLA-4 / B7' : 'PD-1 / PD-L1';
      const mAbTag = profile.drugId.slice(0, 4).toUpperCase();
      fillCircle(ctx, tCell.x, tCell.y, 21, withAlpha(COLORS.ElectricCyan, 0.28));
      strokeCircle(ctx, tCell.x, tCell.y, 21, COLORS.ElectricCyan, 2.4);
      drawSceneLabel(ctx, 'T CD8⁺', { x: tCell.x - 16, y: tCell.y - 34 }, COLORS.ElectricCyan, w, h);
      drawReceptorCup(ctx, ligandPos, targetTag, COLORS.AmberEnzyme, COLORS.BioEmerald, s2, w, h);
      drawAntibodyShape(ctx, { x: (tCell.x + ligandPos.x) * 0.5, y: cy - 22 }, COLORS.BioEmerald, 1.1);
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.16, y: cy + 28 }, { x: ligandPos.x, y: cy - 20 }, s1), mAbTag, COLORS.BioEmerald, w, h, 5.8);
      if (s2 > 0.3) drawSceneArrow(ctx, tCell, { x: cx - 10, y: cy }, COLORS.BioEmerald, s2);
      break;
    }

    case 'trastuzumabe_entansina':
    case 'trastuzumabe_deruxtecana':
    case 'brentuximabe_vedotina': {
      const surfaceR = profile.drugId === 'brentuximabe_vedotina' ? 'CD30' : 'HER2';
      const payload =
        profile.drugId === 'trastuzumabe_deruxtecana'
          ? 'DXd (Topo I)'
          : profile.drugId === 'brentuximabe_vedotina'
            ? 'MMAE (Fuso)'
            : 'DM1 (Tubulina)';
      const receptor = { x: cx + 18, y: topMembraneY };
      drawReceptorCup(ctx, receptor, surfaceR, COLORS.OncologyViolet, COLORS.ElectricCyan, s1, w, h);
      drawAntibodyShape(ctx, { x: receptor.x, y: receptor.y - 12 }, COLORS.OncologyViolet, 1);
      const lyso = { x: cx + 22, y: cy - 6 };
      fillCircle(ctx, lyso.x, lyso.y, 14, withAlpha(COLORS.AmberEnzyme, 0.35));
      drawSceneLabel(ctx, 'Lisossomo', { x: lyso.x + 16, y: lyso.y - 6 }, COLORS.AmberEnzyme, w, h);
      drawLigandOrb(ctx, lerpOffset({ x: receptor.x, y: receptor.y - 10 }, lyso, s1), 'ADC', COLORS.OncologyViolet, w, h, 5.8);
      if (s2 > 0.25) {
        drawLigandOrb(ctx, lerpOffset(lyso, { x: cx, y: cy + 16 }, s2), payload, COLORS.CrimsonAlert, w, h, 6);
        if (profile.drugId === 'trastuzumabe_deruxtecana' && outcome > 0.2) {
          drawSceneArrow(ctx, { x: cx + 20, y: cy + 16 }, { x: cx + r + 26, y: cy + 20 }, COLORS.CrimsonAlert, outcome);
          drawSceneLabel(ctx, 'Efeito Bystander', { x: cx + r - 8, y: cy + 28 }, COLORS.CrimsonAlert, w, h);
        }
      }
      break;
    }

    case 'blinatumomabe':
    case 'teclistamabe':
    case 'epcoritamabe': {
      const tumorAg =
        profile.drugId === 'blinatumomabe' ? 'CD19' : profile.drugId === 'teclistamabe' ? 'BCMA' : 'CD20';
      const tCell = { x: w * 0.2 + 36 * s2, y: cy };
      const agPos = { x: cx - r, y: cy };
      fillCircle(ctx, tCell.x, tCell.y, 21, withAlpha(COLORS.BioEmerald, 0.26));
      strokeCircle(ctx, tCell.x, tCell.y, 21, COLORS.BioEmerald, 2.4);
      drawSceneLabel(ctx, 'T CD3+', { x: tCell.x - 16, y: tCell.y - 34 }, COLORS.BioEmerald, w, h);
      drawReceptorCup(ctx, agPos, `${tumorAg} ↔ CD3`, COLORS.ElectricCyan, COLORS.BioEmerald, s2, w, h);
      drawLine(ctx, tCell.x + 18, tCell.y, agPos.x, agPos.y, COLORS.ElectricCyan, 4.5, 'round');
      if (s2 > 0.3) {
        drawLigandOrb(ctx, lerpOffset(tCell, { x: cx, y: cy }, s2), 'Perforina', COLORS.CrimsonAlert, w, h, 5.5);
      }
      break;
    }

    case 'tisagenlecleucel':
    case 'axicabtagene':
    case 'lisocabtagene': {
      const carDomain =
        profile.drugId === 'tisagenlecleucel'
          ? 'CAR 4-1BB (CD19)'
          : profile.drugId === 'axicabtagene'
            ? 'CAR CD28 (Rápido)'
            : 'CAR CD4:CD8 1:1';
      const carT = { x: w * 0.2 + 44 * s2, y: cy };
      fillCircle(ctx, carT.x, carT.y, 23, withAlpha(COLORS.BioEmerald, 0.3));
      strokeCircle(ctx, carT.x, carT.y, 23, COLORS.BioEmerald, 2.8);
      drawSceneLabel(ctx, carDomain, { x: carT.x - 36, y: carT.y - 36 }, COLORS.BioEmerald, w, h);
      drawReceptorCup(ctx, { x: cx - r, y: cy }, 'CD19 Tumor', COLORS.ElectricCyan, COLORS.CrimsonAlert, s2, w, h);
      if (s2 > 0.25) {
        drawSceneArrow(ctx, { x: carT.x + 20, y: cy - 8 }, { x: cx - 12, y: cy - 6 }, COLORS.CrimsonAlert, s2);
        drawSceneArrow(ctx, { x: carT.x + 20, y: cy + 8 }, { x: cx - 12, y: cy + 6 }, COLORS.AmberEnzyme, s2);
        drawSceneLabel(ctx, 'Granzima B / Perforina', { x: cx - r - 12, y: cy + 24 }, COLORS.CrimsonAlert, w, h);
      }
      break;
    }

    case 'ciclofosfamida': {
      const nuc = { x: cx, y: cy + 12 };
      drawEnzymePocket(ctx, nuc, 'DNA N7-Guanina', COLORS.CrimsonAlert, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.18, y: cy }, nuc, s1), 'Mostarda PM', COLORS.CrimsonAlert, w, h, 6);
      if (s2 > 0.25) drawSceneLabel(ctx, 'Crosslink Interfitas', { x: cx - 40, y: cy + 36 }, COLORS.CrimsonAlert, w, h);
      break;
    }

    case '5_fluorouracil': {
      const tyms = { x: cx, y: cy + 10 };
      drawEnzymePocket(ctx, tyms, 'Timidilato Sintase', COLORS.OncologyViolet, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.18, y: cy }, tyms, s1), 'FdUMP + THF', COLORS.OncologyViolet, w, h, 6);
      if (s2 > 0.25) drawSceneLabel(ctx, 'Sem dTTP (Morte Sem Timina)', { x: cx - 52, y: cy + 34 }, COLORS.AmberEnzyme, w, h);
      break;
    }

    case 'metotrexato': {
      const rfc = { x: cx - r, y: cy };
      const dhfr = { x: cx, y: cy + 10 };
      drawTransporterGate(ctx, rfc, 'RFC1', COLORS.ElectricCyan, w, h);
      drawEnzymePocket(ctx, dhfr, 'DHFR (Poliglut.)', COLORS.AmberEnzyme, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.16, y: cy }, dhfr, s1), 'MTX-(Glu)n', COLORS.AmberEnzyme, w, h, 6);
      break;
    }

    case 'gcsf': {
      const gcsfr = { x: cx, y: topMembraneY };
      drawReceptorCup(ctx, gcsfr, 'G-CSFR (Dímero)', COLORS.BioEmerald, COLORS.ElectricCyan, s2, w, h, 'JAK2-STAT3');
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.18, y: topMembraneY }, { x: gcsfr.x, y: gcsfr.y - 10 }, s1), 'Filgrastim', COLORS.BioEmerald, w, h, 6);
      for (let n = 0; n <= 3; n++) {
        const a = ((n * 90 + 30) * Math.PI) / 180;
        const dist = minD * (0.14 + 0.2 * outcome);
        fillCircle(ctx, cx + dist * Math.cos(a), cy + dist * Math.sin(a), 7.5, withAlpha(COLORS.BioEmerald, 0.85 * Math.max(0.25, s2)));
      }
      drawSceneLabel(ctx, 'Neutrófilos Maduros ↑', { x: cx - 42, y: cy + r + 10 }, COLORS.BioEmerald, w, h);
      break;
    }

    default: {
      const tk = { x: cx, y: topMembraneY + 18 };
      drawReceptorCup(ctx, { x: cx, y: topMembraneY }, profile.targetLabel.slice(0, 18), COLORS.ElectricCyan, COLORS.BioEmerald, s2, w, h);
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.18, y: cy }, tk, s1), profile.drugId.slice(0, 6).toUpperCase(), profile.accentColor, w, h, 6);
      break;
    }
  }
}

export function drawExclusiveCardioScene(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  progress: number,
  outcome: number
) {
  const s1 = clamp(progress / 0.34, 0, 1);
  const s2 = clamp((progress - 0.3) / 0.42, 0, 1);
  const left = w * 0.22;
  const top = h * 0.28;
  const cw = w * 0.66;
  const ch = h * 0.48;

  switch (profile.drugId) {
    case 'diltiazem': {
      const cav = { x: left + cw * 0.32, y: top };
      drawIonChannel(ctx, cav, 'Cav1.2 (Ca²⁺ Tipo L)', COLORS.ElectricCyan, 1 - s2, w, h, s2 > 0.3);
      drawLigandOrb(ctx, lerpOffset({ x: left - 24, y: top - 20 }, cav, s1), 'DILT.', COLORS.ElectricCyan, w, h, 6);
      drawSceneLabel(ctx, '↓ Influxo Ca²⁺ • Condução AV Suave', { x: left + 12, y: top + ch * 0.55 }, COLORS.BioEmerald, w, h);
      break;
    }
    case 'atropina': {
      const m2 = { x: left + cw * 0.45, y: top };
      drawReceptorCup(ctx, m2, 'Muscarínico M2', COLORS.BioEmerald, COLORS.BioEmerald, outcome, w, h, 'Freio Vagal OFF');
      drawLigandOrb(ctx, lerpOffset(m2, { x: left + cw * 0.78, y: top - 28 }, s2), 'ACh Expulsa', COLORS.AmberEnzyme, w, h, 5.5);
      drawLigandOrb(ctx, lerpOffset({ x: left - 20, y: top - 18 }, { x: m2.x, y: m2.y - 10 }, s1), 'ATROPINA', COLORS.BioEmerald, w, h, 6);
      break;
    }
    case 'fingolimode': {
      const s1p = { x: left + cw * 0.3, y: top };
      const girk = { x: left + cw * 0.65, y: top };
      drawReceptorCup(ctx, s1p, 'S1P1 (Gi)', COLORS.AmberEnzyme, COLORS.AmberEnzyme, s1, w, h);
      drawIonChannel(ctx, girk, 'GIRK K⁺', COLORS.AmberEnzyme, outcome, w, h);
      drawLigandOrb(ctx, lerpOffset({ x: left - 20, y: top - 16 }, s1p, s1), 'FTY720-P', COLORS.AmberEnzyme, w, h, 6);
      if (s2 > 0.2) drawLigandOrb(ctx, lerpOffset(girk, { x: girk.x, y: girk.y - 28 }, s2), 'K⁺ Out (↓FC)', COLORS.AmberEnzyme, w, h, 5.2);
      break;
    }
    case 'glucagon': {
      const b1 = { x: left + cw * 0.28, y: top };
      const gcgr = { x: left + cw * 0.66, y: top };
      drawReceptorCup(ctx, b1, 'β1 (Bloqueado)', COLORS.CrimsonAlert, COLORS.CrimsonAlert, 0, w, h);
      drawBlockX(ctx, b1, 9, COLORS.CrimsonAlert);
      drawReceptorCup(ctx, gcgr, 'Receptor GCGR (Gs)', COLORS.BioEmerald, COLORS.BioEmerald, s2, w, h, '↑↑ AMPc / Ca²⁺');
      drawLigandOrb(ctx, lerpOffset({ x: left + cw * 0.45, y: top - 34 }, { x: gcgr.x, y: gcgr.y - 10 }, s1), 'GLUCAGON', COLORS.BioEmerald, w, h, 6.2);
      break;
    }
    case 'digoxina': {
      const atpase = { x: left + cw * 0.28, y: top };
      const ncx = { x: left + cw * 0.66, y: top };
      drawTransporterGate(ctx, atpase, 'Na⁺/K⁺-ATPase', COLORS.AmberEnzyme, w, h, s1 > 0.4);
      drawTransporterGate(ctx, ncx, 'Trocador NCX', COLORS.ElectricCyan, w, h);
      drawLigandOrb(ctx, lerpOffset({ x: left - 18, y: top - 16 }, atpase, s1), 'DIGOXINA', COLORS.AmberEnzyme, w, h, 6);
      fillCircle(ctx, left + cw * 0.5, top + ch * 0.55, 18, withAlpha(COLORS.BioEmerald, 0.25 + 0.45 * outcome));
      drawSceneLabel(ctx, '↑[Na⁺]i → ↓NCX → ↑Ca²⁺ Reticular', { x: left + 16, y: top + ch * 0.55 }, COLORS.AmberEnzyme, w, h);
      break;
    }
    case 'fab_antidigoxina': {
      const atpase = { x: left + cw * 0.34, y: top };
      const fab = lerpOffset({ x: left + cw * 0.85, y: top - 28 }, { x: left + cw * 0.52, y: top - 18 }, s1);
      const complex = lerpOffset({ x: atpase.x, y: atpase.y - 10 }, { x: left + cw * 0.82, y: top - 28 }, s2);
      drawTransporterGate(ctx, atpase, 'Na⁺/K⁺-ATPase', outcome > 0.3 ? COLORS.BioEmerald : COLORS.CrimsonAlert, w, h);
      drawAntibodyShape(ctx, fab, COLORS.BioEmerald, 1.1);
      drawLigandOrb(ctx, complex, 'Fab+Digoxina', COLORS.AmberEnzyme, w, h, 5.8);
      break;
    }
    case 'doxorrubicina': {
      const mito = { x: left + cw * 0.52, y: top + ch * 0.52 };
      fillOval(ctx, mito.x - 30, mito.y - 16, 60, 32, withAlpha(COLORS.CrimsonAlert, 0.28));
      drawSceneLabel(ctx, 'Cardiolipina + Topo IIβ', { x: mito.x - 46, y: mito.y - 30 }, COLORS.CrimsonAlert, w, h);
      drawLigandOrb(ctx, lerpOffset({ x: left, y: top + 12 }, mito, s1), 'DOX-Fe²⁺', COLORS.CrimsonAlert, w, h, 6);
      if (s2 > 0.2) {
        for (let i = 0; i <= 4; i++) {
          const a = ((i * 72 + progress * 140) * Math.PI) / 180;
          fillCircle(ctx, mito.x + 28 * s2 * Math.cos(a), mito.y + 20 * s2 * Math.sin(a), 4, COLORS.AmberEnzyme);
        }
      }
      break;
    }
    case 'amitriptilina': {
      const nav = { x: left + cw * 0.48, y: top };
      drawIonChannel(ctx, nav, 'Nav1.5 Cardíaco', COLORS.CrimsonAlert, 1 - s2, w, h, s2 > 0.3);
      drawLigandOrb(ctx, lerpOffset({ x: left - 20, y: top - 16 }, nav, s1), 'AMI (QRS↑)', COLORS.CrimsonAlert, w, h, 6);
      drawSceneLabel(ctx, 'Retardo Despolarização • Antídoto NaHCO₃', { x: left + 10, y: top + ch * 0.55 }, COLORS.OncologyViolet, w, h);
      break;
    }
    default: {
      const r = { x: left + cw * 0.45, y: top };
      drawIonChannel(ctx, r, profile.targetLabel.slice(0, 18), profile.accentColor, outcome, w, h);
      break;
    }
  }
}

import type { MechanismVisualProfile } from '../../../data/mechanisms/mechanismVisualProfile';
import {
  COLORS,
  clamp,
  drawEnzymePocket,
  drawIonChannel,
  drawLigandOrb,
  drawLine,
  drawPentamerRing,
  drawReceptorCup,
  drawSceneLabel,
  drawTransporterGate,
  fillCircle,
  fillOval,
  lerpOffset,
  strokeCircle,
  withAlpha,
} from '../canvasPrimitives';

export function drawExclusiveNeuronScene(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  progress: number,
  outcome: number
) {
  const s1 = clamp(progress / 0.34, 0, 1);
  const s2 = clamp((progress - 0.3) / 0.42, 0, 1);
  const preCenter = { x: w * 0.42, y: h * 0.34 };
  const postY = h * 0.61;

  switch (profile.drugId) {
    case 'levodopa': {
      const lat1 = { x: w * 0.28, y: h * 0.3 };
      const aadc = { x: w * 0.41, y: h * 0.3 };
      const vmat = { x: w * 0.48, y: h * 0.43 };
      const d1 = { x: w * 0.45, y: postY };
      const d2 = { x: w * 0.67, y: postY };

      drawTransporterGate(ctx, lat1, 'LAT1 (BHE)', COLORS.ElectricCyan, w, h);
      drawEnzymePocket(ctx, aadc, 'AADC (PLP)', COLORS.AmberEnzyme, w, h);
      drawTransporterGate(ctx, vmat, 'VMAT2', COLORS.BioEmerald, w, h);
      drawReceptorCup(ctx, d1, 'Receptor D1', COLORS.NeuralIndigo, COLORS.BioEmerald, outcome, w, h, 'Gs → ↑AMPc');
      drawReceptorCup(ctx, d2, 'Receptor D2', COLORS.ElectricCyan, COLORS.BioEmerald, outcome, w, h, 'Gi → Motor');

      const ldopaPos = lerpOffset({ x: w * 0.16, y: h * 0.3 }, aadc, s1);
      if (s2 < 0.2) drawLigandOrb(ctx, ldopaPos, 'L-DOPA', COLORS.ElectricCyan, w, h, 6);
      if (s2 > 0.05) {
        const daMid = lerpOffset(aadc, vmat, clamp(s2 * 1.4, 0, 1));
        drawLigandOrb(ctx, daMid, 'DA', COLORS.BioEmerald, w, h, 6);
      }
      const cleftProgress = clamp((progress - 0.5) / 0.45, 0, 1);
      if (cleftProgress > 0) {
        drawLigandOrb(ctx, lerpOffset(vmat, { x: d1.x, y: d1.y - 11 }, cleftProgress), 'DA', COLORS.BioEmerald, w, h, 6.2);
        drawLigandOrb(ctx, lerpOffset(vmat, { x: d2.x, y: d2.y - 11 }, cleftProgress), 'DA', COLORS.BioEmerald, w, h, 6.2);
      }
      break;
    }

    case 'selegilina': {
      const mito = { x: w * 0.36, y: h * 0.28 };
      const maob = { x: w * 0.47, y: h * 0.33 };
      const d1 = { x: w * 0.46, y: postY };
      const d2 = { x: w * 0.67, y: postY };
      fillOval(ctx, mito.x - 24, mito.y - 12, 48, 24, withAlpha(COLORS.AmberEnzyme, 0.22));
      drawEnzymePocket(ctx, maob, 'MAO-B (FAD)', COLORS.AmberEnzyme, w, h, true, progress);
      drawReceptorCup(ctx, d1, 'D1', COLORS.NeuralIndigo, COLORS.BioEmerald, outcome, w, h, '↑DA Sináptica');
      drawReceptorCup(ctx, d2, 'D2', COLORS.ElectricCyan, COLORS.BioEmerald, outcome, w, h, 'Prolongada');
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.2, y: h * 0.34 }, maob, s1), 'Propargil', COLORS.CrimsonAlert, w, h, 5.5);
      if (s2 > 0.2) {
        drawSceneLabel(ctx, 'Isômero L (Metab. Anfetamínico)', { x: w * 0.2, y: h * 0.19 }, COLORS.AmberEnzyme, w, h);
        drawLigandOrb(ctx, lerpOffset({ x: w * 0.48, y: h * 0.46 }, { x: d1.x, y: d1.y - 10 }, s2), 'DA', COLORS.BioEmerald, w, h, 6);
        drawLigandOrb(ctx, lerpOffset({ x: w * 0.54, y: h * 0.46 }, { x: d2.x, y: d2.y - 10 }, s2), 'DA', COLORS.BioEmerald, w, h, 6);
      }
      break;
    }

    case 'rasagilina': {
      const maob = { x: w * 0.43, y: h * 0.31 };
      const d1 = { x: w * 0.46, y: postY };
      const d2 = { x: w * 0.67, y: postY };
      drawEnzymePocket(ctx, maob, 'MAO-B (Covalente)', COLORS.AmberEnzyme, w, h, true, progress);
      fillCircle(ctx, w * 0.3, h * 0.31, 14, withAlpha(COLORS.BioEmerald, 0.26 + 0.35 * outcome));
      drawSceneLabel(ctx, 'Bcl-2 / BDNF+', { x: w * 0.22, y: h * 0.22 }, COLORS.BioEmerald, w, h);
      drawReceptorCup(ctx, d1, 'D1', COLORS.ElectricCyan, COLORS.BioEmerald, outcome, w, h, 'Sem Anfetamina');
      drawReceptorCup(ctx, d2, 'D2', COLORS.NeuralIndigo, COLORS.BioEmerald, outcome, w, h, 'Tônus Estável');
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.18, y: h * 0.31 }, maob, s1), 'Aminoindano', COLORS.ElectricCyan, w, h, 5.5);
      if (s2 > 0.15) {
        drawLigandOrb(ctx, lerpOffset({ x: w * 0.48, y: h * 0.46 }, { x: d1.x, y: d1.y - 10 }, s2), 'DA', COLORS.BioEmerald, w, h, 6);
        drawLigandOrb(ctx, lerpOffset({ x: w * 0.55, y: h * 0.46 }, { x: d2.x, y: d2.y - 10 }, s2), 'DA', COLORS.BioEmerald, w, h, 6);
      }
      break;
    }

    case 'pramipexol':
    case 'ropinirol':
    case 'rotigotina':
    case 'bromocriptina':
    case 'apomorfina': {
      const rLeft = { x: w * 0.43, y: postY };
      const rMid = { x: w * 0.57, y: postY };
      const rRight = { x: w * 0.72, y: postY };
      const labelSet: [string, string, string] =
        profile.drugId === 'pramipexol'
          ? ['D3 (Alta Afin.)', 'D2 (Gi)', 'Sem AADC Pré']
          : profile.drugId === 'ropinirol'
            ? ['D2 (Gi)', 'D3 Estriatal', 'Não-Ergot']
            : profile.drugId === 'rotigotina'
              ? ['D1 (Gs)', 'D2/D3 (24h)', 'D4/D5 Tônico']
              : profile.drugId === 'bromocriptina'
                ? ['D2 Estriado', 'D2 Hipófise', '↓ Prolactina']
                : ['D1 Resgate', 'D2 (5-15m)', 'Fim do OFF'];

      drawSceneLabel(ctx, 'Pré-sinapse degenerada (Bypass)', { x: w * 0.28, y: h * 0.26 }, '#94A3B8', w, h);
      drawReceptorCup(ctx, rLeft, labelSet[0], COLORS.ElectricCyan, COLORS.BioEmerald, s2, w, h, 'Ativo');
      drawReceptorCup(ctx, rMid, labelSet[1], COLORS.NeuralIndigo, COLORS.BioEmerald, s2, w, h, labelSet[2]);
      if (profile.drugId === 'rotigotina') {
        drawReceptorCup(ctx, rRight, 'D5/D4', COLORS.AmberEnzyme, COLORS.BioEmerald, outcome, w, h, '24h Contínuo');
        drawLine(ctx, w * 0.22, h * 0.43, rMid.x, rMid.y - 14, withAlpha(COLORS.BioEmerald, 0.6), 3);
      }
      const startPt = { x: w * 0.24, y: h * 0.44 };
      drawLigandOrb(ctx, lerpOffset(startPt, { x: rLeft.x, y: rLeft.y - 10 }, progress), profile.drugId.slice(0, 5).toUpperCase(), COLORS.BioEmerald, w, h, 6.2);
      drawLigandOrb(ctx, lerpOffset(startPt, { x: rMid.x, y: rMid.y - 10 }, progress), '', COLORS.ElectricCyan, w, h, 5.8);
      break;
    }

    case 'zuranolona': {
      const synGaba = { x: w * 0.45, y: postY };
      const extGaba = { x: w * 0.7, y: postY };
      drawPentamerRing(ctx, synGaba, 19, COLORS.ElectricCyan, COLORS.BioEmerald, outcome);
      drawPentamerRing(ctx, extGaba, 19, COLORS.OncologyViolet, COLORS.BioEmerald, outcome);
      drawSceneLabel(ctx, 'GABA-A Sináptico (γ2)', { x: synGaba.x - 42, y: synGaba.y - 38 }, COLORS.ElectricCyan, w, h);
      drawSceneLabel(ctx, 'Extrassináptico (δ)', { x: extGaba.x - 36, y: extGaba.y - 38 }, COLORS.OncologyViolet, w, h);
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.24, y: h * 0.46 }, synGaba, s1), 'ZUR', COLORS.AmberEnzyme, w, h, 6);
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.24, y: h * 0.46 }, extGaba, s1), 'ZUR', COLORS.AmberEnzyme, w, h, 6);
      if (s2 > 0.1) {
        for (let i = 0; i <= 2; i++) {
          const cy = postY + 12 + 26 * ((s2 + i * 0.25) % 1);
          fillCircle(ctx, synGaba.x + (i - 1) * 8, cy, 4, COLORS.ElectricCyan);
          fillCircle(ctx, extGaba.x + (i - 1) * 8, cy, 4, COLORS.BioEmerald);
        }
        drawSceneLabel(ctx, 'Influxo Cl⁻ Fásico + Tônico (ΔVm -12mV)', { x: w * 0.34, y: h * 0.78 }, COLORS.BioEmerald, w, h);
      }
      break;
    }

    case 'clonazepam':
    case 'diazepam': {
      const gaba = { x: w * 0.55, y: postY };
      drawPentamerRing(ctx, gaba, 23, COLORS.ElectricCyan, COLORS.AmberEnzyme, outcome);
      drawSceneLabel(ctx, 'GABA-A (Bolso α/γ2 BZD)', { x: gaba.x - 48, y: gaba.y - 40 }, COLORS.ElectricCyan, w, h);
      const drugTag = profile.drugId === 'clonazepam' ? 'CLZ' : 'DZP→Nordiaz.';
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.24, y: h * 0.46 }, { x: gaba.x - 14, y: gaba.y - 14 }, s1), drugTag, COLORS.AmberEnzyme, w, h, 6);
      if (s2 > 0.1) {
        for (let i = 0; i <= 3; i++) {
          fillCircle(ctx, gaba.x + (i - 1.5) * 7, postY + 14 + 22 * ((s2 + i * 0.2) % 1), 4.2, COLORS.ElectricCyan);
        }
        const note = profile.drugId === 'clonazepam' ? '↑ Frequência Cl⁻ (Anti-Crise)' : 'Status Epiléptico (t½ ~100h)';
        drawSceneLabel(ctx, note, { x: gaba.x - 52, y: h * 0.78 }, COLORS.BioEmerald, w, h);
      }
      break;
    }

    case 'flumazenil': {
      const gaba = { x: w * 0.54, y: postY };
      drawPentamerRing(ctx, gaba, 22, COLORS.ElectricCyan, COLORS.BioEmerald, 1 - outcome * 0.65);
      drawSceneLabel(ctx, 'GABA-A (Sítio BZD)', { x: gaba.x - 42, y: gaba.y - 40 }, COLORS.ElectricCyan, w, h);
      const ejectedBzd = lerpOffset({ x: gaba.x + 12, y: gaba.y - 14 }, { x: gaba.x + 76, y: h * 0.42 }, s2);
      drawLigandOrb(ctx, ejectedBzd, 'BZD Expulso', COLORS.AmberEnzyme, w, h, 6);
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.24, y: h * 0.46 }, { x: gaba.x - 12, y: gaba.y - 12 }, s1), 'FLUMAZENIL', COLORS.BioEmerald, w, h, 6.2);
      drawSceneLabel(ctx, 'Cl⁻ Normalizado • Despertar', { x: w * 0.38, y: h * 0.78 }, COLORS.BioEmerald, w, h);
      break;
    }

    case 'baclofeno': {
      const gabaBPre = { x: w * 0.45, y: h * 0.45 };
      const girkPost = { x: w * 0.62, y: postY };
      drawReceptorCup(ctx, gabaBPre, 'GABA-B Pré (Gi)', COLORS.NeuralIndigo, COLORS.BioEmerald, s2, w, h, '↓ Ca²⁺ / ↓ Glu');
      drawIonChannel(ctx, girkPost, 'GIRK K⁺ Pós', COLORS.BioEmerald, outcome, w, h);
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.22, y: h * 0.46 }, { x: gabaBPre.x, y: gabaBPre.y - 10 }, s1), 'BAC', COLORS.BioEmerald, w, h, 6);
      if (s2 > 0.2) {
        drawLigandOrb(ctx, lerpOffset(girkPost, { x: girkPost.x, y: girkPost.y - 28 }, s2), 'K⁺ Out', COLORS.BioEmerald, w, h, 5);
      }
      break;
    }

    case 'gabapentina': {
      const lat1 = { x: w * 0.3, y: h * 0.34 };
      const cavAlpha2 = { x: w * 0.48, y: h * 0.45 };
      const gluPost = { x: w * 0.62, y: postY };
      drawTransporterGate(ctx, lat1, 'LAT1', COLORS.ElectricCyan, w, h);
      drawIonChannel(ctx, cavAlpha2, 'Cav α2δ', COLORS.AmberEnzyme, 1 - s2, w, h, s2 > 0.35);
      drawReceptorCup(ctx, gluPost, 'AMPA/NMDA (Sem Glu)', '#94A3B8', '#94A3B8', 0, w, h);
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.16, y: h * 0.34 }, cavAlpha2, s1), 'GBP', COLORS.ElectricCyan, w, h, 6);
      drawSceneLabel(ctx, 'Vesículas Glutamato Retidas', { x: w * 0.3, y: h * 0.22 }, COLORS.AmberEnzyme, w, h);
      break;
    }

    case 'donepezila':
    case 'rivastigmina':
    case 'galantamina': {
      const ache = { x: w * 0.5, y: h * 0.47 };
      const m1 = { x: w * 0.44, y: postY };
      const nachr = { x: w * 0.68, y: postY };
      const enzName = profile.drugId === 'rivastigmina' ? 'AChE + BuChE' : 'AChE Sináptica';
      drawEnzymePocket(ctx, ache, enzName, COLORS.AmberEnzyme, w, h, true, progress);
      drawReceptorCup(ctx, m1, 'Musc. M1', COLORS.ElectricCyan, COLORS.BioEmerald, outcome, w, h, '↑ Sinal');
      drawIonChannel(ctx, nachr, profile.drugId === 'galantamina' ? 'α7-nAChR+' : 'nAChR', COLORS.BioEmerald, outcome, w, h);
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.24, y: h * 0.47 }, ache, s1), profile.drugId.slice(0, 4).toUpperCase(), COLORS.AmberEnzyme, w, h, 6);
      if (s2 > 0.15) {
        drawLigandOrb(ctx, lerpOffset(preCenter, { x: m1.x, y: m1.y - 11 }, s2), 'ACh', COLORS.BioEmerald, w, h, 5.5);
        drawLigandOrb(ctx, lerpOffset(preCenter, { x: nachr.x, y: nachr.y - 11 }, s2), 'ACh', COLORS.BioEmerald, w, h, 5.5);
      }
      break;
    }

    case 'pralidoxima': {
      const ache = { x: w * 0.48, y: h * 0.48 };
      const m1 = { x: w * 0.66, y: postY };
      const rescued = s2 > 0.45;
      drawEnzymePocket(
        ctx,
        ache,
        rescued ? 'AChE-Ser-OH VIVA!' : 'AChE-PO(OR)₂',
        rescued ? COLORS.BioEmerald : COLORS.CrimsonAlert,
        w,
        h,
        !rescued,
        progress
      );
      drawReceptorCup(ctx, m1, 'M1 / nAChR', COLORS.ElectricCyan, COLORS.BioEmerald, outcome, w, h, 'ACh Normal');
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.22, y: h * 0.48 }, ache, s1), '2-PAM =NOH', COLORS.ElectricCyan, w, h, 6);
      const po = lerpOffset(ache, { x: w * 0.72, y: h * 0.34 }, s2);
      drawLigandOrb(ctx, po, 'PO(OR)₂-Oxima', COLORS.AmberEnzyme, w, h, 5.8);
      break;
    }

    case 'memantina':
    case 'amantadina': {
      const nmda = { x: w * 0.56, y: postY };
      drawIonChannel(ctx, nmda, 'NMDA (GluN1/2B)', COLORS.OncologyViolet, 1 - 0.65 * s2, w, h, s2 > 0.3);
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.24, y: h * 0.46 }, nmda, s1), profile.drugId === 'memantina' ? 'MEM (Plug)' : 'AMANT.', COLORS.ElectricCyan, w, h, 6);
      if (profile.drugId === 'amantadina' && s2 > 0.2) {
        drawReceptorCup(ctx, { x: w * 0.74, y: postY }, 'D2 (DA↑)', COLORS.BioEmerald, COLORS.BioEmerald, outcome, w, h);
      }
      drawSceneLabel(ctx, 'Ca²⁺ Excitotóxico Contido • LTP Preservado', { x: w * 0.3, y: h * 0.78 }, COLORS.OncologyViolet, w, h);
      break;
    }

    case 'sertralina': {
      const sert = { x: w * 0.33, y: h * 0.43 };
      const ht1a = { x: w * 0.48, y: postY };
      const ht2a = { x: w * 0.68, y: postY };
      drawTransporterGate(ctx, sert, 'SERT', COLORS.ElectricCyan, w, h, s1 > 0.4);
      drawReceptorCup(ctx, ht1a, '5-HT1A', COLORS.BioEmerald, COLORS.BioEmerald, outcome, w, h, '↑ Humor');
      drawReceptorCup(ctx, ht2a, '5-HT2A', COLORS.NeuralIndigo, COLORS.BioEmerald, outcome, w, h);
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.16, y: h * 0.43 }, sert, s1), 'SER', COLORS.AmberEnzyme, w, h, 6);
      if (s2 > 0.15) {
        drawLigandOrb(ctx, lerpOffset(preCenter, { x: ht1a.x, y: ht1a.y - 11 }, s2), '5-HT', COLORS.BioEmerald, w, h, 5.5);
        drawLigandOrb(ctx, lerpOffset(preCenter, { x: ht2a.x, y: ht2a.y - 11 }, s2), '5-HT', COLORS.BioEmerald, w, h, 5.5);
      }
      break;
    }

    case 'tramadol': {
      const sert = { x: w * 0.32, y: h * 0.43 };
      const net = { x: w * 0.48, y: h * 0.45 };
      const mor = { x: w * 0.62, y: postY };
      drawTransporterGate(ctx, sert, 'SERT', COLORS.ElectricCyan, w, h, s2 > 0.25);
      drawTransporterGate(ctx, net, 'NET', COLORS.AmberEnzyme, w, h, s2 > 0.25);
      drawReceptorCup(ctx, mor, 'MOR (M1 2D6)', COLORS.OncologyViolet, COLORS.BioEmerald, outcome, w, h, '↓ Dor');
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.18, y: h * 0.48 }, { x: mor.x, y: mor.y - 10 }, progress), 'M1 + Tramadol', COLORS.OncologyViolet, w, h, 6);
      break;
    }

    case 'morfina': {
      const morPre = { x: w * 0.42, y: h * 0.46 };
      const morPost = { x: w * 0.54, y: postY };
      const girk = { x: w * 0.72, y: postY };
      drawReceptorCup(ctx, morPre, 'MOR Pré (↓Ca²⁺)', COLORS.OncologyViolet, COLORS.BioEmerald, s2, w, h, '↓ Subst. P');
      drawReceptorCup(ctx, morPost, 'MOR Pós (Gi)', COLORS.OncologyViolet, COLORS.BioEmerald, outcome, w, h);
      drawIonChannel(ctx, girk, 'GIRK K⁺ Out', COLORS.BioEmerald, outcome, w, h);
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.22, y: h * 0.5 }, { x: morPost.x, y: morPost.y - 10 }, s1), 'MORFINA', COLORS.OncologyViolet, w, h, 6.2);
      if (s2 > 0.2) drawLigandOrb(ctx, lerpOffset(girk, { x: girk.x, y: girk.y - 26 }, s2), 'K⁺', COLORS.BioEmerald, w, h, 5);
      break;
    }

    case 'naloxona': {
      const mor = { x: w * 0.54, y: postY };
      drawReceptorCup(ctx, mor, 'Receptor μ-MOR', COLORS.CrimsonAlert, COLORS.BioEmerald, outcome, w, h, 'Ventilação ↑');
      const kickedOpioid = lerpOffset({ x: mor.x + 10, y: mor.y - 12 }, { x: w * 0.78, y: h * 0.36 }, s2);
      drawLigandOrb(ctx, kickedOpioid, 'Opioide Expulso', COLORS.OncologyViolet, w, h, 5.8);
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.22, y: h * 0.52 }, { x: mor.x, y: mor.y - 10 }, s1), 'NALOXONA', COLORS.CrimsonAlert, w, h, 6.5);
      break;
    }

    case 'carbamazepina':
    case 'fenitoina': {
      const nav = { x: w * 0.56, y: postY };
      drawIonChannel(ctx, nav, profile.drugId === 'carbamazepina' ? 'Nav1.1/1.2 (Inat.)' : 'Nav (Ordem 0)', COLORS.AmberEnzyme, 1 - s2, w, h, s2 > 0.3);
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.24, y: h * 0.5 }, nav, s1), profile.drugId === 'carbamazepina' ? 'CBZ' : 'FEN', COLORS.AmberEnzyme, w, h, 6);
      drawSceneLabel(ctx, 'Influxo Na⁺ & Trem de Picos Silenciados', { x: w * 0.3, y: h * 0.78 }, COLORS.CrimsonAlert, w, h);
      break;
    }

    case 'interferona_beta': {
      const ifnar = { x: w * 0.45, y: postY };
      drawReceptorCup(ctx, ifnar, 'IFNAR1/2 (JAK-STAT)', COLORS.ElectricCyan, COLORS.BioEmerald, outcome, w, h, '↓ MMP-9 / VLA-4');
      drawLine(ctx, w * 0.26, h * 0.5, w * 0.84, h * 0.5, COLORS.BioEmerald, 5, 'round');
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.22, y: h * 0.44 }, { x: ifnar.x, y: ifnar.y - 10 }, s1), 'IFN-β', COLORS.ElectricCyan, w, h, 6.2);
      drawSceneLabel(ctx, 'Barreira Hematoencefálica Selada', { x: w * 0.34, y: h * 0.42 }, COLORS.BioEmerald, w, h);
      break;
    }

    case 'acetato_glatiramer': {
      const mhc = { x: w * 0.42, y: h * 0.44 };
      const treg = { x: w * 0.65, y: postY };
      drawReceptorCup(ctx, mhc, 'MHC-II (APC)', COLORS.NeuralIndigo, COLORS.BioEmerald, s2, w, h, 'Th1 → Th2/Treg');
      fillCircle(ctx, treg.x, treg.y, 18, withAlpha(COLORS.BioEmerald, 0.28 + 0.4 * outcome));
      strokeCircle(ctx, treg.x, treg.y, 18, COLORS.BioEmerald, 2);
      drawSceneLabel(ctx, 'Treg + BDNF (Mielina Protegida)', { x: treg.x - 56, y: treg.y + 24 }, COLORS.BioEmerald, w, h);
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.2, y: h * 0.44 }, { x: mhc.x, y: mhc.y - 10 }, s1), 'Copaxone', COLORS.BioEmerald, w, h, 6);
      break;
    }

    default: {
      const r = { x: w * 0.54, y: postY };
      drawReceptorCup(ctx, r, profile.targetLabel.slice(0, 18), profile.accentColor, COLORS.BioEmerald, outcome, w, h, profile.reactantLabel.slice(0, 18));
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.24, y: h * 0.48 }, { x: r.x, y: r.y - 10 }, s1), profile.drugId.slice(0, 6).toUpperCase(), profile.accentColor, w, h, 6);
      break;
    }
  }
}

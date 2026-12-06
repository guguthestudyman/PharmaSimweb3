import type { MechanismVisualProfile } from '../../../data/mechanisms/mechanismVisualProfile';
import {
  COLORS,
  drawEnzymePocket,
  drawIonChannel,
  drawLigandOrb,
  drawSceneLabel,
  drawTransporterGate,
  fillCircle,
  lerpOffset,
} from '../canvasPrimitives';

export function drawMicrobeMechanismOverlay(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  const s1 = Math.min(1, Math.max(0, progress / 0.34));
  const s2 = Math.min(1, Math.max(0, (progress - 0.3) / 0.42));
  const cx = w * 0.56;
  const cy = h * 0.52;

  switch (profile.drugId) {
    case 'pretomanid':
    case 'delamanid': {
      const ddn = { x: cx + minD * 0.14, y: cy - minD * 0.04 };
      const cytC = { x: cx - minD * 0.12, y: cy + minD * 0.12 };
      const orbName = profile.drugId === 'delamanid' ? 'DLM' : 'PA-824';
      const targetName = profile.drugId === 'delamanid' ? 'Metoximicolato' : 'Citocromo c';
      drawEnzymePocket(ctx, ddn, 'Ddn (F420H₂)', COLORS.AmberEnzyme, w, h);
      drawEnzymePocket(ctx, cytC, targetName, COLORS.CrimsonAlert, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.32, y: cy - minD * 0.12 }, ddn, s1), orbName, COLORS.BioEmerald, w, h, 5.8);
      if (s2 > 0.15) {
        for (let i = 0; i <= 4; i++) {
          const a = ((i * 72 + progress * 120) * Math.PI) / 180;
          fillCircle(ctx, ddn.x + 28 * s2 * Math.cos(a), ddn.y + 24 * s2 * Math.sin(a), 4.5, COLORS.CrimsonAlert);
        }
        drawLigandOrb(ctx, lerpOffset(ddn, cytC, s2), 'NO• Letal', COLORS.CrimsonAlert, w, h, 5.5);
      }
      break;
    }

    case 'bedaquilina': {
      const atpRotor = { x: w * 0.24 + w * 0.64 * 0.72, y: h * 0.29 + h * 0.44 - 22 };
      drawEnzymePocket(ctx, atpRotor, 'F₀F₁ ATP Sint. (c)', COLORS.ElectricCyan, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.3, y: cy }, atpRotor, s1), 'BDQ', COLORS.BioEmerald, w, h, 6);
      if (s2 > 0.2) {
        drawSceneLabel(ctx, 'H⁺ Bloqueado • ATP ↓ 99%', { x: atpRotor.x - 54, y: atpRotor.y - 30 }, COLORS.CrimsonAlert, w, h);
      }
      break;
    }

    case 'linezolida': {
      const sub50 = { x: cx + minD * 0.12, y: cy - 6 };
      drawEnzymePocket(ctx, sub50, '50S Sítio P (23S)', COLORS.AmberEnzyme, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.28, y: cy }, sub50, s1), 'LZD', COLORS.AmberEnzyme, w, h, 6);
      if (s2 > 0.2) {
        drawSceneLabel(ctx, 'Sem Complexo 70S-fMet', { x: sub50.x - 48, y: sub50.y + 24 }, COLORS.CrimsonAlert, w, h);
      }
      break;
    }

    case 'isoniazida':
    case 'etionamida':
    case 'tioacetazona': {
      const actPos = { x: cx - minD * 0.14, y: cy - minD * 0.04 };
      const targetPos = { x: cx + minD * 0.16, y: cy - minD * 0.1 };
      const actLabel = profile.drugId === 'isoniazida' ? 'KatG' : 'EthA';
      const enzLabel = profile.drugId === 'tioacetazona' ? 'MmaA2' : 'InhA-NAD';
      drawEnzymePocket(ctx, actPos, actLabel, COLORS.AmberEnzyme, w, h);
      drawEnzymePocket(ctx, targetPos, enzLabel, COLORS.BioEmerald, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.32, y: cy }, actPos, s1), profile.drugId.slice(0, 3).toUpperCase(), COLORS.ElectricCyan, w, h, 5.6);
      if (s2 > 0.15) drawLigandOrb(ctx, lerpOffset(actPos, targetPos, s2), 'Aduto', COLORS.AmberEnzyme, w, h, 5.6);
      break;
    }

    case 'pirazinamida':
    case 'morfazinamida': {
      const pnca = { x: cx + minD * 0.14, y: cy };
      drawEnzymePocket(ctx, pnca, 'PncA → POA⁻', COLORS.CrimsonAlert, w, h);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.28, y: cy }, pnca, s1), profile.drugId.slice(0, 3).toUpperCase(), COLORS.AmberEnzyme, w, h, 5.6);
      if (s2 > 0.2) {
        drawSceneLabel(ctx, 'H⁺ Acidose • RpsA Travada', { x: cx - 46, y: cy + 26 }, COLORS.CrimsonAlert, w, h);
      }
      break;
    }

    case 'etambutol': {
      const emb = { x: cx, y: cy - minD * 0.2 };
      drawEnzymePocket(ctx, emb, 'EmbA/B/C Arab.', COLORS.ElectricCyan, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.28, y: cy - minD * 0.2 }, emb, s1), 'EMB', COLORS.BioEmerald, w, h, 5.8);
      break;
    }

    case 'rifampicina':
    case 'rifabutina':
    case 'rifapentina': {
      const rnap = { x: cx - minD * 0.08, y: cy };
      const tag =
        profile.drugId === 'rifabutina'
          ? 'rpoB (Baixo CYP)'
          : profile.drugId === 'rifapentina'
            ? 'rpoB (Longa t½)'
            : 'rpoB RNAP';
      drawEnzymePocket(ctx, rnap, tag, COLORS.AmberEnzyme, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.3, y: cy }, rnap, s1), profile.drugId.slice(0, 4).toUpperCase(), COLORS.AmberEnzyme, w, h, 5.8);
      drawSceneLabel(ctx, 'mRNA Bloqueado (2-3 nt)', { x: rnap.x - 36, y: rnap.y + 22 }, COLORS.CrimsonAlert, w, h);
      break;
    }

    case 'amoxicilina':
    case 'ceftriaxona':
    case 'meropenem': {
      const porin = { x: cx - minD * 0.16, y: cy - minD * 0.22 };
      const pbp = { x: cx - minD * 0.24, y: cy };
      const pbpTag =
        profile.drugId === 'ceftriaxona'
          ? 'PBP1a/2/3 (SNC)'
          : profile.drugId === 'meropenem'
            ? 'PBP2/3 Anti-ESBL'
            : 'PBP-Ser-OH';
      if (profile.drugId === 'meropenem') drawTransporterGate(ctx, porin, 'OmpF', COLORS.ElectricCyan, w, h);
      drawEnzymePocket(ctx, pbp, pbpTag, COLORS.BioEmerald, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.4, y: cy - 16 }, pbp, s1), profile.drugId.slice(0, 4).toUpperCase(), COLORS.ElectricCyan, w, h, 5.8);
      break;
    }

    case 'ofloxacino':
    case 'levofloxacino':
    case 'moxifloxacino':
    case 'gatifloxacino':
    case 'ciprofloxacino': {
      const gyrA = { x: cx - minD * 0.08, y: cy - 6 };
      const topo = { x: cx + minD * 0.16, y: cy + 8 };
      drawEnzymePocket(ctx, gyrA, 'GyrA-DNA', COLORS.OncologyViolet, w, h, true, progress);
      if (profile.drugId !== 'ofloxacino') {
        drawEnzymePocket(ctx, topo, 'Topo IV', COLORS.CrimsonAlert, w, h, true, progress);
      }
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.3, y: cy }, gyrA, s1), profile.drugId.slice(0, 4).toUpperCase(), COLORS.ElectricCyan, w, h, 5.8);
      break;
    }

    case 'estreptomicina':
    case 'kanamicina':
    case 'doxiciclina':
    case 'azitromicina':
    case 'capreomicina':
    case 'viomicina': {
      const is30S = profile.drugId === 'estreptomicina' || profile.drugId === 'kanamicina' || profile.drugId === 'doxiciclina';
      const subPos = { x: cx + minD * 0.16, y: cy };
      const subTag =
        profile.drugId === 'estreptomicina'
          ? '30S S12 (Erro)'
          : profile.drugId === 'kanamicina'
            ? '30S 16S rRNA'
            : profile.drugId === 'doxiciclina'
              ? '30S Sítio A (tRNA)'
              : profile.drugId === 'azitromicina'
                ? '50S Túnel A2058'
                : profile.drugId === 'capreomicina'
                  ? 'Ponte 70S (TlyA)'
                  : '70S Transloc. EF-G';
      drawEnzymePocket(ctx, subPos, subTag, is30S ? COLORS.BioEmerald : COLORS.OncologyViolet, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.24, y: cy }, subPos, s1), profile.drugId.slice(0, 4).toUpperCase(), COLORS.AmberEnzyme, w, h, 5.8);
      break;
    }

    case 'cicloserina':
    case 'terizidona': {
      const alr = { x: cx + minD * 0.14, y: cy - 8 };
      drawEnzymePocket(ctx, alr, profile.drugId === 'terizidona' ? 'Ddl (Dual Cyc)' : 'Alr & Ddl', COLORS.AmberEnzyme, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.24, y: cy }, alr, s1), 'D-Ala Mimic', COLORS.AmberEnzyme, w, h, 5.5);
      break;
    }

    case 'pas': {
      const dhfr = { x: cx + minD * 0.14, y: cy };
      drawEnzymePocket(ctx, dhfr, 'DHPS / DHFR', COLORS.OncologyViolet, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.24, y: cy }, dhfr, s1), 'PAS (PABA)', COLORS.AmberEnzyme, w, h, 5.5);
      break;
    }

    case 'clofazimina': {
      const ndh = { x: cx + minD * 0.18, y: cy };
      drawEnzymePocket(ctx, ndh, 'NDH-2 Redox', COLORS.CrimsonAlert, w, h);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.22, y: cy }, ndh, s1), 'CLF → ROS', COLORS.CrimsonAlert, w, h, 6);
      break;
    }

    case 'fluconazol':
    case 'cetoconazol': {
      const cyp51 = { x: cx + minD * 0.08, y: cy };
      const tag = profile.drugId === 'cetoconazol' ? 'Fe-CYP51 (Hifa)' : 'Fe²⁺ CYP51';
      drawEnzymePocket(ctx, cyp51, tag, COLORS.AmberEnzyme, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.28, y: cy }, cyp51, s1), profile.drugId.slice(0, 4).toUpperCase(), COLORS.ElectricCyan, w, h, 6);
      break;
    }

    case 'anfotericina_b': {
      const porePos = { x: cx - minD * 0.22, y: cy };
      drawIonChannel(ctx, porePos, 'Poro Ergosterol', COLORS.CrimsonAlert, outcome, w, h);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.42, y: cy }, porePos, s1), 'AmB 8x', COLORS.CrimsonAlert, w, h, 5.8);
      if (s2 > 0.15) {
        drawLigandOrb(ctx, lerpOffset(porePos, { x: porePos.x - 36, y: porePos.y - 16 }, s2), 'K⁺ Out', COLORS.AmberEnzyme, w, h, 5);
      }
      break;
    }

    case 'caspofungina': {
      const fks1 = { x: cx, y: cy - minD * 0.22 };
      drawEnzymePocket(ctx, fks1, 'Fks1 β-Glucana', COLORS.BioEmerald, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.28, y: fks1.y }, fks1, s1), 'CASPO.', COLORS.BioEmerald, w, h, 5.8);
      break;
    }

    case 'aciclovir':
    case 'valaciclovir': {
      const tk = { x: cx - 24, y: cy - 16 };
      const pol = { x: cx + 22, y: cy };
      drawEnzymePocket(ctx, tk, profile.drugId === 'valaciclovir' ? 'PEPT1 → TK' : 'TK Viral', COLORS.ElectricCyan, w, h);
      drawEnzymePocket(ctx, pol, 'DNA Pol (ACV-TP)', COLORS.CrimsonAlert, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset(tk, pol, Math.max(s2, s1 * 0.4)), 'ACV-TP', COLORS.ElectricCyan, w, h, 5.8);
      break;
    }

    case 'oseltamivir': {
      const na = { x: cx, y: cy + minD * 0.24 };
      drawEnzymePocket(ctx, na, 'Neuraminidase', COLORS.AmberEnzyme, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: cx - 46, y: na.y }, na, s1), 'Oseltam.', COLORS.BioEmerald, w, h, 5.8);
      drawSceneLabel(ctx, 'Retido no Ác. Siálico', { x: cx - 42, y: na.y + 18 }, COLORS.AmberEnzyme, w, h);
      break;
    }

    case 'dolutegravir': {
      const mg = { x: cx, y: cy };
      drawEnzymePocket(ctx, mg, 'Integrase (2x Mg²⁺)', COLORS.OncologyViolet, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: cx - 48, y: cy }, mg, s1), 'DTG (Quela Mg)', COLORS.BioEmerald, w, h, 6);
      break;
    }

    case 'primaquina': {
      const mito = { x: cx + 32, y: cy + 14 };
      drawEnzymePocket(ctx, mito, '5-OH → H₂O₂', COLORS.CrimsonAlert, w, h);
      drawLigandOrb(ctx, lerpOffset({ x: cx - 44, y: cy }, mito, s1), 'PQ (CYP2D6)', COLORS.AmberEnzyme, w, h, 6);
      break;
    }

    case 'albendazol': {
      const tub = { x: w * 0.42, y: h * 0.44 };
      drawEnzymePocket(ctx, tub, 'β-Tubulina (ATP ↓)', COLORS.AmberEnzyme, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.22, y: h * 0.44 }, tub, s1), 'ABZ-SO', COLORS.BioEmerald, w, h, 5.8);
      break;
    }

    case 'subsalicilato_bismuto': {
      const urease = { x: cx, y: cy - 8 };
      drawEnzymePocket(ctx, urease, 'Urease H. pylori (Bi³⁺)', COLORS.AmberEnzyme, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.3, y: cy - 12 }, urease, s1), 'Bi³⁺', COLORS.AmberEnzyme, w, h, 6);
      break;
    }

    case 'vancomicina': {
      const dala = { x: cx - minD * 0.16, y: cy - 6 };
      drawEnzymePocket(ctx, dala, 'D-Ala-D-Ala (5H)', COLORS.OncologyViolet, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.36, y: cy }, dala, s1), 'VANCO', COLORS.OncologyViolet, w, h, 6);
      break;
    }

    case 'fidaxomicina': {
      const rnap = { x: cx, y: cy };
      drawEnzymePocket(ctx, rnap, 'RNAP C. difficile', COLORS.BioEmerald, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.32, y: cy }, rnap, s1), 'FIDAXO', COLORS.BioEmerald, w, h, 6);
      break;
    }

    case 'penicilina_g': {
      const pbp = { x: cx, y: cy };
      drawEnzymePocket(ctx, pbp, 'PBP Treponema', COLORS.ElectricCyan, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.3, y: cy }, pbp, s1), 'PEN-G', COLORS.ElectricCyan, w, h, 5.8);
      break;
    }

    case 'piperacilina_tazobactam': {
      const bLac = { x: cx - minD * 0.14, y: cy - 10 };
      const pbp3 = { x: cx + minD * 0.16, y: cy + 4 };
      drawEnzymePocket(ctx, bLac, 'Tazo ─┤ β-Lactamase', COLORS.AmberEnzyme, w, h, true, progress);
      drawEnzymePocket(ctx, pbp3, 'PBP3 P. aerug.', COLORS.CrimsonAlert, w, h, true, s2);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.34, y: cy - 12 }, pbp3, progress), 'PIP+TAZ', COLORS.CrimsonAlert, w, h, 5.8);
      break;
    }

    case 'metronidazol':
    case 'nitazoxanida': {
      const pfor = { x: cx, y: cy + minD * 0.05 };
      const tag = profile.drugId === 'metronidazol' ? 'PFOR → R-NO₂•⁻' : 'PFOR (TPP)';
      drawEnzymePocket(ctx, pfor, tag, COLORS.CrimsonAlert, w, h, profile.drugId === 'nitazoxanida', progress);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.28, y: cy }, pfor, s1), profile.drugId.slice(0, 5).toUpperCase(), COLORS.AmberEnzyme, w, h, 6);
      if (s2 > 0.25) drawSceneLabel(ctx, 'Colapso Trofozoíto Giardia', { x: cx - 46, y: cy + minD * 0.24 }, COLORS.BioEmerald, w, h);
      break;
    }

    case 'cloroquina':
    case 'artemeter': {
      const vac = { x: cx + 12, y: cy };
      const tag = profile.drugId === 'cloroquina' ? 'Hemozoína Bloq.' : 'Fe²⁺-Heme + PfATP6';
      drawEnzymePocket(ctx, vac, tag, COLORS.CrimsonAlert, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.3, y: cy }, vac, s1), profile.drugId.slice(0, 5).toUpperCase(), COLORS.ElectricCyan, w, h, 6);
      break;
    }

    case 'benznidazol':
    case 'pirimetamina': {
      const enz = { x: cx - 10, y: cy };
      const tag = profile.drugId === 'benznidazol' ? 'NTR-I (kDNA)' : 'DHFR (2000x)';
      drawEnzymePocket(ctx, enz, tag, COLORS.OncologyViolet, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.3, y: cy }, enz, s1), profile.drugId.slice(0, 5).toUpperCase(), COLORS.AmberEnzyme, w, h, 6);
      break;
    }

    case 'terbinafina': {
      const sq = { x: cx, y: cy };
      drawEnzymePocket(ctx, sq, 'Esqualeno Epox.', COLORS.AmberEnzyme, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.3, y: cy }, sq, s1), 'TERBIN.', COLORS.AmberEnzyme, w, h, 6);
      break;
    }

    case 'nirmatrelvir':
    case 'sofosbuvir': {
      const enz = { x: cx, y: cy };
      const tag = profile.drugId === 'nirmatrelvir' ? 'Mpro Cys145' : 'NS5B RdRp (HCV)';
      drawEnzymePocket(ctx, enz, tag, COLORS.ElectricCyan, w, h, true, progress);
      drawLigandOrb(ctx, lerpOffset({ x: cx - 46, y: cy }, enz, s1), profile.drugId.slice(0, 5).toUpperCase(), COLORS.BioEmerald, w, h, 6);
      break;
    }

    case 'ivermectina': {
      const glucl = { x: w * 0.24, y: h * 0.54 };
      drawIonChannel(ctx, glucl, 'GluCl (Cl⁻ In)', COLORS.ElectricCyan, progress, w, h);
      drawLigandOrb(ctx, lerpOffset({ x: w * 0.14, y: h * 0.36 }, glucl, s1), 'IVERMEC.', COLORS.ElectricCyan, w, h, 5.8);
      break;
    }

    case 'praziquantel': {
      const ca = { x: cx, y: cy - minD * 0.14 };
      drawIonChannel(ctx, ca, 'Ca²⁺ Tegumento', COLORS.CrimsonAlert, progress, w, h);
      drawLigandOrb(ctx, lerpOffset({ x: cx - minD * 0.28, y: ca.y - 14 }, ca, s1), 'PRAZIQ.', COLORS.CrimsonAlert, w, h, 5.8);
      break;
    }

    default:
      drawEnzymePocket(ctx, { x: cx, y: cy }, profile.targetLabel.slice(0, 18), profile.accentColor, w, h, true, progress);
  }
}

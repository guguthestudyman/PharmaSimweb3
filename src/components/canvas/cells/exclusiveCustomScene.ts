import type { CustomMolecularSimulation } from '../../../types/pharma';
import {
  COLORS,
  clamp,
  drawAntibodyShape,
  drawEnzymePocket,
  drawLigandOrb,
  drawLine,
  drawOutcomeBanner,
  drawReceptorCup,
  drawSceneLabel,
  fillCircle,
  fillRoundRect,
  lerpOffset,
  strokeCircle,
  strokeRoundRect,
  withAlpha,
} from '../canvasPrimitives';

function drawCustomMolecule(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  shape: CustomMolecularSimulation['moleculeShape'],
  color: string,
  label: string,
  w: number,
  h: number
) {
  if (shape === 'ANTIBODY_Y') {
    drawAntibodyShape(ctx, { x, y }, color, 16);
    drawSceneLabel(ctx, label.slice(0, 12), { x: x - 20, y: y - 28 }, color, w, h);
    return;
  }

  if (shape === 'PEPTIDE_CHAIN') {
    for (let i = -2; i <= 2; i++) {
      const px = x + i * 7;
      const py = y + Math.sin(i * 1.4) * 5;
      fillCircle(ctx, px, py, 4.5, i % 2 === 0 ? color : '#FFFFFF');
      strokeCircle(ctx, px, py, 4.5, color, 1.5);
    }
    drawSceneLabel(ctx, label.slice(0, 12), { x: x - 20, y: y - 20 }, color, w, h);
    return;
  }

  if (shape === 'ION_COMPLEX' || shape === 'PRODRUG_RING') {
    strokeCircle(ctx, x, y, 10, color, 2.2, shape === 'PRODRUG_RING' ? [4, 3] : undefined);
    fillCircle(ctx, x, y, 5.5, withAlpha(color, 0.55));
    fillCircle(ctx, x + 7, y - 6, 3.2, '#FFFFFF');
    drawSceneLabel(ctx, label.slice(0, 12), { x: x - 20, y: y - 22 }, color, w, h);
    return;
  }

  drawLigandOrb(ctx, { x, y }, label.slice(0, 12), color, w, h, 7);
}

/**
 * Renders a genuinely unique molecular cascade overlay tailored specifically
 * to the drug's own molecularTarget, cofactor, cellularFlow, interactionMode,
 * moleculeShape, and pathway stages (no copying of other class drugs).
 */
export function drawExclusiveCustomSimulationOverlay(
  ctx: CanvasRenderingContext2D,
  sim: CustomMolecularSimulation,
  drugName: string,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  const s1 = clamp(progress / 0.36, 0, 1);
  const s2 = clamp((progress - 0.32) / 0.42, 0, 1);
  const s3 = clamp((progress - 0.66) / 0.34, 0, 1);

  const accent = sim.accentColor || COLORS.ElectricCyan;
  const secondary = sim.secondaryColor || COLORS.BioEmerald;

  // Distinct spatial trajectory anchor points driven by cellularFlow
  let startPt = { x: w * 0.25, y: h * 0.25 };
  let targetPt = { x: w * 0.52, y: h * 0.48 };
  let cofactorPt = { x: w * 0.64, y: h * 0.34 };
  let cascadeEndPt = { x: w * 0.74, y: h * 0.68 };

  switch (sim.cellularFlow) {
    case 'EXTERIOR_TO_MEMBRANE':
      startPt = { x: w * 0.24, y: h * 0.22 };
      targetPt = { x: w * 0.38, y: h * 0.48 };
      cofactorPt = { x: w * 0.56, y: h * 0.42 };
      cascadeEndPt = { x: w * 0.74, y: h * 0.62 };
      break;
    case 'MEMBRANE_TO_CYTOSOL':
      startPt = { x: w * 0.26, y: h * 0.46 };
      targetPt = { x: w * 0.54, y: h * 0.5 };
      cofactorPt = { x: w * 0.66, y: h * 0.32 };
      cascadeEndPt = { x: w * 0.75, y: h * 0.68 };
      break;
    case 'CYTOSOL_TO_NUCLEUS':
      startPt = { x: w * 0.27, y: h * 0.68 };
      targetPt = { x: w * 0.55, y: h * 0.46 };
      cofactorPt = { x: w * 0.45, y: h * 0.28 };
      cascadeEndPt = { x: w * 0.74, y: h * 0.46 };
      break;
    case 'CYTOSOL_TO_MITOCHONDRIA':
      startPt = { x: w * 0.25, y: h * 0.3 };
      targetPt = { x: w * 0.58, y: h * 0.56 };
      cofactorPt = { x: w * 0.72, y: h * 0.38 };
      cascadeEndPt = { x: w * 0.78, y: h * 0.68 };
      break;
    case 'PATHOGEN_ENVELOPE_TO_CORE':
      startPt = { x: w * 0.24, y: h * 0.26 };
      targetPt = { x: w * 0.55, y: h * 0.52 };
      cofactorPt = { x: w * 0.44, y: h * 0.7 };
      cascadeEndPt = { x: w * 0.74, y: h * 0.52 };
      break;
    case 'VESICLE_EXOCYTOSIS':
      startPt = { x: w * 0.36, y: h * 0.62 };
      targetPt = { x: w * 0.56, y: h * 0.48 };
      cofactorPt = { x: w * 0.62, y: h * 0.28 };
      cascadeEndPt = { x: w * 0.78, y: h * 0.42 };
      break;
    case 'SYNAPTIC_CLEFT_MODULATION':
      startPt = { x: w * 0.3, y: h * 0.32 };
      targetPt = { x: w * 0.58, y: h * 0.5 };
      cofactorPt = { x: w * 0.44, y: h * 0.66 };
      cascadeEndPt = { x: w * 0.77, y: h * 0.54 };
      break;
  }

  // Soft translucent stage card plate in bottom-right of canvas showing bespoke pathway
  fillRoundRect(ctx, w * 0.21, h * 0.14, w * 0.75, 22, 7, withAlpha('#07111C', 0.55));
  strokeRoundRect(ctx, w * 0.21, h * 0.14, w * 0.75, 22, 7, withAlpha(accent, 0.55), 1.2);
  drawSceneLabel(
    ctx,
    `Alvo: ${sim.targetLabel.slice(0, 26)} • Cofator: ${sim.cofactorLabel.slice(0, 22)}`,
    { x: w * 0.225, y: h * 0.14 + 4 },
    accent,
    w,
    h
  );

  // Pathway trajectory dashed curve: start -> target -> cofactor -> cascade
  drawLine(ctx, startPt.x, startPt.y, targetPt.x, targetPt.y, withAlpha(accent, 0.45), 2.2, 'round', [6, 5]);
  drawLine(ctx, cofactorPt.x, cofactorPt.y, targetPt.x, targetPt.y, withAlpha(COLORS.AmberEnzyme, 0.5), 2, 'round', [4, 4]);
  drawLine(
    ctx,
    targetPt.x,
    targetPt.y,
    cascadeEndPt.x,
    cascadeEndPt.y,
    s2 > 0.2 ? secondary : withAlpha(secondary, 0.35),
    2.4 + s2 * 1.4,
    'round',
    sim.interactionMode === 'INHIBITION' || sim.interactionMode === 'COVALENT_BLOCK' ? [5, 5] : undefined
  );

  // Render Cofactor / Endogenous Ligand node moving toward target during stage 2
  const activeCofactorPos =
    sim.interactionMode === 'INHIBITION' || sim.interactionMode === 'COVALENT_BLOCK'
      ? lerpOffset(cofactorPt, { x: cofactorPt.x + 14, y: cofactorPt.y - 12 }, s2)
      : lerpOffset(cofactorPt, targetPt, s2 * 0.72);
  fillCircle(ctx, activeCofactorPos.x, activeCofactorPos.y, minD * 0.055, withAlpha(COLORS.AmberEnzyme, 0.28));
  strokeCircle(ctx, activeCofactorPos.x, activeCofactorPos.y, minD * 0.055, COLORS.AmberEnzyme, 2);
  drawSceneLabel(
    ctx,
    sim.cofactorLabel.slice(0, 18),
    { x: activeCofactorPos.x - 28, y: activeCofactorPos.y - 22 },
    COLORS.AmberEnzyme,
    w,
    h
  );

  // Render Target Pocket / Receptor specific to the drug
  if (sim.cellularFlow === 'EXTERIOR_TO_MEMBRANE' || sim.cellularFlow === 'SYNAPTIC_CLEFT_MODULATION') {
    drawReceptorCup(
      ctx,
      targetPt,
      sim.targetLabel.slice(0, 22),
      accent,
      secondary,
      s2,
      w,
      h,
      sim.pathwayLabel.slice(0, 20)
    );
  } else {
    drawEnzymePocket(
      ctx,
      targetPt,
      sim.targetLabel.slice(0, 22),
      accent,
      w,
      h,
      sim.interactionMode === 'COVALENT_BLOCK' || sim.interactionMode === 'INHIBITION',
      s2
    );
  }

  // Mode-specific biophysical visual cue around targetPt
  if (s2 > 0.15) {
    if (sim.interactionMode === 'COVALENT_BLOCK' || sim.interactionMode === 'INHIBITION') {
      strokeCircle(ctx, targetPt.x, targetPt.y, minD * (0.09 + 0.03 * s2), COLORS.CrimsonAlert, 2.5, [4, 4]);
    } else if (sim.interactionMode === 'ACTIVATION' || sim.interactionMode === 'ALLOSTERIC_PAM') {
      const waveR = minD * (0.08 + ((progress * 2.2) % 0.14));
      strokeCircle(ctx, targetPt.x, targetPt.y, waveR, withAlpha(secondary, 0.75 * (1 - s3 * 0.3)), 2.2);
    } else if (sim.interactionMode === 'PORE_LYSIS') {
      for (let k = 0; k < 4; k++) {
        const angle = (k * Math.PI) / 2 + progress * 1.4;
        const px = targetPt.x + Math.cos(angle) * (16 + s2 * 18);
        const py = targetPt.y + Math.sin(angle) * (16 + s2 * 18);
        fillCircle(ctx, px, py, 3.2, COLORS.CrimsonAlert);
      }
    } else if (sim.interactionMode === 'GENE_SILENCING') {
      drawLine(ctx, targetPt.x - 16, targetPt.y - 10, targetPt.x + 16, targetPt.y + 10, COLORS.CrimsonAlert, 2.6, 'round');
    }
  }

  // Cascade / Reactant Downstream Node
  fillCircle(ctx, cascadeEndPt.x, cascadeEndPt.y, minD * (0.048 + 0.02 * s3), withAlpha(secondary, 0.22 + 0.25 * s3));
  strokeCircle(ctx, cascadeEndPt.x, cascadeEndPt.y, minD * (0.048 + 0.02 * s3), secondary, 2);
  drawSceneLabel(
    ctx,
    sim.reactantLabel.slice(0, 20),
    { x: cascadeEndPt.x - 36, y: cascadeEndPt.y + 18 },
    secondary,
    w,
    h
  );

  // Moving Drug Molecule particle
  const drugPos =
    s1 < 1
      ? lerpOffset(startPt, targetPt, s1)
      : {
          x: targetPt.x + Math.sin(progress * Math.PI * 3) * 3,
          y: targetPt.y + Math.cos(progress * Math.PI * 3) * 3,
        };
  drawCustomMolecule(ctx, drugPos.x, drugPos.y, sim.moleculeShape, accent, drugName, w, h);

  // Outcome completion banner
  drawOutcomeBanner(ctx, sim.outcomeBanner, { x: w * 0.56, y: h * 0.8 }, secondary, outcome, w, h);
}

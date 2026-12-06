import React, { useEffect, useRef } from 'react';
import type { TargetCellTypeId } from '../../types/pharma';
import {
  VIRUS_SUBTYPES,
  type BacteriaSubtypeId,
  type FungusSubtypeId,
  type HelminthSubtypeId,
  type MechanismVisualProfile,
  type ProtozoaSubtypeId,
  type VirusSubtypeId,
} from '../../data/mechanisms/mechanismVisualProfile';
import {
  COLORS,
  clamp,
  drawCellLabel,
  drawLine,
  drawOutcomeBanner,
  drawSceneLabel,
  fillCircle,
  fillOval,
  fillRoundRect,
  strokeCircle,
  strokeOval,
  strokeRoundRect,
  withAlpha,
} from './canvasPrimitives';
import { drawExclusiveCustomSimulationOverlay } from './cells/exclusiveCustomScene';
import {
  drawAcinarExocrinaLayout,
  drawAdrenocorticalLayout,
  drawEsplenicaTimocitoLayout,
  drawGonadalLayout,
  drawHipofisariaLayout,
  drawParatireoideLayout,
} from './cells/endocrineExocrineLayouts';
import {
  drawAlfaPancreaticaLayout,
  drawBetaPancreaticaLayout,
  drawCelulaImuneLayout,
  drawEndotelioVascularLayout,
  drawGamaPancreaticaLayout,
  drawPlaquetaLayout,
} from './cells/expandedHumanCellLayouts';
import {
  drawAdipocitoMusculoLayout,
  drawMusculoLisoBronquicoLayout,
  drawOssoOsteoclastoLayout,
  drawParietalGastricaLayout,
  drawTireocitoLayout,
  drawUrotelioProstataLayout,
} from './cells/expandedHumanOrganLayouts';
import {
  drawExclusiveBronchialScene,
  drawExclusiveEnterocyteScene,
  drawExclusiveHepatocyteScene,
  drawExclusiveNephronScene,
} from './cells/metabolicOrganScene';
import { drawMicrobeMechanismOverlay } from './cells/microbeOverlays';
import {
  drawBacteriaBySubtype,
  drawFungoBySubtype,
  drawHelmintoPlatelminto,
  drawProtozoaGiardia,
  drawProtozoaKinetoplastOrApicoplast,
  drawRealisticHelminto,
} from './cells/microorganismDrawings';
import { drawExclusiveNeuronScene } from './cells/neuronScene';
import { drawExclusiveCardioScene, drawExclusiveTumorScene } from './cells/oncologyCardioScene';

interface TargetCellDiagramCanvasProps {
  cellType: TargetCellTypeId;
  drugName: string;
  progress: number;
  mechanismProfile: MechanismVisualProfile;
  molecularFormula?: string;
  biochemSteps?: string[];
  bacteriaSubtype?: BacteriaSubtypeId;
  protozoaSubtype?: ProtozoaSubtypeId;
  fungusSubtype?: FungusSubtypeId;
  virusSubtype?: VirusSubtypeId;
  helminthSubtype?: HelminthSubtypeId;
  onStageSelected?: (stageIndex: number) => void;
  className?: string;
}

function drawVirusLayout(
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
  const r = minD * 0.27;
  fillCircle(ctx, cx, cy, r * 1.15, withAlpha(COLORS.OncologyViolet, 0.16 * (1 - 0.35 * outcome)));
  strokeCircle(ctx, cx, cy, r * 1.15, withAlpha(COLORS.OncologyViolet, 1 - 0.3 * outcome), 3);

  const spikeColor = progress > 0.5 ? COLORS.BioEmerald : COLORS.AmberEnzyme;
  for (let i = 0; i < 12; i++) {
    const a = (i * 30 * Math.PI) / 180;
    const sx = cx + r * 1.15 * Math.cos(a);
    const sy = cy + r * 1.15 * Math.sin(a);
    const ex = cx + r * 1.4 * Math.cos(a);
    const ey = cy + r * 1.4 * Math.sin(a);
    drawLine(ctx, sx, sy, ex, ey, spikeColor, 3);
    fillCircle(ctx, ex, ey, 5.5, spikeColor);
  }

  ctx.save();
  ctx.beginPath();
  for (let i = 0; i <= 5; i++) {
    const a = ((i * 60 - 30) * Math.PI) / 180;
    const px = cx + r * 0.78 * Math.cos(a);
    const py = cy + r * 0.78 * Math.sin(a);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = withAlpha(COLORS.ElectricCyan, 0.22);
  ctx.fill();
  ctx.strokeStyle = COLORS.ElectricCyan;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.45, cy);
  ctx.bezierCurveTo(cx - r * 0.15, cy - 26, cx + r * 0.15, cy + 26, cx + r * 0.45 * (1 - 0.35 * outcome), cy);
  ctx.strokeStyle = withAlpha(COLORS.CrimsonAlert, 1 - 0.4 * outcome);
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  if (outcome > 0.2) ctx.setLineDash([12, 10 * outcome]);
  ctx.stroke();
  ctx.restore();

  drawCellLabel(ctx, profile.targetLabel, { x: cx + r * 0.45, y: cy - r * 1.35 }, spikeColor, w, h);
  drawCellLabel(ctx, profile.reactantLabel, { x: cx - r * 0.85, y: cy + r * 1.25 }, COLORS.ElectricCyan, w, h);
  drawMicrobeMechanismOverlay(ctx, profile, w, h, minD, progress, outcome);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: cx, y: cy }, COLORS.BioEmerald, outcome, w, h);
}

function drawProtozoarioLayout(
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
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - minD * 0.34, cy);
  ctx.bezierCurveTo(cx - minD * 0.2, cy - minD * 0.28, cx + minD * 0.28, cy - minD * 0.25, cx + minD * 0.34, cy);
  ctx.bezierCurveTo(cx + minD * 0.28, cy + minD * 0.25, cx - minD * 0.2, cy + minD * 0.28, cx - minD * 0.34, cy);
  ctx.closePath();
  ctx.fillStyle = withAlpha(COLORS.BioEmerald, 0.16 * (1 - 0.45 * outcome));
  ctx.fill();
  ctx.strokeStyle = withAlpha(COLORS.BioEmerald, 1 - 0.3 * outcome);
  ctx.lineWidth = 3;
  if (outcome > 0.35) ctx.setLineDash([18, 9 * outcome]);
  ctx.stroke();
  ctx.restore();

  fillCircle(ctx, cx - 26, cy - 14, minD * 0.09, withAlpha(COLORS.AmberEnzyme, 0.32));
  fillCircle(ctx, cx + 34, cy + 16, minD * (0.08 + 0.07 * outcome), withAlpha(COLORS.CrimsonAlert, 0.25 + 0.55 * progress));
  drawCellLabel(ctx, profile.targetLabel, { x: cx - minD * 0.32, y: cy - minD * 0.28 }, COLORS.AmberEnzyme, w, h);
  drawCellLabel(ctx, profile.reactantLabel, { x: cx - 10, y: cy + minD * 0.22 }, COLORS.CrimsonAlert, w, h);
  drawMicrobeMechanismOverlay(ctx, profile, w, h, minD, progress, outcome);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: cx, y: cy }, COLORS.BioEmerald, outcome, w, h);
}

function drawNeuronioLayout(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  const preCenter = { x: w * 0.43, y: h * 0.34 };
  fillCircle(ctx, preCenter.x, preCenter.y, minD * 0.21, withAlpha(COLORS.NeuralIndigo, 0.16));
  strokeCircle(ctx, preCenter.x, preCenter.y, minD * 0.21, COLORS.NeuralIndigo, 3);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w * 0.24, h * 0.65);
  ctx.quadraticCurveTo(w * 0.55, h * 0.57, w * 0.86, h * 0.65);
  ctx.lineTo(w * 0.86, h * 0.87);
  ctx.lineTo(w * 0.24, h * 0.87);
  ctx.closePath();
  ctx.fillStyle = withAlpha(COLORS.ElectricCyan, 0.12 + 0.14 * outcome);
  ctx.fill();
  ctx.strokeStyle = outcome > 0.5 ? COLORS.BioEmerald : COLORS.ElectricCyan;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  drawExclusiveNeuronScene(ctx, profile, w, h, progress, outcome);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: w * 0.55, y: h * 0.47 }, COLORS.BioEmerald, outcome, w, h);
}

function drawCardiomiocitoLayout(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  progress: number,
  outcome: number
) {
  const left = w * 0.22;
  const top = h * 0.28;
  const cw = w * 0.66;
  const ch = h * 0.48;
  const borderAccent = outcome > 0.5 ? COLORS.BioEmerald : profile.accentColor;
  fillRoundRect(ctx, left, top, cw, ch, 24, withAlpha(borderAccent, 0.11));
  strokeRoundRect(ctx, left, top, cw, ch, 24, borderAccent, 3);

  for (let i = 1; i <= 4; i++) {
    const zx = left + i * (cw / 5);
    drawLine(ctx, zx, top + 16, zx, top + ch - 16, 'rgba(255,255,255,0.24)', 2.4);
  }
  drawExclusiveCardioScene(ctx, profile, w, h, progress, outcome);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: left + cw * 0.5, y: top + ch + 14 }, COLORS.BioEmerald, outcome, w, h);
}

function drawTumorLayout(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  const cx = w * 0.56;
  const cy = h * 0.54;
  const isProliferative = profile.archetype === 'TUMOR_GCSF_PROLIFERATION';
  const r = minD * 0.31 * (isProliferative ? 1 : 1 - 0.16 * outcome);
  fillCircle(ctx, cx, cy, r, withAlpha(COLORS.OncologyViolet, 0.13 * (1 - 0.35 * outcome)));
  strokeCircle(
    ctx,
    cx,
    cy,
    r,
    isProliferative ? COLORS.BioEmerald : withAlpha(COLORS.OncologyViolet, 1 - 0.3 * outcome),
    3,
    !isProliferative && outcome > 0.3 ? [18, 8 * outcome] : undefined
  );
  fillCircle(ctx, cx, cy + 12, r * 0.38, withAlpha(COLORS.CrimsonAlert, 0.18));
  strokeCircle(ctx, cx, cy + 12, r * 0.38, withAlpha(COLORS.CrimsonAlert, 0.65), 2.2);

  drawExclusiveTumorScene(ctx, profile, w, h, minD, progress, outcome);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: cx, y: cy }, COLORS.BioEmerald, outcome, w, h);
}

function drawNefronLayout(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  const glom = { x: w * 0.32, y: h * 0.42 };
  fillCircle(ctx, glom.x, glom.y, minD * 0.13, withAlpha(COLORS.CrimsonAlert, 0.2));
  strokeCircle(ctx, glom.x, glom.y, minD * 0.13, COLORS.CrimsonAlert, 3);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(glom.x + minD * 0.12, glom.y);
  ctx.lineTo(w * 0.62, h * 0.42);
  ctx.lineTo(w * 0.62, h * 0.78);
  ctx.lineTo(w * 0.78, h * 0.78);
  ctx.lineTo(w * 0.78, h * 0.36);
  ctx.strokeStyle = withAlpha(COLORS.SkyKidney, 0.55);
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();

  drawExclusiveNephronScene(ctx, profile, w, h, progress, outcome);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: w * 0.56, y: h * 0.56 }, COLORS.BioEmerald, outcome, w, h);
}

function drawMiniHepatocyteLayout(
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
  const r = minD * 0.3;
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i <= 5; i++) {
    const a = (i * 60 * Math.PI) / 180;
    const px = cx + r * Math.cos(a);
    const py = cy + r * Math.sin(a);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = withAlpha(COLORS.AmberEnzyme, 0.12);
  ctx.fill();
  ctx.strokeStyle = COLORS.AmberEnzyme;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  fillCircle(ctx, cx, cy, r * 0.32, withAlpha(COLORS.NeuralIndigo, 0.25));
  drawExclusiveHepatocyteScene(ctx, profile, w, h, minD, progress, outcome);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: cx, y: cy + r * 0.85 }, COLORS.BioEmerald, outcome, w, h);
}

function drawEnterocitoLayout(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  const left = w * 0.28;
  const top = h * 0.32;
  const ew = w * 0.54;
  const eh = h * 0.46;
  for (let i = 0; i <= 8; i++) {
    const mx = left + 16 + i * ((ew - 32) / 8);
    drawLine(ctx, mx, top, mx, top - 20, COLORS.BioEmerald, 5.5, 'round');
  }
  fillRoundRect(ctx, left, top, ew, eh, 14, withAlpha(COLORS.BioEmerald, 0.12 + 0.1 * outcome));
  strokeRoundRect(ctx, left, top, ew, eh, 14, COLORS.BioEmerald, 3);
  fillCircle(ctx, left + ew * 0.5, top + eh * 0.68, minD * 0.08, withAlpha(COLORS.NeuralIndigo, 0.26));

  drawExclusiveEnterocyteScene(ctx, profile, w, h, progress, outcome);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: left + ew * 0.5, y: top + eh + 14 }, COLORS.BioEmerald, outcome, w, h);
}

function drawEpitelioBronquicoLayout(
  ctx: CanvasRenderingContext2D,
  profile: MechanismVisualProfile,
  w: number,
  h: number,
  progress: number,
  outcome: number
) {
  const left = w * 0.25;
  const top = h * 0.34;
  const bw = w * 0.58;
  const bh = h * 0.44;
  for (let i = 0; i <= 9; i++) {
    const cx = left + 14 + i * ((bw - 28) / 9);
    const sway = Math.sin(progress * 4 * Math.PI + i * 0.6) * 5;
    drawLine(ctx, cx, top, cx + sway, top - 24, outcome > 0.5 ? COLORS.BioEmerald : COLORS.ElectricCyan, 3.2, 'round');
  }
  fillRoundRect(ctx, left, top, bw, bh, 16, withAlpha(COLORS.ElectricCyan, 0.12));
  strokeRoundRect(ctx, left, top, bw, bh, 16, outcome > 0.5 ? COLORS.BioEmerald : COLORS.ElectricCyan, 3);

  drawExclusiveBronchialScene(ctx, profile, w, h, progress, outcome);
  drawOutcomeBanner(ctx, profile.outcomeBanner, { x: left + bw * 0.5, y: top + bh + 14 }, COLORS.BioEmerald, outcome, w, h);
}

function drawCustomCellChassis(
  ctx: CanvasRenderingContext2D,
  cellType: TargetCellTypeId,
  accent: string,
  w: number,
  h: number,
  minD: number,
  progress: number,
  outcome: number
) {
  const cx = w * 0.56;
  const cy = h * 0.52;
  const r = minD * 0.31;

  switch (cellType) {
    case 'NEURONIO': {
      fillCircle(ctx, w * 0.43, h * 0.34, minD * 0.19, withAlpha(COLORS.NeuralIndigo, 0.14));
      strokeCircle(ctx, w * 0.43, h * 0.34, minD * 0.19, withAlpha(COLORS.NeuralIndigo, 0.65), 2.5);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(w * 0.24, h * 0.66);
      ctx.quadraticCurveTo(w * 0.56, h * 0.58, w * 0.88, h * 0.66);
      ctx.lineTo(w * 0.88, h * 0.86);
      ctx.lineTo(w * 0.24, h * 0.86);
      ctx.closePath();
      ctx.fillStyle = withAlpha(accent, 0.11);
      ctx.fill();
      ctx.strokeStyle = withAlpha(accent, 0.7);
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
      break;
    }
    case 'CARDIOMIOCITO': {
      const left = w * 0.22;
      const top = h * 0.28;
      const cw = w * 0.68;
      const ch = h * 0.48;
      fillRoundRect(ctx, left, top, cw, ch, 22, withAlpha(accent, 0.1));
      strokeRoundRect(ctx, left, top, cw, ch, 22, withAlpha(accent, 0.72), 2.5);
      for (let i = 1; i <= 4; i++) {
        const zx = left + i * (cw / 5);
        drawLine(ctx, zx, top + 16, zx, top + ch - 16, 'rgba(255,255,255,0.16)', 2);
      }
      break;
    }
    case 'HEPATOCITO': {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= 5; i++) {
        const a = (i * 60 * Math.PI) / 180;
        const px = cx + r * Math.cos(a);
        const py = cy + r * Math.sin(a);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = withAlpha(COLORS.AmberEnzyme, 0.1);
      ctx.fill();
      ctx.strokeStyle = withAlpha(COLORS.AmberEnzyme, 0.75);
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
      fillCircle(ctx, cx, cy, r * 0.3, withAlpha(COLORS.NeuralIndigo, 0.2));
      break;
    }
    case 'NEFRON': {
      const glom = { x: w * 0.33, y: h * 0.44 };
      fillCircle(ctx, glom.x, glom.y, minD * 0.12, withAlpha(COLORS.CrimsonAlert, 0.16));
      strokeCircle(ctx, glom.x, glom.y, minD * 0.12, withAlpha(COLORS.CrimsonAlert, 0.7), 2.5);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(glom.x + minD * 0.12, glom.y);
      ctx.lineTo(w * 0.64, h * 0.44);
      ctx.lineTo(w * 0.64, h * 0.76);
      ctx.lineTo(w * 0.8, h * 0.76);
      ctx.lineTo(w * 0.8, h * 0.36);
      ctx.strokeStyle = withAlpha(COLORS.SkyKidney, 0.45);
      ctx.lineWidth = 16;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
      break;
    }
    case 'ENTEROCITO':
    case 'EPITELIO_BRONQUICO': {
      const left = w * 0.25;
      const top = h * 0.33;
      const bw = w * 0.6;
      const bh = h * 0.46;
      for (let i = 0; i <= 8; i++) {
        const mx = left + 16 + i * ((bw - 32) / 8);
        const sway = cellType === 'EPITELIO_BRONQUICO' ? Math.sin(progress * 4 * Math.PI + i * 0.5) * 4 : 0;
        drawLine(ctx, mx, top, mx + sway, top - 18, withAlpha(accent, 0.75), 4, 'round');
      }
      fillRoundRect(ctx, left, top, bw, bh, 16, withAlpha(accent, 0.1));
      strokeRoundRect(ctx, left, top, bw, bh, 16, withAlpha(accent, 0.72), 2.5);
      break;
    }
    case 'BACTERIA':
    case 'FUNGO':
    case 'PROTOZOARIO':
    case 'HELMINTO': {
      const rx = minD * 0.34;
      const ry = minD * 0.27;
      fillOval(ctx, cx - rx, cy - ry, rx * 2, ry * 2, withAlpha(accent, 0.12 * (1 - 0.3 * outcome)));
      strokeOval(
        ctx,
        cx - rx,
        cy - ry,
        rx * 2,
        ry * 2,
        withAlpha(accent, 0.78),
        cellType === 'BACTERIA' ? 6 : 3.5,
        outcome > 0.45 ? [14, 7 * outcome] : undefined
      );
      fillCircle(ctx, cx + r * 0.22, cy, r * 0.26, withAlpha(COLORS.NeuralIndigo, 0.22));
      break;
    }
    case 'VIRUS': {
      fillCircle(ctx, cx, cy, r * 1.05, withAlpha(COLORS.OncologyViolet, 0.13));
      strokeCircle(ctx, cx, cy, r * 1.05, withAlpha(COLORS.OncologyViolet, 0.75), 2.5);
      for (let i = 0; i < 10; i++) {
        const a = (i * 36 * Math.PI) / 180;
        drawLine(
          ctx,
          cx + r * 1.05 * Math.cos(a),
          cy + r * 1.05 * Math.sin(a),
          cx + r * 1.24 * Math.cos(a),
          cy + r * 1.24 * Math.sin(a),
          withAlpha(accent, 0.7),
          2.4
        );
      }
      break;
    }
    default: {
      fillCircle(ctx, cx, cy, r, withAlpha(accent, 0.11));
      strokeCircle(ctx, cx, cy, r, withAlpha(accent, 0.75), 2.6);
      fillCircle(ctx, cx + r * 0.18, cy - r * 0.1, r * 0.34, withAlpha(COLORS.NeuralIndigo, 0.22));
      strokeCircle(ctx, cx + r * 0.18, cy - r * 0.1, r * 0.34, withAlpha(COLORS.NeuralIndigo, 0.5), 1.6);
      break;
    }
  }

  drawSceneLabel(ctx, 'Simulação Molecular Exclusiva', { x: w * 0.22, y: h * 0.06 + 14 }, accent, w, h);
}

export const TargetCellDiagramCanvas: React.FC<TargetCellDiagramCanvasProps> = ({
  cellType,
  drugName,
  progress,
  mechanismProfile,
  molecularFormula = '',
  biochemSteps = [],
  bacteriaSubtype = 'MICOBACTERIA',
  protozoaSubtype = 'GIARDIA_LAMBLIA',
  fungusSubtype = 'LEVEDURA',
  virusSubtype = 'INFLUENZA_CORONAVIRUS',
  helminthSubtype = 'NEMATODEO',
  onStageSelected,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const render = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(300, rect.width);
      const h = Math.max(220, rect.height);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const clampedProgress = clamp(progress, 0, 1);
      const outcome = clamp((clampedProgress - 0.68) / 0.32, 0, 1);
      const minD = Math.min(w, h);

      if (mechanismProfile.customSimulation) {
        drawCustomCellChassis(
          ctx,
          cellType,
          mechanismProfile.customSimulation.accentColor || mechanismProfile.accentColor,
          w,
          h,
          minD,
          clampedProgress,
          outcome
        );
        drawExclusiveCustomSimulationOverlay(
          ctx,
          mechanismProfile.customSimulation,
          drugName,
          w,
          h,
          minD,
          clampedProgress,
          outcome
        );
      } else {
        switch (cellType) {
          case 'CELULA_BETA_PANCREATICA':
            drawBetaPancreaticaLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'CELULA_ALFA_PANCREATICA':
            drawAlfaPancreaticaLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'CELULA_GAMA_PANCREATICA':
            drawGamaPancreaticaLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'CELULA_HIPOFISARIA':
            drawHipofisariaLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'CELULA_PARATIREOIDE':
            drawParatireoideLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'CELULA_ADRENOCORTICAL':
            drawAdrenocorticalLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'CELULA_ACINAR_EXOCRINA':
            drawAcinarExocrinaLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'CELULA_ESPLENICA_TIMOCITO':
            drawEsplenicaTimocitoLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'CELULA_GONADAL':
            drawGonadalLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'NEURONIO':
            drawNeuronioLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'CARDIOMIOCITO':
            drawCardiomiocitoLayout(ctx, mechanismProfile, w, h, clampedProgress, outcome);
            break;
          case 'ENDOTELIO_VASCULAR':
            drawEndotelioVascularLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'PLAQUETA':
            drawPlaquetaLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'CELULA_IMUNE_MASTOCITO':
            drawCelulaImuneLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'CELULA_PARIETAL_GASTRICA':
            drawParietalGastricaLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'HEPATOCITO':
            drawMiniHepatocyteLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'ENTEROCITO':
            drawEnterocitoLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'NEFRON':
            drawNefronLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'EPITELIO_BRONQUICO':
            drawEpitelioBronquicoLayout(ctx, mechanismProfile, w, h, clampedProgress, outcome);
            break;
          case 'MUSCULO_LISO_BRONQUICO':
            drawMusculoLisoBronquicoLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'ADIPOCITO_MUSCULO':
            drawAdipocitoMusculoLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'OSSO_OSTEOCLASTO':
            drawOssoOsteoclastoLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'TIREOCITO':
            drawTireocitoLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'UROTELIO_PROSTATA':
            drawUrotelioProstataLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'CELULA_TUMORAL':
            drawTumorLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'BACTERIA':
            drawBacteriaBySubtype(ctx, bacteriaSubtype, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'PROTOZOARIO':
            if (protozoaSubtype === 'GIARDIA_LAMBLIA') {
              drawProtozoaGiardia(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            } else if (protozoaSubtype === 'LEISHMANIA_TRYPANOSOMA' || protozoaSubtype === 'TOXOPLASMA_GONDII') {
              drawProtozoaKinetoplastOrApicoplast(ctx, protozoaSubtype, mechanismProfile, w, h, minD, clampedProgress, outcome);
            } else {
              drawProtozoarioLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            }
            break;
          case 'FUNGO':
            drawFungoBySubtype(ctx, fungusSubtype, mechanismProfile, w, h, minD, clampedProgress, outcome);
            break;
          case 'VIRUS': {
            drawVirusLayout(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            const vMeta = VIRUS_SUBTYPES.find((v) => v.id === virusSubtype);
            if (vMeta) {
              drawCellLabel(ctx, `Tipo: ${vMeta.displayName}`, { x: w * 0.24, y: h * 0.16 }, COLORS.ElectricCyan, w, h);
            }
            break;
          }
          case 'HELMINTO':
            if (helminthSubtype === 'PLATELMINTO') {
              drawHelmintoPlatelminto(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            } else {
              drawRealisticHelminto(ctx, mechanismProfile, w, h, minD, clampedProgress, outcome);
            }
            break;
        }
      }

      // Left-rail 3-stage interactive trajectory
      const railX = w * 0.08;
      const stepNodes = [
        { x: railX, y: h * 0.28 },
        { x: railX, y: h * 0.5 },
        { x: railX, y: h * 0.72 },
      ];
      const activeStage = clampedProgress < 0.34 ? 0 : clampedProgress < 0.68 ? 1 : 2;

      drawLine(ctx, stepNodes[0].x, stepNodes[0].y, stepNodes[2].x, stepNodes[2].y, withAlpha(COLORS.ElectricCyan, 0.28), 3, 'round', [8, 6]);
      drawLine(
        ctx,
        stepNodes[0].x,
        stepNodes[0].y,
        railX,
        h * (0.28 + 0.44 * clampedProgress),
        outcome > 0.7 ? COLORS.BioEmerald : mechanismProfile.accentColor,
        3.6,
        'round'
      );

      stepNodes.forEach((pos, idx) => {
        const nodeColor = idx === 0 ? COLORS.ElectricCyan : idx === 1 ? COLORS.AmberEnzyme : COLORS.BioEmerald;
        const isReached = clampedProgress >= idx * 0.34;
        const isActive = idx === activeStage;
        fillCircle(ctx, pos.x, pos.y, isActive ? 13 : 9, withAlpha(nodeColor, isActive ? 0.48 : isReached ? 0.28 : 0.12));
        fillCircle(ctx, pos.x, pos.y, 5, isReached ? nodeColor : withAlpha(nodeColor, 0.4));
        drawCellLabel(ctx, idx === 2 && clampedProgress >= 0.96 ? '3 ✓' : `${idx + 1}`, { x: pos.x + 12, y: pos.y - 7 }, nodeColor, w, h);
      });

      const hitY = h * (0.28 + 0.44 * clampedProgress);
      const particleAccent = clampedProgress >= 0.96 ? COLORS.BioEmerald : mechanismProfile.accentColor;
      fillCircle(ctx, railX, hitY, minD * 0.036, withAlpha(particleAccent, 0.45));
      fillCircle(ctx, railX, hitY, minD * 0.015, '#FFFFFF');

      const headerText = molecularFormula ? `Fármaco: ${drugName} • ${molecularFormula}` : `Fármaco: ${drugName}`;
      ctx.save();
      ctx.font = '700 10px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillStyle = COLORS.ElectricCyan;
      ctx.textBaseline = 'top';
      ctx.fillText(headerText, 14, 8, Math.max(120, w - 28));
      ctx.restore();

      if (biochemSteps.length > 0) {
        const currentStepText = biochemSteps[Math.min(activeStage, biochemSteps.length - 1)] || '';
        const compactStep = currentStepText.length > 54 ? `${currentStepText.slice(0, 51)}...` : currentStepText;
        const stageColor = activeStage === 0 ? COLORS.ElectricCyan : activeStage === 1 ? COLORS.AmberEnzyme : COLORS.BioEmerald;
        const prefix = clampedProgress >= 0.96 ? '✓ Desfecho: ' : `Etapa ${activeStage + 1}/3: `;
        ctx.save();
        ctx.font = '700 10px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillStyle = stageColor;
        ctx.textBaseline = 'bottom';
        ctx.fillText(`${prefix}${compactStep}`, 14, h - 8, Math.max(120, w - 28));
        ctx.restore();
      }

      ctx.restore();
    };

    render();
    const ro = new ResizeObserver(render);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [
    cellType,
    drugName,
    progress,
    mechanismProfile,
    molecularFormula,
    biochemSteps,
    bacteriaSubtype,
    protozoaSubtype,
    fungusSubtype,
    virusSubtype,
    helminthSubtype,
  ]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onStageSelected || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nodeX = rect.width * 0.08;
    const nodeYs = [rect.height * 0.28, rect.height * 0.5, rect.height * 0.72];
    let bestIdx = 0;
    let bestDist = Infinity;
    nodeYs.forEach((ny, idx) => {
      const d = Math.hypot(x - nodeX, y - ny);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });
    if (bestDist <= Math.min(rect.width, rect.height) * 0.25) {
      onStageSelected(bestIdx);
    }
  };

  return (
    <canvas
      ref={canvasRef}
      onClick={handleClick}
      className={`block h-full w-full cursor-pointer touch-manipulation ${className}`}
      aria-label={`Diagrama animado da célula ${cellType} para ${drugName}`}
    />
  );
};

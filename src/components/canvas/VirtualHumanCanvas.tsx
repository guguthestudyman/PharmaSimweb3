import React, { useEffect, useRef } from 'react';
import type { DrugEntity, VirtualOrganId } from '../../types/pharma';
import { resolveOrgan } from '../../types/pharma';
import { computeNormalizedConcentration } from '../../utils/pkMath';
import { COLORS, clamp, withAlpha } from './canvasPrimitives';

interface VirtualHumanCanvasProps {
  drug: DrugEntity;
  selectedOrgan: VirtualOrganId;
  doseFactor: number;
  pkTimeHours: number;
  isDark: boolean;
  onOrganSelected: (organ: VirtualOrganId) => void;
  className?: string;
}

interface AtlasFrame {
  cx: number;
  topY: number;
  bodyW: number;
  bodyH: number;
  pt: (nx: number, ny: number) => { x: number; y: number };
}

interface OrganAtlasNode {
  organ: VirtualOrganId;
  anchorNx: number;
  anchorNy: number;
  isLeftCallout: boolean;
  calloutRelY: number;
  color: string;
  tag: string;
}

const ATLAS_NODES: OrganAtlasNode[] = [
  // Coluna esquerda (7 callouts espaçados verticalmente)
  { organ: 'CEREBRO', anchorNx: -0.055, anchorNy: 0.082, isLeftCallout: true, calloutRelY: 0.09, color: COLORS.NeuralIndigo, tag: 'Encéfalo' },
  { organ: 'TIREOIDE', anchorNx: -0.035, anchorNy: 0.212, isLeftCallout: true, calloutRelY: 0.22, color: COLORS.RoseThyroid, tag: 'Tireoide' },
  { organ: 'TIMO', anchorNx: -0.025, anchorNy: 0.258, isLeftCallout: true, calloutRelY: 0.35, color: COLORS.TealThymus, tag: 'Timo' },
  { organ: 'PULMAO', anchorNx: -0.125, anchorNy: 0.312, isLeftCallout: true, calloutRelY: 0.48, color: COLORS.ElectricCyan, tag: 'Pulmões' },
  { organ: 'FIGADO', anchorNx: -0.105, anchorNy: 0.422, isLeftCallout: true, calloutRelY: 0.61, color: COLORS.AmberEnzyme, tag: 'Fígado' },
  { organ: 'SUPRARRENAIS', anchorNx: -0.105, anchorNy: 0.460, isLeftCallout: true, calloutRelY: 0.74, color: COLORS.AmberEnzyme, tag: 'Suprarrenais' },
  { organ: 'MEDULA_SANGUE', anchorNx: -0.142, anchorNy: 0.735, isLeftCallout: true, calloutRelY: 0.87, color: COLORS.PinkMarrow, tag: 'Sangue/Med.' },

  // Coluna direita (8 callouts espaçados verticalmente)
  { organ: 'HIPOTALAMO_HIPOFISE', anchorNx: 0.005, anchorNy: 0.130, isLeftCallout: false, calloutRelY: 0.08, color: COLORS.SkyKidney, tag: 'Hipófise' },
  { organ: 'GLANDULAS_EXOCRINAS', anchorNx: 0.088, anchorNy: 0.156, isLeftCallout: false, calloutRelY: 0.195, color: COLORS.BioEmerald, tag: 'Gl. Exócrinas' },
  { organ: 'CORACAO', anchorNx: 0.042, anchorNy: 0.326, isLeftCallout: false, calloutRelY: 0.31, color: COLORS.CrimsonAlert, tag: 'Coração' },
  { organ: 'BACO', anchorNx: 0.184, anchorNy: 0.425, isLeftCallout: false, calloutRelY: 0.425, color: COLORS.PurpleSpleen, tag: 'Baço' },
  { organ: 'PANCREAS_TECIDO', anchorNx: 0.088, anchorNy: 0.472, isLeftCallout: false, calloutRelY: 0.54, color: COLORS.OncologyViolet, tag: 'Pâncreas' },
  { organ: 'RINS', anchorNx: 0.108, anchorNy: 0.495, isLeftCallout: false, calloutRelY: 0.655, color: COLORS.SkyKidney, tag: 'Rins' },
  { organ: 'INTESTINO', anchorNx: 0.105, anchorNy: 0.570, isLeftCallout: false, calloutRelY: 0.77, color: COLORS.BioEmerald, tag: 'Trato GI' },
  { organ: 'GONADAS_REPRODUTOR', anchorNx: 0.062, anchorNy: 0.635, isLeftCallout: false, calloutRelY: 0.885, color: COLORS.OncologyViolet, tag: 'Gônadas/Próst.' },
];

const ORGAN_DRAW_ORDER: VirtualOrganId[] = [
  'RINS',
  'SUPRARRENAIS',
  'MEDULA_SANGUE',
  'GONADAS_REPRODUTOR',
  'PANCREAS_TECIDO',
  'INTESTINO',
  'BACO',
  'PULMAO',
  'TIMO',
  'FIGADO',
  'CORACAO',
  'TIREOIDE',
  'GLANDULAS_EXOCRINAS',
  'CEREBRO',
  'HIPOTALAMO_HIPOFISE',
];

function computeAtlasFrame(w: number, h: number): AtlasFrame {
  const bodyH = h * 0.92;
  const bodyW = Math.min(w * 0.62, bodyH * 0.56);
  const cx = w * 0.5;
  const topY = h * 0.05;
  return {
    cx,
    topY,
    bodyW,
    bodyH,
    pt: (nx: number, ny: number) => ({
      x: cx + nx * bodyW,
      y: topY + ny * bodyH,
    }),
  };
}

function drawOrganGlow(
  ctx: CanvasRenderingContext2D,
  center: { x: number; y: number },
  radius: number,
  color: string,
  pulsePhase: number
) {
  if (radius <= 0) return;
  const grad = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, radius);
  grad.addColorStop(0, withAlpha(color, clamp(0.42 * pulsePhase, 0.1, 0.65)));
  grad.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(center.x, center.y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function quadPoint(
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  t: number
) {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
  };
}

export const VirtualHumanCanvas: React.FC<VirtualHumanCanvasProps> = ({
  drug,
  selectedOrgan,
  doseFactor,
  pkTimeHours,
  isDark,
  onOrganSelected,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ drug, selectedOrgan, doseFactor, pkTimeHours, isDark });
  stateRef.current = { drug, selectedOrgan, doseFactor, pkTimeHours, isDark };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const startMs = performance.now();

    const render = (now: number) => {
      const { drug: d, selectedOrgan: selOrgan, doseFactor: df, pkTimeHours: pkT, isDark: dark } =
        stateRef.current;

      const rect = canvas.getBoundingClientRect();
      const w = Math.max(240, rect.width);
      const h = Math.max(320, rect.height);
      const dpr = window.devicePixelRatio || 1;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const elapsed = now - startMs;
      const flowPhase = (elapsed % 2600) / 2600;
      const pulsePhase = 0.95 + 0.2 * Math.sin((elapsed / 1050) * Math.PI);

      const minDim = Math.min(w, h);
      const f = computeAtlasFrame(w, h);
      const primaryTargetOrgan = resolveOrgan(d).id;
      const plasmaLevel = computeNormalizedConcentration(d, pkT, df);

      const outlineColor = dark ? '#334155' : '#94A3B8';
      const surfaceColor = dark ? '#132238' : '#E2E8F0';
      const textColor = dark ? '#E2E8F0' : '#0F172A';

      // Subtle diagnostic grid
      ctx.strokeStyle = withAlpha(outlineColor, 0.12);
      ctx.lineWidth = 1;
      for (let i = 1; i <= 9; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * (h / 10));
        ctx.lineTo(w, i * (h / 10));
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(i * (w / 10), 0);
        ctx.lineTo(i * (w / 10), h);
        ctx.stroke();
      }

      // 1. Human Silhouette + Axial Skeleton & Diaphragm
      // Head
      ctx.beginPath();
      ctx.moveTo(f.cx, f.topY + 0.025 * f.bodyH);
      ctx.bezierCurveTo(
        f.cx + 0.135 * f.bodyW, f.topY + 0.025 * f.bodyH,
        f.cx + 0.140 * f.bodyW, f.topY + 0.115 * f.bodyH,
        f.cx + 0.095 * f.bodyW, f.topY + 0.155 * f.bodyH
      );
      ctx.bezierCurveTo(
        f.cx + 0.068 * f.bodyW, f.topY + 0.180 * f.bodyH,
        f.cx + 0.032 * f.bodyW, f.topY + 0.186 * f.bodyH,
        f.cx, f.topY + 0.186 * f.bodyH
      );
      ctx.bezierCurveTo(
        f.cx - 0.032 * f.bodyW, f.topY + 0.186 * f.bodyH,
        f.cx - 0.068 * f.bodyW, f.topY + 0.180 * f.bodyH,
        f.cx - 0.095 * f.bodyW, f.topY + 0.155 * f.bodyH
      );
      ctx.bezierCurveTo(
        f.cx - 0.140 * f.bodyW, f.topY + 0.115 * f.bodyH,
        f.cx - 0.135 * f.bodyW, f.topY + 0.025 * f.bodyH,
        f.cx, f.topY + 0.025 * f.bodyH
      );
      ctx.closePath();
      ctx.fillStyle = withAlpha(surfaceColor, 0.65);
      ctx.fill();
      ctx.strokeStyle = withAlpha(outlineColor, 0.7);
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Torso & Limbs
      ctx.beginPath();
      ctx.moveTo(f.cx - 0.065 * f.bodyW, f.topY + 0.172 * f.bodyH);
      ctx.bezierCurveTo(f.cx - 0.072 * f.bodyW, f.topY + 0.212 * f.bodyH, f.cx - 0.145 * f.bodyW, f.topY + 0.222 * f.bodyH, f.cx - 0.280 * f.bodyW, f.topY + 0.245 * f.bodyH);
      ctx.bezierCurveTo(f.cx - 0.360 * f.bodyW, f.topY + 0.262 * f.bodyH, f.cx - 0.382 * f.bodyW, f.topY + 0.360 * f.bodyH, f.cx - 0.398 * f.bodyW, f.topY + 0.460 * f.bodyH);
      ctx.bezierCurveTo(f.cx - 0.415 * f.bodyW, f.topY + 0.530 * f.bodyH, f.cx - 0.422 * f.bodyW, f.topY + 0.595 * f.bodyH, f.cx - 0.395 * f.bodyW, f.topY + 0.618 * f.bodyH);
      ctx.bezierCurveTo(f.cx - 0.365 * f.bodyW, f.topY + 0.625 * f.bodyH, f.cx - 0.345 * f.bodyW, f.topY + 0.565 * f.bodyH, f.cx - 0.332 * f.bodyW, f.topY + 0.475 * f.bodyH);
      ctx.lineTo(f.cx - 0.262 * f.bodyW, f.topY + 0.350 * f.bodyH);
      ctx.bezierCurveTo(f.cx - 0.252 * f.bodyW, f.topY + 0.440 * f.bodyH, f.cx - 0.218 * f.bodyW, f.topY + 0.495 * f.bodyH, f.cx - 0.236 * f.bodyW, f.topY + 0.568 * f.bodyH);
      ctx.bezierCurveTo(f.cx - 0.252 * f.bodyW, f.topY + 0.630 * f.bodyH, f.cx - 0.232 * f.bodyW, f.topY + 0.725 * f.bodyH, f.cx - 0.205 * f.bodyW, f.topY + 0.790 * f.bodyH);
      ctx.bezierCurveTo(f.cx - 0.205 * f.bodyW, f.topY + 0.855 * f.bodyH, f.cx - 0.192 * f.bodyW, f.topY + 0.920 * f.bodyH, f.cx - 0.175 * f.bodyW, f.topY + 0.962 * f.bodyH);
      ctx.lineTo(f.cx - 0.088 * f.bodyW, f.topY + 0.962 * f.bodyH);
      ctx.bezierCurveTo(f.cx - 0.085 * f.bodyW, f.topY + 0.865 * f.bodyH, f.cx - 0.062 * f.bodyW, f.topY + 0.745 * f.bodyH, f.cx - 0.020 * f.bodyW, f.topY + 0.648 * f.bodyH);
      ctx.lineTo(f.cx + 0.020 * f.bodyW, f.topY + 0.648 * f.bodyH);
      ctx.bezierCurveTo(f.cx + 0.062 * f.bodyW, f.topY + 0.745 * f.bodyH, f.cx + 0.085 * f.bodyW, f.topY + 0.865 * f.bodyH, f.cx + 0.088 * f.bodyW, f.topY + 0.962 * f.bodyH);
      ctx.lineTo(f.cx + 0.175 * f.bodyW, f.topY + 0.962 * f.bodyH);
      ctx.bezierCurveTo(f.cx + 0.192 * f.bodyW, f.topY + 0.920 * f.bodyH, f.cx + 0.205 * f.bodyW, f.topY + 0.855 * f.bodyH, f.cx + 0.205 * f.bodyW, f.topY + 0.790 * f.bodyH);
      ctx.bezierCurveTo(f.cx + 0.232 * f.bodyW, f.topY + 0.725 * f.bodyH, f.cx + 0.252 * f.bodyW, f.topY + 0.630 * f.bodyH, f.cx + 0.236 * f.bodyW, f.topY + 0.568 * f.bodyH);
      ctx.bezierCurveTo(f.cx + 0.218 * f.bodyW, f.topY + 0.495 * f.bodyH, f.cx + 0.252 * f.bodyW, f.topY + 0.440 * f.bodyH, f.cx + 0.262 * f.bodyW, f.topY + 0.350 * f.bodyH);
      ctx.lineTo(f.cx + 0.332 * f.bodyW, f.topY + 0.475 * f.bodyH);
      ctx.bezierCurveTo(f.cx + 0.345 * f.bodyW, f.topY + 0.565 * f.bodyH, f.cx + 0.365 * f.bodyW, f.topY + 0.625 * f.bodyH, f.cx + 0.395 * f.bodyW, f.topY + 0.618 * f.bodyH);
      ctx.bezierCurveTo(f.cx + 0.422 * f.bodyW, f.topY + 0.595 * f.bodyH, f.cx + 0.415 * f.bodyW, f.topY + 0.530 * f.bodyH, f.cx + 0.398 * f.bodyW, f.topY + 0.460 * f.bodyH);
      ctx.bezierCurveTo(f.cx + 0.382 * f.bodyW, f.topY + 0.360 * f.bodyH, f.cx + 0.360 * f.bodyW, f.topY + 0.262 * f.bodyH, f.cx + 0.280 * f.bodyW, f.topY + 0.245 * f.bodyH);
      ctx.bezierCurveTo(f.cx + 0.145 * f.bodyW, f.topY + 0.222 * f.bodyH, f.cx + 0.072 * f.bodyW, f.topY + 0.212 * f.bodyH, f.cx + 0.065 * f.bodyW, f.topY + 0.172 * f.bodyH);
      ctx.closePath();
      ctx.fillStyle = withAlpha(surfaceColor, 0.56);
      ctx.fill();
      ctx.strokeStyle = withAlpha(outlineColor, 0.68);
      ctx.lineWidth = 2;
      ctx.stroke();

      // Axial spine & ribs & clavicles & diaphragm
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = withAlpha(outlineColor, 0.24);
      ctx.lineWidth = 1.8;
      const spineTop = f.pt(0, 0.19);
      const spineBot = f.pt(0, 0.62);
      ctx.beginPath();
      ctx.moveTo(spineTop.x, spineTop.y);
      ctx.lineTo(spineBot.x, spineBot.y);
      ctx.stroke();
      ctx.restore();

      for (const sign of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(f.cx + sign * 0.02 * f.bodyW, f.topY + 0.228 * f.bodyH);
        ctx.bezierCurveTo(
          f.cx + sign * 0.1 * f.bodyW, f.topY + 0.216 * f.bodyH,
          f.cx + sign * 0.19 * f.bodyW, f.topY + 0.232 * f.bodyH,
          f.cx + sign * 0.26 * f.bodyW, f.topY + 0.244 * f.bodyH
        );
        ctx.strokeStyle = withAlpha(outlineColor, 0.22);
        ctx.lineWidth = 1.8;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      for (let i = 0; i <= 4; i++) {
        const ry = 0.258 + i * 0.029;
        const rw = 0.185 + (i < 3 ? i * 0.015 : (4 - i) * 0.012);
        for (const sign of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(f.cx + sign * 0.018 * f.bodyW, f.topY + ry * f.bodyH);
          ctx.quadraticCurveTo(
            f.cx + sign * (rw * 0.85) * f.bodyW, f.topY + (ry + 0.004) * f.bodyH,
            f.cx + sign * rw * f.bodyW, f.topY + (ry + 0.024) * f.bodyH
          );
          ctx.strokeStyle = withAlpha(outlineColor, 0.15);
          ctx.lineWidth = 1.3;
          ctx.stroke();
        }
      }

      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(f.cx - 0.21 * f.bodyW, f.topY + 0.405 * f.bodyH);
      ctx.bezierCurveTo(
        f.cx - 0.09 * f.bodyW, f.topY + 0.375 * f.bodyH,
        f.cx + 0.09 * f.bodyW, f.topY + 0.382 * f.bodyH,
        f.cx + 0.21 * f.bodyW, f.topY + 0.410 * f.bodyH
      );
      ctx.strokeStyle = withAlpha(outlineColor, 0.24);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      // 2. Systemic Arterial/Venous & Femoral Marrow Background
      ctx.strokeStyle = withAlpha(COLORS.PinkMarrow, 0.26);
      ctx.lineCap = 'round';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(f.cx + 0.025 * f.bodyW, f.topY + 0.315 * f.bodyH);
      ctx.bezierCurveTo(
        f.cx + 0.035 * f.bodyW, f.topY + 0.258 * f.bodyH,
        f.cx - 0.015 * f.bodyW, f.topY + 0.255 * f.bodyH,
        f.cx - 0.012 * f.bodyW, f.topY + 0.335 * f.bodyH
      );
      ctx.lineTo(f.cx - 0.01 * f.bodyW, f.topY + 0.615 * f.bodyH);
      ctx.lineTo(f.cx - 0.115 * f.bodyW, f.topY + 0.785 * f.bodyH);
      ctx.stroke();

      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(f.cx - 0.01 * f.bodyW, f.topY + 0.615 * f.bodyH);
      ctx.lineTo(f.cx + 0.115 * f.bodyW, f.topY + 0.785 * f.bodyH);
      ctx.stroke();

      ctx.lineWidth = 2;
      for (const sign of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(f.cx + sign * 0.015 * f.bodyW, f.topY + 0.265 * f.bodyH);
        ctx.quadraticCurveTo(
          f.cx + sign * 0.28 * f.bodyW, f.topY + 0.275 * f.bodyH,
          f.cx + sign * 0.365 * f.bodyW, f.topY + 0.515 * f.bodyH
        );
        ctx.stroke();
      }

      ctx.strokeStyle = withAlpha(COLORS.PinkMarrow, 0.28);
      ctx.lineWidth = 5.5;
      for (const sign of [-1, 1]) {
        const s = f.pt(sign * 0.145, 0.665);
        const e = f.pt(sign * 0.140, 0.805);
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(e.x, e.y);
        ctx.stroke();
      }

      // 3. Draw All 15 Anatomical Organs in Depth Order
      const drawOrgan = (organ: VirtualOrganId) => {
        const isPrimary = organ === primaryTargetOrgan;
        const isSelected = organ === selOrgan;
        const fillAlpha = isSelected
          ? 0.56
          : isPrimary
            ? 0.36 + 0.32 * clamp(plasmaLevel, 0, 1)
            : 0.24;
        const sw = isSelected ? 2.6 : isPrimary ? 2.1 : 1.5;
        const strokeFor = (base: string) => (isSelected ? '#FFFFFF' : base);

        switch (organ) {
          case 'CEREBRO': {
            const c = f.pt(0, 0.088);
            const rx = 0.095 * f.bodyW;
            const ry = 0.056 * f.bodyH;
            if (isPrimary || isSelected) drawOrganGlow(ctx, c, rx * 1.8, COLORS.NeuralIndigo, pulsePhase);
            for (const sign of [-1, 1]) {
              ctx.beginPath();
              ctx.moveTo(c.x, c.y - ry * 0.85);
              ctx.bezierCurveTo(
                c.x + sign * rx * 1.05, c.y - ry * 0.9,
                c.x + sign * rx * 1.12, c.y + ry * 0.55,
                c.x + sign * rx * 0.25, c.y + ry * 0.72
              );
              ctx.lineTo(c.x, c.y + ry * 0.45);
              ctx.closePath();
              ctx.fillStyle = withAlpha(COLORS.NeuralIndigo, fillAlpha);
              ctx.fill();
              ctx.strokeStyle = strokeFor(COLORS.NeuralIndigo);
              ctx.lineWidth = sw;
              ctx.stroke();
            }
            ctx.beginPath();
            ctx.moveTo(c.x, c.y + ry * 0.45);
            ctx.lineTo(c.x, c.y + ry * 1.15);
            ctx.strokeStyle = COLORS.NeuralIndigo;
            ctx.lineWidth = 3.5;
            ctx.stroke();
            break;
          }

          case 'PULMAO': {
            if (isPrimary || isSelected) drawOrganGlow(ctx, f.pt(-0.1, 0.31), 0.16 * f.bodyW, COLORS.ElectricCyan, pulsePhase);
            ctx.strokeStyle = withAlpha(COLORS.ElectricCyan, 0.75);
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            const trTop = f.pt(0, 0.195);
            const trBot = f.pt(0, 0.268);
            ctx.moveTo(trTop.x, trTop.y);
            ctx.lineTo(trBot.x, trBot.y);
            ctx.stroke();
            ctx.lineWidth = 2.2;
            const bL = f.pt(-0.085, 0.3);
            const bR = f.pt(0.085, 0.3);
            ctx.beginPath();
            ctx.moveTo(trBot.x, trBot.y);
            ctx.lineTo(bL.x, bL.y);
            ctx.moveTo(trBot.x, trBot.y);
            ctx.lineTo(bR.x, bR.y);
            ctx.stroke();

            // Right lung
            ctx.beginPath();
            ctx.moveTo(f.cx - 0.032 * f.bodyW, f.topY + 0.245 * f.bodyH);
            ctx.bezierCurveTo(
              f.cx - 0.165 * f.bodyW, f.topY + 0.248 * f.bodyH,
              f.cx - 0.215 * f.bodyW, f.topY + 0.325 * f.bodyH,
              f.cx - 0.195 * f.bodyW, f.topY + 0.382 * f.bodyH
            );
            ctx.quadraticCurveTo(f.cx - 0.105 * f.bodyW, f.topY + 0.368 * f.bodyH, f.cx - 0.03 * f.bodyW, f.topY + 0.368 * f.bodyH);
            ctx.closePath();
            ctx.fillStyle = withAlpha(COLORS.ElectricCyan, fillAlpha);
            ctx.fill();
            ctx.strokeStyle = strokeFor(COLORS.ElectricCyan);
            ctx.lineWidth = sw;
            ctx.stroke();

            // Left lung
            ctx.beginPath();
            ctx.moveTo(f.cx + 0.032 * f.bodyW, f.topY + 0.245 * f.bodyH);
            ctx.bezierCurveTo(
              f.cx + 0.165 * f.bodyW, f.topY + 0.248 * f.bodyH,
              f.cx + 0.215 * f.bodyW, f.topY + 0.325 * f.bodyH,
              f.cx + 0.195 * f.bodyW, f.topY + 0.386 * f.bodyH
            );
            ctx.quadraticCurveTo(f.cx + 0.115 * f.bodyW, f.topY + 0.372 * f.bodyH, f.cx + 0.075 * f.bodyW, f.topY + 0.358 * f.bodyH);
            ctx.quadraticCurveTo(f.cx + 0.045 * f.bodyW, f.topY + 0.328 * f.bodyH, f.cx + 0.032 * f.bodyW, f.topY + 0.285 * f.bodyH);
            ctx.closePath();
            ctx.fillStyle = withAlpha(COLORS.ElectricCyan, fillAlpha);
            ctx.fill();
            ctx.strokeStyle = strokeFor(COLORS.ElectricCyan);
            ctx.lineWidth = sw;
            ctx.stroke();
            break;
          }

          case 'CORACAO': {
            const c = f.pt(0.025, 0.326);
            if (isPrimary || isSelected) drawOrganGlow(ctx, c, 0.12 * f.bodyW, COLORS.CrimsonAlert, pulsePhase);
            const wH = 0.068 * f.bodyW;
            const hH = 0.048 * f.bodyH;
            ctx.beginPath();
            ctx.moveTo(c.x - wH * 0.45, c.y - hH * 0.72);
            ctx.bezierCurveTo(c.x + wH * 0.25, c.y - hH * 0.95, c.x + wH * 1.1, c.y - hH * 0.1, c.x + wH * 0.65, c.y + hH * 0.85);
            ctx.bezierCurveTo(c.x + wH * 0.05, c.y + hH * 0.92, c.x - wH * 0.85, c.y + hH * 0.25, c.x - wH * 0.45, c.y - hH * 0.72);
            ctx.closePath();
            ctx.fillStyle = withAlpha(COLORS.CrimsonAlert, Math.min(0.85, fillAlpha + 0.15));
            ctx.fill();
            ctx.strokeStyle = strokeFor(COLORS.CrimsonAlert);
            ctx.lineWidth = sw;
            ctx.stroke();
            break;
          }

          case 'FIGADO': {
            const c = f.pt(-0.07, 0.422);
            if (isPrimary || isSelected) drawOrganGlow(ctx, c, 0.16 * f.bodyW, COLORS.AmberEnzyme, pulsePhase);
            ctx.beginPath();
            ctx.moveTo(f.cx - 0.188 * f.bodyW, f.topY + 0.402 * f.bodyH);
            ctx.bezierCurveTo(
              f.cx - 0.11 * f.bodyW, f.topY + 0.382 * f.bodyH,
              f.cx + 0.025 * f.bodyW, f.topY + 0.39 * f.bodyH,
              f.cx + 0.088 * f.bodyW, f.topY + 0.412 * f.bodyH
            );
            ctx.bezierCurveTo(
              f.cx + 0.03 * f.bodyW, f.topY + 0.44 * f.bodyH,
              f.cx - 0.08 * f.bodyW, f.topY + 0.456 * f.bodyH,
              f.cx - 0.175 * f.bodyW, f.topY + 0.478 * f.bodyH
            );
            ctx.bezierCurveTo(
              f.cx - 0.198 * f.bodyW, f.topY + 0.452 * f.bodyH,
              f.cx - 0.198 * f.bodyW, f.topY + 0.422 * f.bodyH,
              f.cx - 0.188 * f.bodyW, f.topY + 0.402 * f.bodyH
            );
            ctx.closePath();
            ctx.fillStyle = withAlpha(COLORS.AmberEnzyme, fillAlpha);
            ctx.fill();
            ctx.strokeStyle = strokeFor(COLORS.AmberEnzyme);
            ctx.lineWidth = sw;
            ctx.stroke();
            const gb = f.pt(-0.115, 0.452);
            ctx.beginPath();
            ctx.ellipse(gb.x + 0.018 * f.bodyW, gb.y + 0.009 * f.bodyH, 0.018 * f.bodyW, 0.009 * f.bodyH, 0, 0, Math.PI * 2);
            ctx.fillStyle = withAlpha(COLORS.BioEmerald, 0.7);
            ctx.fill();
            break;
          }

          case 'PANCREAS_TECIDO': {
            const c = f.pt(0.055, 0.468);
            if (isPrimary || isSelected) drawOrganGlow(ctx, c, 0.13 * f.bodyW, COLORS.OncologyViolet, pulsePhase);
            ctx.beginPath();
            ctx.moveTo(f.cx + 0.025 * f.bodyW, f.topY + 0.408 * f.bodyH);
            ctx.bezierCurveTo(
              f.cx + 0.135 * f.bodyW, f.topY + 0.398 * f.bodyH,
              f.cx + 0.165 * f.bodyW, f.topY + 0.458 * f.bodyH,
              f.cx + 0.055 * f.bodyW, f.topY + 0.468 * f.bodyH
            );
            ctx.quadraticCurveTo(f.cx + 0.005 * f.bodyW, f.topY + 0.462 * f.bodyH, f.cx + 0.025 * f.bodyW, f.topY + 0.408 * f.bodyH);
            ctx.closePath();
            ctx.fillStyle = withAlpha(COLORS.OncologyViolet, fillAlpha * 0.45);
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(f.cx - 0.035 * f.bodyW, f.topY + 0.482 * f.bodyH);
            ctx.bezierCurveTo(
              f.cx + 0.015 * f.bodyW, f.topY + 0.462 * f.bodyH,
              f.cx + 0.105 * f.bodyW, f.topY + 0.456 * f.bodyH,
              f.cx + 0.155 * f.bodyW, f.topY + 0.452 * f.bodyH
            );
            ctx.bezierCurveTo(
              f.cx + 0.11 * f.bodyW, f.topY + 0.478 * f.bodyH,
              f.cx + 0.018 * f.bodyW, f.topY + 0.492 * f.bodyH,
              f.cx - 0.035 * f.bodyW, f.topY + 0.495 * f.bodyH
            );
            ctx.closePath();
            ctx.fillStyle = withAlpha(COLORS.OncologyViolet, Math.min(0.85, fillAlpha + 0.14));
            ctx.fill();
            ctx.strokeStyle = strokeFor(COLORS.OncologyViolet);
            ctx.lineWidth = sw;
            ctx.stroke();
            break;
          }

          case 'RINS': {
            const lkc = f.pt(-0.105, 0.5);
            const rkc = f.pt(0.105, 0.488);
            if (isPrimary || isSelected) {
              drawOrganGlow(ctx, rkc, 0.1 * f.bodyW, COLORS.SkyKidney, pulsePhase);
              drawOrganGlow(ctx, lkc, 0.1 * f.bodyW, COLORS.SkyKidney, pulsePhase);
            }
            const kw = 0.045 * f.bodyW;
            const kh = 0.03 * f.bodyH;
            for (const [kc, sign] of [
              [lkc, -1],
              [rkc, 1],
            ] as const) {
              ctx.beginPath();
              ctx.moveTo(kc.x, kc.y - kh);
              ctx.bezierCurveTo(kc.x + sign * kw * 1.15, kc.y - kh, kc.x + sign * kw * 1.15, kc.y + kh, kc.x, kc.y + kh);
              ctx.bezierCurveTo(kc.x - sign * kw * 0.45, kc.y + kh * 0.6, kc.x - sign * kw * 0.45, kc.y - kh * 0.6, kc.x, kc.y - kh);
              ctx.closePath();
              ctx.fillStyle = withAlpha(COLORS.SkyKidney, fillAlpha + 0.12);
              ctx.fill();
              ctx.strokeStyle = strokeFor(COLORS.SkyKidney);
              ctx.lineWidth = sw;
              ctx.stroke();
            }
            break;
          }

          case 'INTESTINO': {
            const c = f.pt(0, 0.556);
            if (isPrimary || isSelected) drawOrganGlow(ctx, c, 0.18 * f.bodyW, COLORS.BioEmerald, pulsePhase);
            ctx.beginPath();
            ctx.moveTo(f.cx - 0.145 * f.bodyW, f.topY + 0.605 * f.bodyH);
            ctx.lineTo(f.cx - 0.148 * f.bodyW, f.topY + 0.512 * f.bodyH);
            ctx.quadraticCurveTo(f.cx, f.topY + 0.502 * f.bodyH, f.cx + 0.148 * f.bodyW, f.topY + 0.512 * f.bodyH);
            ctx.lineTo(f.cx + 0.145 * f.bodyW, f.topY + 0.602 * f.bodyH);
            ctx.quadraticCurveTo(f.cx + 0.055 * f.bodyW, f.topY + 0.628 * f.bodyH, f.cx, f.topY + 0.635 * f.bodyH);
            ctx.strokeStyle = withAlpha(COLORS.BioEmerald, fillAlpha + 0.1);
            ctx.lineWidth = 10;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.stroke();
            ctx.strokeStyle = strokeFor(COLORS.BioEmerald);
            ctx.lineWidth = sw;
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(f.cx - 0.095 * f.bodyW, f.topY + 0.532 * f.bodyH);
            ctx.bezierCurveTo(
              f.cx + 0.095 * f.bodyW, f.topY + 0.53 * f.bodyH,
              f.cx - 0.095 * f.bodyW, f.topY + 0.562 * f.bodyH,
              f.cx + 0.095 * f.bodyW, f.topY + 0.56 * f.bodyH
            );
            ctx.bezierCurveTo(
              f.cx - 0.095 * f.bodyW, f.topY + 0.592 * f.bodyH,
              f.cx + 0.085 * f.bodyW, f.topY + 0.594 * f.bodyH,
              f.cx - 0.045 * f.bodyW, f.topY + 0.606 * f.bodyH
            );
            ctx.strokeStyle = withAlpha(COLORS.BioEmerald, isSelected ? 0.9 : 0.55);
            ctx.lineWidth = 4;
            ctx.stroke();
            break;
          }

          case 'MEDULA_SANGUE': {
            const leftArm = f.pt(-0.348, 0.44);
            const femurNode = f.pt(-0.142, 0.735);
            if (isPrimary || isSelected) {
              drawOrganGlow(ctx, leftArm, 0.1 * f.bodyW, COLORS.PinkMarrow, pulsePhase);
              drawOrganGlow(ctx, femurNode, 0.11 * f.bodyW, COLORS.PinkMarrow, pulsePhase);
            }
            for (const [pt, rad] of [
              [leftArm, 0.032 * f.bodyW],
              [femurNode, 0.036 * f.bodyW],
            ] as const) {
              ctx.beginPath();
              ctx.arc(pt.x, pt.y, rad, 0, Math.PI * 2);
              ctx.fillStyle = withAlpha(COLORS.PinkMarrow, fillAlpha + 0.25);
              ctx.fill();
              ctx.strokeStyle = strokeFor(COLORS.PinkMarrow);
              ctx.lineWidth = sw;
              ctx.stroke();
            }
            break;
          }

          case 'HIPOTALAMO_HIPOFISE': {
            const c = f.pt(0, 0.13);
            if (isPrimary || isSelected) drawOrganGlow(ctx, c, 0.08 * f.bodyW, COLORS.SkyKidney, pulsePhase);
            const stalk = f.pt(0, 0.112);
            ctx.beginPath();
            ctx.moveTo(stalk.x, stalk.y);
            ctx.lineTo(c.x, c.y);
            ctx.strokeStyle = COLORS.SkyKidney;
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(c.x, c.y, 0.022 * f.bodyW, 0, Math.PI * 2);
            ctx.fillStyle = withAlpha(COLORS.SkyKidney, fillAlpha + 0.25);
            ctx.fill();
            ctx.strokeStyle = strokeFor(COLORS.SkyKidney);
            ctx.lineWidth = sw;
            ctx.stroke();
            break;
          }

          case 'TIREOIDE': {
            const c = f.pt(0, 0.212);
            if (isPrimary || isSelected) drawOrganGlow(ctx, c, 0.1 * f.bodyW, COLORS.RoseThyroid, pulsePhase);
            const ty = f.topY + 0.212 * f.bodyH;
            const lobeH = 0.024 * f.bodyH;
            ctx.beginPath();
            ctx.moveTo(f.cx - 0.014 * f.bodyW, ty - lobeH * 0.35);
            ctx.bezierCurveTo(f.cx - 0.052 * f.bodyW, ty - lobeH * 1.15, f.cx - 0.06 * f.bodyW, ty + lobeH * 1.15, f.cx - 0.012 * f.bodyW, ty + lobeH * 0.45);
            ctx.lineTo(f.cx + 0.012 * f.bodyW, ty + lobeH * 0.45);
            ctx.bezierCurveTo(f.cx + 0.06 * f.bodyW, ty + lobeH * 1.15, f.cx + 0.052 * f.bodyW, ty - lobeH * 1.15, f.cx + 0.014 * f.bodyW, ty - lobeH * 0.35);
            ctx.closePath();
            ctx.fillStyle = withAlpha(COLORS.RoseThyroid, Math.min(0.88, fillAlpha + 0.22));
            ctx.fill();
            ctx.strokeStyle = strokeFor(COLORS.RoseThyroid);
            ctx.lineWidth = sw;
            ctx.stroke();
            for (const p of [f.pt(-0.036, 0.205), f.pt(-0.036, 0.22), f.pt(0.036, 0.205), f.pt(0.036, 0.22)]) {
              ctx.beginPath();
              ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
              ctx.fillStyle = COLORS.AmberEnzyme;
              ctx.fill();
            }
            break;
          }

          case 'GLANDULAS_EXOCRINAS': {
            const pL = f.pt(-0.088, 0.156);
            const pR = f.pt(0.088, 0.156);
            const lac = f.pt(0.068, 0.088);
            if (isPrimary || isSelected) {
              drawOrganGlow(ctx, pL, 0.07 * f.bodyW, COLORS.BioEmerald, pulsePhase);
              drawOrganGlow(ctx, pR, 0.07 * f.bodyW, COLORS.BioEmerald, pulsePhase);
            }
            for (const g of [pL, pR]) {
              ctx.beginPath();
              ctx.arc(g.x, g.y, 0.022 * f.bodyW, 0, Math.PI * 2);
              ctx.fillStyle = withAlpha(COLORS.BioEmerald, fillAlpha + 0.22);
              ctx.fill();
              ctx.strokeStyle = strokeFor(COLORS.BioEmerald);
              ctx.lineWidth = sw;
              ctx.stroke();
            }
            ctx.beginPath();
            ctx.arc(lac.x, lac.y, 0.013 * f.bodyW, 0, Math.PI * 2);
            ctx.fillStyle = withAlpha(COLORS.ElectricCyan, 0.85);
            ctx.fill();
            break;
          }

          case 'TIMO': {
            const c = f.pt(0, 0.258);
            if (isPrimary || isSelected) drawOrganGlow(ctx, c, 0.09 * f.bodyW, COLORS.TealThymus, pulsePhase);
            const ty = f.topY + 0.258 * f.bodyH;
            ctx.beginPath();
            ctx.moveTo(f.cx, ty - 0.018 * f.bodyH);
            ctx.bezierCurveTo(f.cx - 0.042 * f.bodyW, ty - 0.015 * f.bodyH, f.cx - 0.048 * f.bodyW, ty + 0.025 * f.bodyH, f.cx, ty + 0.02 * f.bodyH);
            ctx.bezierCurveTo(f.cx + 0.048 * f.bodyW, ty + 0.025 * f.bodyH, f.cx + 0.042 * f.bodyW, ty - 0.015 * f.bodyH, f.cx, ty - 0.018 * f.bodyH);
            ctx.closePath();
            ctx.fillStyle = withAlpha(COLORS.TealThymus, Math.min(0.85, fillAlpha + 0.2));
            ctx.fill();
            ctx.strokeStyle = strokeFor(COLORS.TealThymus);
            ctx.lineWidth = sw;
            ctx.stroke();
            break;
          }

          case 'BACO': {
            const sc = f.pt(0.184, 0.425);
            if (isPrimary || isSelected) drawOrganGlow(ctx, sc, 0.1 * f.bodyW, COLORS.PurpleSpleen, pulsePhase);
            ctx.beginPath();
            ctx.moveTo(f.cx + 0.168 * f.bodyW, f.topY + 0.396 * f.bodyH);
            ctx.bezierCurveTo(
              f.cx + 0.22 * f.bodyW, f.topY + 0.402 * f.bodyH,
              f.cx + 0.218 * f.bodyW, f.topY + 0.456 * f.bodyH,
              f.cx + 0.164 * f.bodyW, f.topY + 0.456 * f.bodyH
            );
            ctx.bezierCurveTo(
              f.cx + 0.152 * f.bodyW, f.topY + 0.434 * f.bodyH,
              f.cx + 0.155 * f.bodyW, f.topY + 0.41 * f.bodyH,
              f.cx + 0.168 * f.bodyW, f.topY + 0.396 * f.bodyH
            );
            ctx.closePath();
            ctx.fillStyle = withAlpha(COLORS.PurpleSpleen, Math.min(0.88, fillAlpha + 0.22));
            ctx.fill();
            ctx.strokeStyle = strokeFor(COLORS.PurpleSpleen);
            ctx.lineWidth = sw;
            ctx.stroke();
            break;
          }

          case 'SUPRARRENAIS': {
            const lkc = f.pt(-0.105, 0.5);
            const rkc = f.pt(0.105, 0.488);
            const aw = 0.038 * f.bodyW;
            const ah = 0.018 * f.bodyH;
            for (const kc of [lkc, rkc]) {
              const capTop = { x: kc.x, y: kc.y - 0.036 * f.bodyH };
              if (isPrimary || isSelected) drawOrganGlow(ctx, capTop, 0.08 * f.bodyW, COLORS.AmberEnzyme, pulsePhase);
              ctx.beginPath();
              ctx.moveTo(capTop.x, capTop.y - ah * 0.7);
              ctx.lineTo(capTop.x + aw, capTop.y + ah * 0.55);
              ctx.quadraticCurveTo(capTop.x, capTop.y + ah * 0.25, capTop.x - aw, capTop.y + ah * 0.55);
              ctx.closePath();
              ctx.fillStyle = withAlpha(COLORS.AmberEnzyme, Math.min(0.92, fillAlpha + 0.3));
              ctx.fill();
              ctx.strokeStyle = strokeFor(COLORS.AmberEnzyme);
              ctx.lineWidth = sw;
              ctx.stroke();
              ctx.beginPath();
              ctx.arc(capTop.x, capTop.y + 1.5, 2.5, 0, Math.PI * 2);
              ctx.fillStyle = withAlpha(COLORS.CrimsonAlert, 0.78);
              ctx.fill();
            }
            break;
          }

          case 'GONADAS_REPRODUTOR': {
            const gL = f.pt(-0.062, 0.632);
            const gR = f.pt(0.062, 0.632);
            const pros = f.pt(0, 0.654);
            if (isPrimary || isSelected) {
              drawOrganGlow(ctx, gL, 0.07 * f.bodyW, COLORS.OncologyViolet, pulsePhase);
              drawOrganGlow(ctx, gR, 0.07 * f.bodyW, COLORS.OncologyViolet, pulsePhase);
              drawOrganGlow(ctx, pros, 0.07 * f.bodyW, COLORS.OncologyViolet, pulsePhase);
            }
            for (const g of [gL, gR]) {
              ctx.beginPath();
              ctx.arc(g.x, g.y, 0.022 * f.bodyW, 0, Math.PI * 2);
              ctx.fillStyle = withAlpha(COLORS.OncologyViolet, fillAlpha + 0.25);
              ctx.fill();
              ctx.strokeStyle = strokeFor(COLORS.OncologyViolet);
              ctx.lineWidth = sw;
              ctx.stroke();
            }
            ctx.beginPath();
            ctx.arc(pros.x, pros.y, 0.024 * f.bodyW, 0, Math.PI * 2);
            ctx.fillStyle = withAlpha(COLORS.AmberEnzyme, fillAlpha + 0.22);
            ctx.fill();
            ctx.strokeStyle = strokeFor(COLORS.AmberEnzyme);
            ctx.lineWidth = sw;
            ctx.stroke();
            break;
          }
        }
      };

      for (const organ of ORGAN_DRAW_ORDER) {
        drawOrgan(organ);
      }

      // 4. Curved ADME Flow Tracks
      const giPt = f.pt(0, 0.56);
      const liverPt = f.pt(-0.075, 0.425);
      const heartPt = f.pt(0.025, 0.326);
      const kidneyPt = f.pt(0.105, 0.49);
      const targetNode = ATLAS_NODES.find((n) => n.organ === primaryTargetOrgan) ?? ATLAS_NODES[0];
      const targetPt = f.pt(targetNode.anchorNx, targetNode.anchorNy);
      const isOral = d.route.toUpperCase().includes('VO');

      const tracks: { start: { x: number; y: number }; ctrl: { x: number; y: number }; end: { x: number; y: number }; color: string; offset: number }[] = [];
      if (isOral) {
        tracks.push({ start: giPt, ctrl: f.pt(-0.09, 0.5), end: liverPt, color: COLORS.BioEmerald, offset: 0 });
        tracks.push({ start: liverPt, ctrl: f.pt(-0.02, 0.36), end: heartPt, color: COLORS.AmberEnzyme, offset: 0.33 });
      } else {
        tracks.push({ start: f.pt(-0.348, 0.44), ctrl: f.pt(-0.18, 0.26), end: heartPt, color: COLORS.ElectricCyan, offset: 0 });
      }
      if (targetNode.organ !== 'CORACAO') {
        tracks.push({
          start: heartPt,
          ctrl: {
            x: (heartPt.x + targetPt.x) * 0.5 + (targetPt.y < heartPt.y ? -0.05 * f.bodyW : 0.04 * f.bodyW),
            y: (heartPt.y + targetPt.y) * 0.5,
          },
          end: targetPt,
          color: targetNode.color,
          offset: 0.55,
        });
      }
      tracks.push({ start: heartPt, ctrl: f.pt(0.01, 0.44), end: kidneyPt, color: COLORS.SkyKidney, offset: 0.78 });

      const flowAlpha = clamp(0.32 + 0.55 * clamp(plasmaLevel, 0, 1.2), 0.28, 0.95);
      for (const tr of tracks) {
        ctx.beginPath();
        ctx.moveTo(tr.start.x, tr.start.y);
        ctx.quadraticCurveTo(tr.ctrl.x, tr.ctrl.y, tr.end.x, tr.end.y);
        ctx.strokeStyle = withAlpha(tr.color, flowAlpha * 0.4);
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.stroke();

        const phase = (flowPhase + tr.offset) % 1;
        for (const pOff of [0, 0.5]) {
          const t = (phase + pOff) % 1;
          const pos = quadPoint(tr.start, tr.ctrl, tr.end, t);
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, minDim * 0.015, 0, Math.PI * 2);
          ctx.fillStyle = withAlpha(tr.color, flowAlpha * 0.55);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, minDim * 0.007, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
        }
      }

      // 5. Atlas Margin Callouts + Leader Lines
      for (const node of ATLAS_NODES) {
        const isPrimary = node.organ === primaryTargetOrgan;
        const isSelected = node.organ === selOrgan;
        const isActive = isSelected || isPrimary;

        ctx.font = `${isActive ? 700 : 500} 10.5px "Plus Jakarta Sans", system-ui, sans-serif`;
        const textW = ctx.measureText(node.tag).width;
        const padX = 7;
        const padY = 4;
        const boxW = textW + padX * 2;
        const boxH = 19;

        const boxX = node.isLeftCallout ? 8 : Math.max(8, w - boxW - 8);
        const boxY = clamp(node.calloutRelY * h - boxH / 2, 26, h - boxH - 6);
        const anchorPt = f.pt(node.anchorNx, node.anchorNy);
        const edgePt = { x: node.isLeftCallout ? boxX + boxW : boxX, y: boxY + boxH / 2 };
        const elbowPt = {
          x: node.isLeftCallout ? (edgePt.x + anchorPt.x) * 0.48 : (edgePt.x + anchorPt.x) * 0.52,
          y: edgePt.y,
        };

        ctx.strokeStyle = withAlpha(node.color, isActive ? 0.9 : 0.42);
        ctx.lineWidth = isSelected ? 2 : 1.15;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(edgePt.x, edgePt.y);
        ctx.lineTo(elbowPt.x, elbowPt.y);
        ctx.lineTo(anchorPt.x, anchorPt.y);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(anchorPt.x, anchorPt.y, isActive ? 3.8 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = isSelected ? '#FFFFFF' : node.color;
        ctx.fill();

        ctx.beginPath();
        ctx.roundRect(boxX, boxY, boxW, boxH, 7);
        ctx.fillStyle = isActive
          ? withAlpha(node.color, 0.88)
          : dark
            ? 'rgba(10, 21, 36, 0.78)'
            : 'rgba(241, 245, 249, 0.92)';
        ctx.fill();

        if (isSelected) {
          ctx.strokeStyle = dark ? 'rgba(255,255,255,0.92)' : node.color;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        } else if (!dark && !isActive) {
          ctx.strokeStyle = 'rgba(148,163,184,0.45)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        ctx.fillStyle = isActive ? '#FFFFFF' : withAlpha(textColor, 0.9);
        ctx.textBaseline = 'middle';
        ctx.fillText(node.tag, boxX + padX, boxY + boxH / 2 + 0.5);
      }

      // 6. Live PK Clock Badge top-left
      const phaseLabel =
        pkT < 0.4
          ? 'ATLAS PK • Administração'
          : pkT < d.tmaxHours
            ? 'ATLAS PK • Absorção / Distribuição'
            : pkT < d.tmaxHours + d.halfLifeHours * 0.6
              ? 'ATLAS PK • Pico Terapêutico (Cmax)'
              : 'ATLAS PK • Metabolismo & Depuração';
      ctx.font = '700 10.5px "Space Grotesk", "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = dark ? COLORS.ElectricCyan : '#0284C7';
      ctx.textBaseline = 'top';
      ctx.fillText(phaseLabel, 12, 8);

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const w = rect.width;
    const h = rect.height;
    const frame = computeAtlasFrame(w, h);

    let bestNode: OrganAtlasNode | null = null;
    let bestDist = Infinity;
    for (const node of ATLAS_NODES) {
      const organPt = frame.pt(node.anchorNx, node.anchorNy);
      const calloutX = node.isLeftCallout ? w * 0.11 : w * 0.89;
      const calloutPt = { x: calloutX, y: node.calloutRelY * h };
      const dist = Math.min(
        Math.hypot(x - organPt.x, y - organPt.y),
        Math.hypot(x - calloutPt.x, y - calloutPt.y)
      );
      if (dist < bestDist) {
        bestDist = dist;
        bestNode = node;
      }
    }
    if (bestNode && bestDist <= w * 0.2) {
      onOrganSelected(bestNode.organ);
    }
  };

  return (
    <canvas
      ref={canvasRef}
      onClick={handleClick}
      className={`block w-full h-full cursor-pointer ${className}`}
      aria-label="Atlas anatômico interativo do corpo humano"
    />
  );
};

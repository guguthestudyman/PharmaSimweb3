import React, { useEffect, useRef, useState } from 'react';
import type { DrugEntity } from '../../types/pharma';
import { computeRegimeConcentration } from '../../utils/pkMath';
import { COLORS, withAlpha } from './canvasPrimitives';

interface PkCurveCanvasProps {
  drug: DrugEntity;
  pkTimeHours: number;
  doseFactor: number;
  isDark: boolean;
  multiDose?: boolean;
  intervalHours?: number;
  coadministeredDrug?: DrugEntity | null;
  onTimeScrub?: (tHours: number) => void;
  className?: string;
}

export const PkCurveCanvas: React.FC<PkCurveCanvasProps> = ({
  drug,
  pkTimeHours,
  doseFactor,
  isDark,
  multiDose = false,
  intervalHours = 12,
  coadministeredDrug = null,
  onTimeScrub,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const propsRef = useRef({
    drug,
    pkTimeHours,
    doseFactor,
    isDark,
    multiDose,
    intervalHours,
    coadministeredDrug,
  });
  propsRef.current = {
    drug,
    pkTimeHours,
    doseFactor,
    isDark,
    multiDose,
    intervalHours,
    coadministeredDrug,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const {
        drug: d,
        pkTimeHours: curT,
        doseFactor: df,
        isDark: dark,
        multiDose: md,
        intervalHours: tau,
        coadministeredDrug: coad,
      } = propsRef.current;

      const rect = canvas.getBoundingClientRect();
      const w = Math.max(120, rect.width);
      const h = Math.max(100, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const outlineColor = dark ? '#334155' : '#CBD5E1';
      const labelColor = dark ? '#94A3B8' : '#475569';
      const horizonHours = md ? 48 : 24;

      const padL = 40;
      const padR = 16;
      const padT = 18;
      const padB = 24;
      const plotW = Math.max(10, w - padL - padR);
      const plotH = Math.max(10, h - padT - padB);
      const maxY = md ? 2.2 : 1.8;

      const mecY = padT + plotH * (1 - 0.35 / maxY);
      const mtcY = padT + plotH * (1 - 1.15 / maxY);

      // Therapeutic window band (0.35 .. 1.15)
      ctx.fillStyle = withAlpha(COLORS.BioEmerald, 0.12);
      ctx.fillRect(padL, mtcY, plotW, mecY - mtcY);

      // Subtle vertical grid lines
      ctx.strokeStyle = dark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.06)';
      ctx.lineWidth = 1;
      for (let g = 1; g < 4; g++) {
        const gx = padL + (g / 4) * plotW;
        ctx.beginPath();
        ctx.moveTo(gx, padT);
        ctx.lineTo(gx, padT + plotH);
        ctx.stroke();
      }

      // MTC dashed line
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = withAlpha(COLORS.CrimsonAlert, 0.68);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(padL, mtcY);
      ctx.lineTo(padL + plotW, mtcY);
      ctx.stroke();

      // CME dashed line
      ctx.strokeStyle = withAlpha(COLORS.BioEmerald, 0.68);
      ctx.beginPath();
      ctx.moveTo(padL, mecY);
      ctx.lineTo(padL + plotW, mecY);
      ctx.stroke();
      ctx.restore();

      // Axes
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(padL, padT);
      ctx.lineTo(padL, padT + plotH);
      ctx.lineTo(padL + plotW, padT + plotH);
      ctx.stroke();

      const steps = 96;

      // Optional comparator coadministered drug dashed curve
      if (coad) {
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = COLORS.AmberEnzyme;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const t = (i / steps) * horizonHours;
          const c = Math.min(maxY, Math.max(0, computeRegimeConcentration(coad, t, 1.0, md, tau)));
          const x = padL + (t / horizonHours) * plotW;
          const y = padT + plotH * (1 - c / maxY);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Primary Bateman / Multi-dose curve
      const points: { x: number; y: number }[] = [];
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * horizonHours;
        const c = Math.min(maxY, Math.max(0, computeRegimeConcentration(d, t, df, md, tau)));
        const x = padL + (t / horizonHours) * plotW;
        const y = padT + plotH * (1 - c / maxY);
        points.push({ x, y });
      }

      const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
      grad.addColorStop(0, withAlpha(COLORS.ElectricCyan, 0.34));
      grad.addColorStop(1, withAlpha(COLORS.ElectricCyan, 0));

      ctx.beginPath();
      ctx.moveTo(points[0].x, padT + plotH);
      for (const pt of points) ctx.lineTo(pt.x, pt.y);
      ctx.lineTo(points[points.length - 1].x, padT + plotH);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      points.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.strokeStyle = COLORS.ElectricCyan;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Current time marker (clamp within horizon)
      const displayT = md ? Math.min(horizonHours, curT * 2) : curT;
      const curC = Math.min(maxY, Math.max(0, computeRegimeConcentration(d, displayT, df, md, tau)));
      const curX = padL + (displayT / horizonHours) * plotW;
      const curY = padT + plotH * (1 - curC / maxY);

      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.45)' : 'rgba(15,23,42,0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(curX, padT);
      ctx.lineTo(curX, padT + plotH);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(curX, curY, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = curC > 1.15 ? COLORS.CrimsonAlert : COLORS.ElectricCyan;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(curX, curY, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();

      // Axis threshold labels
      ctx.font = '700 10px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = COLORS.CrimsonAlert;
      ctx.fillText('MTC', 6, mtcY);
      ctx.fillStyle = COLORS.BioEmerald;
      ctx.fillText('CME', 6, mecY);

      // Legend pill when comparing two drugs
      if (coad) {
        ctx.font = '700 10px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.textBaseline = 'top';
        ctx.fillStyle = COLORS.AmberEnzyme;
        ctx.fillText(`--- ${coad.name.slice(0, 18)}`, padL + 8, 4);
      }

      // Time axis ticks
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.fillStyle = labelColor;
      ctx.textBaseline = 'top';
      const ticks = md ? [0, 12, 24, 36, 48] : [0, 6, 12, 18, 24];
      for (const hr of ticks) {
        const lx = padL + (hr / horizonHours) * plotW - 8;
        ctx.fillText(`${hr}h`, lx, padT + plotH + 5);
      }
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [drug, pkTimeHours, doseFactor, isDark, multiDose, intervalHours, coadministeredDrug]);

  const scrubFromClientX = (clientX: number) => {
    if (!onTimeScrub || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const padL = 40;
    const padR = 16;
    const plotW = Math.max(10, rect.width - padL - padR);
    const frac = Math.min(1, Math.max(0, (clientX - rect.left - padL) / plotW));
    onTimeScrub(Number((frac * 24).toFixed(1)));
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={(e) => {
        setDragging(true);
        scrubFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (dragging) scrubFromClientX(e.clientX);
      }}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
      onPointerLeave={() => setDragging(false)}
      className={`block h-full w-full cursor-crosshair touch-none ${className}`}
      aria-label={`Curva farmacocinética interativa de ${drug.name}`}
    />
  );
};

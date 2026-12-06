import React, { useEffect, useRef } from 'react';
import type { DrugEntity, HepatocyteZoneId } from '../../types/pharma';
import { COLORS, withAlpha } from './canvasPrimitives';

export type CypModulatorMode = 'NORMAL' | 'INHIBITOR' | 'INDUCER';

export const HEPATOCYTE_ZONES: { id: HepatocyteZoneId; title: string; subtitle: string }[] = [
  { id: 'UPTAKE', title: 'Captação Sinusoidal', subtitle: 'Transporte passivo e OATP1B1/OCT1 da veia porta' },
  { id: 'PHASE1', title: 'Fase I — Retículo Liso (CYP450)', subtitle: 'Oxidação, redução e hidrólise via NADPH + O₂' },
  { id: 'PHASE2', title: 'Fase II — Conjugação Citosólica', subtitle: 'UGT (UDPGA), SULT (PAPS), GST (GSH) e NAT2' },
  { id: 'EFFLUX', title: 'Efluxo Biliar & Renal', subtitle: 'Excreção canalicular (P-gp/MRP2) vs sinusoidal (MRP3/4 -> Rim)' },
];

interface HepatocyteCanvasProps {
  drug: DrugEntity;
  selectedZone: HepatocyteZoneId;
  cypModulatorMode: CypModulatorMode;
  isDark: boolean;
  onZoneSelected: (zone: HepatocyteZoneId) => void;
  className?: string;
}

const ZONE_COORDS: { id: HepatocyteZoneId; nx: number; ny: number }[] = [
  { id: 'UPTAKE', nx: 0.16, ny: 0.50 },
  { id: 'PHASE1', nx: 0.42, ny: 0.36 },
  { id: 'PHASE2', nx: 0.62, ny: 0.64 },
  { id: 'EFFLUX', nx: 0.85, ny: 0.48 },
];

export const HepatocyteCanvas: React.FC<HepatocyteCanvasProps> = ({
  drug,
  selectedZone,
  cypModulatorMode,
  isDark,
  onZoneSelected,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ drug, selectedZone, cypModulatorMode, isDark });
  stateRef.current = { drug, selectedZone, cypModulatorMode, isDark };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const startMs = performance.now();

    const drawStationBox = (
      title: string,
      subtitle: string,
      cx: number,
      cy: number,
      color: string,
      isSelected: boolean
    ) => {
      const boxW = 104;
      const boxH = 48;
      const x = cx - boxW / 2;
      const y = cy - boxH / 2;

      ctx.beginPath();
      ctx.roundRect(x, y, boxW, boxH, 11);
      ctx.fillStyle = isSelected ? withAlpha(color, 0.34) : 'rgba(11, 25, 44, 0.86)';
      ctx.fill();
      ctx.strokeStyle = isSelected ? '#FFFFFF' : color;
      ctx.lineWidth = isSelected ? 2.6 : 1.7;
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 10px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textBaseline = 'top';
      ctx.fillText(title, x + 8, y + 8);
      ctx.font = '500 9.5px "JetBrains Mono", monospace';
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText(subtitle, x + 8, y + 24);
    };

    const render = (now: number) => {
      const { drug: d, selectedZone: selZone, cypModulatorMode: mod, isDark: dark } = stateRef.current;
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(260, rect.width);
      const h = Math.max(200, rect.height);
      const dpr = window.devicePixelRatio || 1;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const outlineColor = dark ? '#334155' : '#94A3B8';
      const surfaceColor = dark ? '#112237' : '#F1F5F9';
      const streamColor =
        mod === 'INHIBITOR' ? COLORS.CrimsonAlert : mod === 'INDUCER' ? COLORS.BioEmerald : COLORS.ElectricCyan;

      const p0 = { x: w * 0.16, y: h * 0.50 };
      const p1 = { x: w * 0.42, y: h * 0.36 };
      const p2 = { x: w * 0.62, y: h * 0.64 };
      const p3 = { x: w * 0.85, y: h * 0.48 };

      // Left: Sinusoidal Portal Vessel
      ctx.beginPath();
      ctx.roundRect(8, 12, w * 0.15, h - 24, 14);
      ctx.fillStyle = withAlpha(COLORS.CrimsonAlert, 0.16);
      ctx.fill();
      ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = COLORS.CrimsonAlert;
      ctx.textBaseline = 'top';
      ctx.fillText('Sinusóide', 14, 20);
      ctx.fillText('Portal', 14, 33);

      // Center: Polygonal Hepatocyte
      const hepLeft = w * 0.20;
      const hepW = w * 0.58;
      ctx.beginPath();
      ctx.roundRect(hepLeft, 12, hepW, h - 24, 22);
      ctx.fillStyle = withAlpha(surfaceColor, 0.78);
      ctx.fill();
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Hepatocyte Nucleus
      const nucR = Math.min(w, h) * 0.14;
      const nucX = w * 0.35;
      const nucY = h * 0.73;
      ctx.beginPath();
      ctx.arc(nucX, nucY, nucR, 0, Math.PI * 2);
      ctx.fillStyle = withAlpha(COLORS.NeuralIndigo, 0.22);
      ctx.fill();
      ctx.strokeStyle = COLORS.NeuralIndigo;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.font = '700 9.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = COLORS.NeuralIndigo;
      ctx.textAlign = 'center';
      ctx.fillText('Núcleo', nucX, nucY - 10);
      ctx.fillText('(PXR/CAR)', nucX, nucY + 2);
      ctx.textAlign = 'left';

      // Right: Bile Canaliculus & Renal Efflux
      ctx.beginPath();
      ctx.roundRect(w * 0.81, 12, w * 0.17, h - 24, 14);
      ctx.fillStyle = withAlpha(COLORS.BioEmerald, 0.16);
      ctx.fill();
      ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = COLORS.BioEmerald;
      ctx.fillText('Bile / Rim', w * 0.825, 20);
      ctx.fillText('(MRP2/OAT)', w * 0.825, 33);

      // Pathway line
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.strokeStyle = withAlpha(streamColor, 0.45);
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Animated particle
      const speedMs = mod === 'INDUCER' ? 1500 : mod === 'INHIBITOR' ? 3800 : 2400;
      const phase = ((now - startMs) % speedMs) / speedMs;
      const seg = Math.min(2.999, phase * 3);
      const segIdx = Math.floor(seg);
      const localT = seg - segIdx;
      const pts = [p0, p1, p2, p3];
      const a = pts[segIdx];
      const b = pts[segIdx + 1];
      const mx = a.x + (b.x - a.x) * localT;
      const my = a.y + (b.y - a.y) * localT;

      ctx.beginPath();
      ctx.arc(mx, my, 12, 0, Math.PI * 2);
      ctx.fillStyle = withAlpha(streamColor, 0.45);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(mx, my, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();

      drawStationBox('OATP1B1', 'Captação', p0.x, p0.y, COLORS.ElectricCyan, selZone === 'UPTAKE');
      drawStationBox('FASE I', 'CYP450 / REL', p1.x, p1.y, COLORS.AmberEnzyme, selZone === 'PHASE1');
      drawStationBox('FASE II', 'UGT/SULT/GSH', p2.x, p2.y, COLORS.OncologyViolet, selZone === 'PHASE2');
      drawStationBox('EFLUXO', d.biliaryRenalSplit.slice(0, 15), p3.x, p3.y, COLORS.BioEmerald, selZone === 'EFFLUX');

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
    let best: HepatocyteZoneId = 'UPTAKE';
    let bestDist = Infinity;
    for (const z of ZONE_COORDS) {
      const dist = Math.hypot(x - z.nx * rect.width, y - z.ny * rect.height);
      if (dist < bestDist) {
        bestDist = dist;
        best = z.id;
      }
    }
    onZoneSelected(best);
  };

  return (
    <canvas
      ref={canvasRef}
      onClick={handleClick}
      className={`block w-full h-full cursor-pointer ${className}`}
      aria-label="Diagrama interativo do hepatócito bioquímico"
    />
  );
};

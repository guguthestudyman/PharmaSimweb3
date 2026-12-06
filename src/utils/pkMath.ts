import type { DrugEntity } from '../types/pharma';

export function computeNormalizedConcentration(
  drug: DrugEntity,
  tHours: number,
  doseFactor: number
): number {
  const t = Math.max(0, tHours);
  const ke = Math.log(2) / Math.max(0.25, drug.halfLifeHours);
  const isIv = drug.route.toUpperCase().includes('IV') || drug.tmaxHours <= 0.15;

  const rawConc = isIv
    ? Math.exp(-ke * t)
    : (() => {
        const ka = Math.max(ke + 0.25, 1.4 / Math.max(0.15, drug.tmaxHours));
        const factor = ka / Math.max(0.05, ka - ke);
        const raw = factor * (Math.exp(-ke * t) - Math.exp(-ka * t));
        const tPeak = Math.log(ka / ke) / (ka - ke);
        const peak = Math.max(0.01, factor * (Math.exp(-ke * tPeak) - Math.exp(-ka * tPeak)));
        return Math.max(0, Math.min(1, raw / peak));
      })();

  return Math.max(0, Math.min(2.2, rawConc * doseFactor));
}

export function computeRegimeConcentration(
  drug: DrugEntity,
  tHours: number,
  doseFactor: number,
  multiDose: boolean,
  intervalHours: number
): number {
  if (!multiDose) {
    return computeNormalizedConcentration(drug, tHours, doseFactor);
  }
  const tau = Math.max(4, Math.min(48, intervalHours));
  let sum = 0;
  for (let doseIdx = 0; doseIdx <= 8; doseIdx++) {
    const startT = doseIdx * tau;
    if (tHours >= startT) {
      sum += computeNormalizedConcentration(drug, tHours - startT, doseFactor);
    }
  }
  return Math.max(0, Math.min(2.5, sum));
}

export interface PkTelemetryMetrics {
  kePerHour: number;
  kaPerHour: number | null;
  steadyStateHours: number;
  therapeuticWindowStatus: 'SUBTERAPEUTICA' | 'JANELA_TERAPEUTICA' | 'ACIMA_MTC';
  accumulationRatio: number;
  renalFractionHint: string;
}

export function computePkTelemetry(
  drug: DrugEntity,
  tHours: number,
  doseFactor: number,
  multiDose: boolean,
  intervalHours: number
): PkTelemetryMetrics {
  const halfLife = Math.max(0.25, drug.halfLifeHours);
  const kePerHour = Math.log(2) / halfLife;
  const isIv = drug.route.toUpperCase().includes('IV') || drug.tmaxHours <= 0.15;
  const kaPerHour = isIv ? null : Math.max(kePerHour + 0.25, 1.4 / Math.max(0.15, drug.tmaxHours));
  const tau = Math.max(4, intervalHours);
  const accumulationRatio = 1 / Math.max(0.08, 1 - Math.exp(-kePerHour * tau));
  const cp = computeRegimeConcentration(drug, tHours, doseFactor, multiDose, tau);

  const therapeuticWindowStatus =
    cp < 0.35 ? 'SUBTERAPEUTICA' : cp > 1.15 ? 'ACIMA_MTC' : 'JANELA_TERAPEUTICA';

  return {
    kePerHour,
    kaPerHour,
    steadyStateHours: Number((halfLife * 4.5).toFixed(1)),
    therapeuticWindowStatus,
    accumulationRatio: Number(accumulationRatio.toFixed(2)),
    renalFractionHint: drug.biliaryRenalSplit || drug.clearanceRoute,
  };
}

export type InteractionSeverity = 'ALTA' | 'MODERADA' | 'BAIXA' | 'COMPATIVEL';

export interface ClinicalInteractionReport {
  severity: InteractionSeverity;
  headline: string;
  pkMechanisms: string[];
  pdMechanisms: string[];
  clinicalRecommendation: string;
}

const CYP_FAMILIES = ['CYP3A4', 'CYP2D6', 'CYP2C9', 'CYP2C19', 'CYP1A2', 'CYP2B6', 'UGT1A1', 'P-GP'];

export function analyzeDrugInteraction(
  primary: DrugEntity,
  coadministered: DrugEntity
): ClinicalInteractionReport {
  if (primary.id === coadministered.id) {
    return {
      severity: 'MODERADA',
      headline: 'Duplicidade terapêutica detectada',
      pkMechanisms: ['Administração simultânea do mesmo princípio ativo dobra exposição sistêmica.'],
      pdMechanisms: ['Somatório direto de efeito farmacológico e toxicidade dose-dependente.'],
      clinicalRecommendation: 'Evitar prescrição duplicada; verificar posologia total diária.',
    };
  }

  const textA = `${primary.cypRole} ${primary.phase1Pathway} ${primary.phase2Pathway} ${primary.interactionsAndToxicity} ${primary.mechanismOfAction} ${primary.drugClass}`.toLowerCase();
  const textB = `${coadministered.cypRole} ${coadministered.phase1Pathway} ${coadministered.phase2Pathway} ${coadministered.interactionsAndToxicity} ${coadministered.mechanismOfAction} ${coadministered.drugClass}`.toLowerCase();

  const pkMechanisms: string[] = [];
  const pdMechanisms: string[] = [];
  let score = 0;

  // Shared CYP enzymes + inhibitor/inducer detection
  const cypRoleA = primary.cypRole.toUpperCase();
  const cypRoleB = coadministered.cypRole.toUpperCase();

  for (const enz of CYP_FAMILIES) {
    const aHas = cypRoleA.includes(enz);
    const bHas = cypRoleB.includes(enz);
    if (aHas && bHas) {
      const bInhibits = /inib/.test(textB);
      const aInhibits = /inib/.test(textA);
      const bInduces = /indut|induz/.test(textB);
      const aInduces = /indut|induz/.test(textA);

      if (bInhibits || aInhibits) {
        score += 3;
        pkMechanisms.push(
          `Inibição competitiva em ${enz}: risco de elevação de AUC e toxicidade do substrato.`
        );
      } else if (bInduces || aInduces) {
        score += 3;
        pkMechanisms.push(
          `Indução enzimática em ${enz}: risco de queda de concentração sérica e falha terapêutica.`
        );
      } else {
        score += 1;
        pkMechanisms.push(`Competição metabólica compartilhada pela via ${enz}.`);
      }
    }
  }

  // High protein binding displacement risk (>= 90% both)
  if (primary.proteinBindingPercent >= 90 && coadministered.proteinBindingPercent >= 90) {
    score += 1;
    pkMechanisms.push(
      `Alta ligação proteica em ambos (${primary.proteinBindingPercent}% vs ${coadministered.proteinBindingPercent}%): potencial deslocamento transitório de fração livre.`
    );
  }

  // Explicit mention of one drug or class inside the other's interactions text
  const nameA = primary.name.toLowerCase().split(' ')[0];
  const nameB = coadministered.name.toLowerCase().split(' ')[0];
  if (nameA.length >= 4 && textB.includes(nameA)) {
    score += 3;
    pkMechanisms.push(`Interação explicitamente documentada na ficha clínica de ${coadministered.name}.`);
  }
  if (nameB.length >= 4 && textA.includes(nameB)) {
    score += 3;
    pkMechanisms.push(`Interação explicitamente documentada na ficha clínica de ${primary.name}.`);
  }

  // Pharmacodynamic risk overlaps
  const riskPairs: { pattern: RegExp; label: string; points: number }[] = [
    { pattern: /qt|torsades|prolongamento qt|arritmia/, label: 'Risco aditivo de prolongamento do intervalo QTc / arritmia ventricular.', points: 3 },
    { pattern: /sangramento|hemorrag|anticoag|antiagreg|plaquet|varfarina|inr/, label: 'Sinergismo hemorrágico (monitorar sangramentos e coagulograma).', points: 3 },
    { pattern: /depressão respirat|sedação|gaba|opioide|sonolência/, label: 'Depressão aditiva do SNC e centro respiratório.', points: 3 },
    { pattern: /nefrotox|renal|túbulo|creatinina|megalin/, label: 'Sobrecarga e nefrotoxicidade tubular sinérgica (acompanhar TFG/Cr).', points: 2 },
    { pattern: /serotonin|ssri|isrs|imao|mao/, label: 'Risco de toxicidade serotoninérgica central/autonômica.', points: 3 },
    { pattern: /hipoglicem|insulina|glicose/, label: 'Potencialização de efeito hipoglicemiante (ajustar glicemia capilar).', points: 2 },
    { pattern: /hepatotox|transaminase|ast\/alt|napqi/, label: 'Estresse hepatocelular somado (vigiar TGO/TGP e bilirrubinas).', points: 2 },
    { pattern: /hipercalemia|potássio|k⁺/, label: 'Risco combinado de hipercalemia e alteração eletrolítica.', points: 2 },
  ];

  for (const risk of riskPairs) {
    if (risk.pattern.test(textA) && risk.pattern.test(textB)) {
      score += risk.points;
      pdMechanisms.push(risk.label);
    }
  }

  if (pkMechanisms.length === 0 && pdMechanisms.length === 0) {
    return {
      severity: 'COMPATIVEL',
      headline: `Baixo potencial de conflito direto entre ${primary.name} e ${coadministered.name}`,
      pkMechanisms: [
        `Vias principais distintas (${primary.cypRole || 'não CYP'} × ${coadministered.cypRole || 'não CYP'}).`,
      ],
      pdMechanisms: ['Sem sobreposição crítica de toxicidade de órgão-alvo identificada no catálogo.'],
      clinicalRecommendation:
        'Associação clinicamente compatível em condições basais; manter monitoramento de função renal/hepática conforme protocolo.',
    };
  }

  const severity: InteractionSeverity =
    score >= 5 ? 'ALTA' : score >= 3 ? 'MODERADA' : 'BAIXA';

  const headline =
    severity === 'ALTA'
      ? `Alerta Clínico Alto: ${primary.name} + ${coadministered.name}`
      : severity === 'MODERADA'
        ? `Cautela Clínica Moderada: ${primary.name} + ${coadministered.name}`
        : `Interação Leve / Monitorável: ${primary.name} + ${coadministered.name}`;

  const clinicalRecommendation =
    severity === 'ALTA'
      ? 'Avaliar alternativa terapêutica ou ajustar dose com monitorização laboratorial/ECG rigorosa antes de co-administrar.'
      : severity === 'MODERADA'
        ? 'Considerar ajuste posológico de 25–50%, espaçamento de horários e monitorização clínica direcionada.'
        : 'Manter vigilância clínica de rotina e orientar sinais de alerta ao paciente.';

  return {
    severity,
    headline,
    pkMechanisms,
    pdMechanisms,
    clinicalRecommendation,
  };
}

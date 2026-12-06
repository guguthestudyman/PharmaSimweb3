import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.NGINX_PORT
  ? Number(process.env.DEFAULT_APP_PORT || 3000)
  : Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const DRUGBANK_ID_REGEX = /\bDB\d{5}\b/i;
const META_DESC_REGEX =
  /<meta\s+(?:name|property)=["'](?:description|og:description)["']\s+content=["']([^"']+)["']/i;
const TITLE_REGEX = /<title[^>]*>([\s\S]*?)<\/title>/i;

interface LookupResult {
  originalQuery: string;
  normalizedNameQuery: string;
  drugBankId: string;
  molecularFormula: string;
  molecularWeight: string;
  iupacName: string;
  canonicalSmiles: string;
  pubChemCid: string;
  drugBankTitle: string;
  drugBankExcerpt: string;
  drugBankDirectReachable: boolean;
  pubChemReachable: boolean;
  sourceBadge: string;
  promptContext: string;
}

function extractDrugBankId(input: string): string {
  const m = input.match(DRUGBANK_ID_REGEX);
  return m ? m[0].toUpperCase() : '';
}

function stripDrugBankCodeFromQuery(input: string): string {
  const cleaned = input
    .replace(/\(\s*DB\d{5}\s*\)/gi, '')
    .replace(/\bDB\d{5}\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned || input.trim();
}

async function fetchWithTimeout(url: string, timeoutMs = 6000): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'User-Agent': 'PharmaSimWeb/1.0 (Academic Pharmacology Simulator)',
        Accept: 'application/json,text/html;q=0.9',
      },
    });
    if (!res.ok) return null;
    const text = await res.text();
    return text.slice(0, 120_000);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function lookupDrugBankAndPubChem(rawQuery: string): Promise<LookupResult> {
  const trimmed = rawQuery.trim();
  const embeddedDbId = extractDrugBankId(trimmed);
  const cleanName = stripDrugBankCodeFromQuery(trimmed);

  const dbUrl = embeddedDbId
    ? `https://go.drugbank.com/drugs/${encodeURIComponent(embeddedDbId)}`
    : `https://go.drugbank.com/unearth/q?searcher=drugs&query=${encodeURIComponent(cleanName)}`;

  const pubChemUrl = cleanName
    ? `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(
        cleanName
      )}/property/MolecularFormula,MolecularWeight,IUPACName,CanonicalSMILES/JSON`
    : '';

  const [dbHtml, pubChemJsonText] = await Promise.all([
    fetchWithTimeout(dbUrl, 5500),
    pubChemUrl ? fetchWithTimeout(pubChemUrl, 5500) : Promise.resolve(null),
  ]);

  let drugBankId = embeddedDbId;
  let drugBankTitle = '';
  let drugBankExcerpt = '';
  let drugBankDirectReachable = false;

  if (dbHtml) {
    const titleMatch = dbHtml.match(TITLE_REGEX);
    const title = titleMatch ? titleMatch[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : '';
    if (!/just a moment|attention required/i.test(title)) {
      drugBankTitle = title;
      const htmlId = extractDrugBankId(dbHtml);
      if (htmlId) drugBankId = htmlId;
      const descMatch = dbHtml.match(META_DESC_REGEX);
      if (descMatch) {
        drugBankExcerpt = descMatch[1]
          .replace(/&quot;/g, '"')
          .replace(/&amp;/g, '&')
          .replace(/&#39;/g, "'")
          .replace(/\s+/g, ' ')
          .trim();
      }
      drugBankDirectReachable = Boolean(drugBankExcerpt || drugBankId);
    }
  }

  let pubChemCid = '';
  let molecularFormula = '';
  let molecularWeight = '';
  let iupacName = '';
  let canonicalSmiles = '';
  let pubChemReachable = false;

  if (pubChemJsonText) {
    try {
      const parsed = JSON.parse(pubChemJsonText) as {
        PropertyTable?: { Properties?: Array<Record<string, unknown>> };
      };
      const prop = parsed?.PropertyTable?.Properties?.[0];
      if (prop) {
        pubChemCid = prop.CID ? String(prop.CID) : '';
        molecularFormula = prop.MolecularFormula ? String(prop.MolecularFormula) : '';
        molecularWeight = prop.MolecularWeight ? String(prop.MolecularWeight) : '';
        iupacName = prop.IUPACName ? String(prop.IUPACName) : '';
        canonicalSmiles = String(
          prop.CanonicalSMILES || prop.ConnectivitySMILES || prop.IsomericSMILES || ''
        );
        pubChemReachable = Boolean(molecularFormula || pubChemCid);
      }
    } catch {
      // ignore parse failure
    }
  }

  const badgeParts: string[] = [];
  if (drugBankDirectReachable && drugBankId) {
    badgeParts.push(`go.drugbank.com (${drugBankId})`);
  } else if (drugBankId) {
    badgeParts.push(`DrugBank ID ${drugBankId}`);
  }
  if (pubChemReachable && molecularFormula) {
    badgeParts.push(`PubChem (${molecularFormula})`);
  }
  const sourceBadge =
    badgeParts.length > 0
      ? `${badgeParts.join(' • ')} + Gemini AI`
      : 'Base estruturada DrugBank + Gemini AI';

  const lines: string[] = ['DADOS RECUPERADOS DO BACKEND (DrugBank & PubChem):'];
  if (drugBankId) lines.push(`- Código DrugBank detectado: ${drugBankId}`);
  if (drugBankTitle) lines.push(`- Título DrugBank: ${drugBankTitle}`);
  if (drugBankExcerpt) lines.push(`- Resumo DrugBank: ${drugBankExcerpt}`);
  if (molecularFormula) lines.push(`- Fórmula Molecular: ${molecularFormula}`);
  if (molecularWeight) lines.push(`- Massa Molar: ${molecularWeight} g/mol`);
  if (iupacName) lines.push(`- Nome IUPAC: ${iupacName}`);
  if (canonicalSmiles) lines.push(`- SMILES: ${canonicalSmiles}`);
  if (pubChemCid) lines.push(`- PubChem CID: ${pubChemCid}`);
  if (!drugBankDirectReachable && !pubChemReachable) {
    lines.push(
      '- Consulta HTTP direta indisponível/protegida no momento; utilize o conhecimento curado do catálogo DrugBank (https://go.drugbank.com) para preencher todos os campos com rigor científico.'
    );
  }

  return {
    originalQuery: trimmed,
    normalizedNameQuery: cleanName,
    drugBankId,
    molecularFormula,
    molecularWeight,
    iupacName,
    canonicalSmiles,
    pubChemCid,
    drugBankTitle,
    drugBankExcerpt,
    drugBankDirectReachable,
    pubChemReachable,
    sourceBadge,
    promptContext: lines.join('\n'),
  };
}

const THERAPEUTIC_AREAS = [
  'AVANCADOS_DOC',
  'TUBERCULOSE',
  'ANTIMICROBIANOS',
  'SNC',
  'ENDOCRINOLOGIA',
  'ONCOLOGIA',
  'TOXICOLOGIA',
  'OUTROS_CLINICOS',
];

const ANTIMICROBIAL_SUBTYPES = [
  'NONE',
  'ANTIBIOTICO',
  'ANTIFUNGICO',
  'ANTIVIRAL',
  'ANTIPARASITARIO',
];

const VIRTUAL_ORGANS = [
  'CEREBRO',
  'HIPOTALAMO_HIPOFISE',
  'TIREOIDE',
  'GLANDULAS_EXOCRINAS',
  'TIMO',
  'PULMAO',
  'CORACAO',
  'FIGADO',
  'BACO',
  'PANCREAS_TECIDO',
  'SUPRARRENAIS',
  'RINS',
  'INTESTINO',
  'GONADAS_REPRODUTOR',
  'MEDULA_SANGUE',
];

const TARGET_CELL_TYPES = [
  'CELULA_BETA_PANCREATICA',
  'CELULA_ALFA_PANCREATICA',
  'CELULA_GAMA_PANCREATICA',
  'CELULA_HIPOFISARIA',
  'CELULA_PARATIREOIDE',
  'CELULA_ADRENOCORTICAL',
  'CELULA_ACINAR_EXOCRINA',
  'CELULA_ESPLENICA_TIMOCITO',
  'CELULA_GONADAL',
  'NEURONIO',
  'CARDIOMIOCITO',
  'ENDOTELIO_VASCULAR',
  'PLAQUETA',
  'CELULA_IMUNE_MASTOCITO',
  'CELULA_PARIETAL_GASTRICA',
  'HEPATOCITO',
  'ENTEROCITO',
  'NEFRON',
  'EPITELIO_BRONQUICO',
  'MUSCULO_LISO_BRONQUICO',
  'ADIPOCITO_MUSCULO',
  'OSSO_OSTEOCLASTO',
  'TIREOCITO',
  'UROTELIO_PROSTATA',
  'CELULA_TUMORAL',
  'BACTERIA',
  'PROTOZOARIO',
  'FUNGO',
  'VIRUS',
  'HELMINTO',
];

const CELLULAR_FLOWS = [
  'EXTERIOR_TO_MEMBRANE',
  'MEMBRANE_TO_CYTOSOL',
  'CYTOSOL_TO_NUCLEUS',
  'CYTOSOL_TO_MITOCHONDRIA',
  'PATHOGEN_ENVELOPE_TO_CORE',
  'VESICLE_EXOCYTOSIS',
  'SYNAPTIC_CLEFT_MODULATION',
];

const INTERACTION_MODES = [
  'INHIBITION',
  'ACTIVATION',
  'ALLOSTERIC_PAM',
  'COVALENT_BLOCK',
  'PORE_LYSIS',
  'GENE_SILENCING',
];

const MOLECULE_SHAPES = [
  'HEX_SMALL',
  'ANTIBODY_Y',
  'PEPTIDE_CHAIN',
  'ION_COMPLEX',
  'PRODRUG_RING',
];

const customSimulationSchema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: 'Título curto e específico da animação molecular deste fármaco (máx 70 caracteres)',
    },
    targetLabel: {
      type: Type.STRING,
      description: 'Rótulo anatômico do sítio/receptor/enzima exata deste fármaco (ex: ATP Sintase F0F1 / Receptor GLP-1R)',
    },
    cofactorLabel: {
      type: Type.STRING,
      description: 'Cofator, íon, segundo mensageiro ou ligante endógeno envolvido (ex: Mg²⁺ / ATP / F420H2 / AMPc / NADH)',
    },
    reactantLabel: {
      type: Type.STRING,
      description: 'Reagente ou substrato bioquímico diretamente transformado ou bloqueado',
    },
    pathwayLabel: {
      type: Type.STRING,
      description: 'Via bioquímica ou cascata intracelular específica modulada',
    },
    outcomeBanner: {
      type: Type.STRING,
      description: 'Frase curta em maiúsculas do desfecho celular final (máx 55 caracteres)',
    },
    stageLabels: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Exatamente 3 rótulos curtos das etapas da animação (1..., 2..., 3... ✓)',
    },
    accentColor: {
      type: Type.STRING,
      description: 'Cor hex de destaque dentre: #00E5FF, #10B981, #F59E0B, #818CF8, #C084FC, #F43F5E, #14B8A6',
    },
    secondaryColor: {
      type: Type.STRING,
      description: 'Cor hex secundária complementar dentre: #10B981, #00E5FF, #F59E0B, #FB7185, #38BDF8, #A855F7',
    },
    cellularFlow: {
      type: Type.STRING,
      enum: CELLULAR_FLOWS,
      description: 'Trajetória celular exclusiva do fármaco até seu alvo subcelular',
    },
    interactionMode: {
      type: Type.STRING,
      enum: INTERACTION_MODES,
      description: 'Mecânica visual predominante da interação fármaco-alvo-cofator',
    },
    moleculeShape: {
      type: Type.STRING,
      enum: MOLECULE_SHAPES,
      description: 'Geometria molecular representada na animação',
    },
    cellStep1Entry: { type: Type.STRING, description: 'Etapa 1 na célula-alvo: captação ou ligação ao receptor/enzima' },
    cellStep2Reaction: { type: Type.STRING, description: 'Etapa 2 na célula-alvo: reação com cofator/substrato' },
    cellStep3Outcome: { type: Type.STRING, description: 'Etapa 3 na célula-alvo: desfecho estrutural/metabólico final' },
  },
  required: [
    'title',
    'targetLabel',
    'cofactorLabel',
    'reactantLabel',
    'pathwayLabel',
    'outcomeBanner',
    'stageLabels',
    'accentColor',
    'secondaryColor',
    'cellularFlow',
    'interactionMode',
    'moleculeShape',
    'cellStep1Entry',
    'cellStep2Reaction',
    'cellStep3Outcome',
  ],
};

const studyQuizResponseSchema = {
  type: Type.OBJECT,
  properties: {
    deckTitle: {
      type: Type.STRING,
      description: 'Título curto e objetivo do bloco de estudo em português (máx 80 caracteres)',
    },
    studyFocusSummary: {
      type: Type.STRING,
      description: 'Resumo em 1 frase explicando como o bloco atende exatamente à demanda do usuário',
    },
    questions: {
      type: Type.ARRAY,
      description: 'Lista de questões clínicas e farmacológicas inéditas em português',
      items: {
        type: Type.OBJECT,
        properties: {
          specialty: {
            type: Type.STRING,
            description: 'Área clínica ou farmacológica (ex: Infectologia, Cardiologia, PK/PD, Toxicologia)',
          },
          difficultyLabel: {
            type: Type.STRING,
            description: 'Graduação, Residência ou Avançado',
          },
          relatedDrugName: {
            type: Type.STRING,
            description: 'Nome do principal fármaco abordado na questão em português',
          },
          vignette: {
            type: Type.STRING,
            description: 'Vinheta clínica realista ou cenário farmacocinético/bioquímico (2 a 4 linhas)',
          },
          question: {
            type: Type.STRING,
            description: 'Pergunta principal clara e objetiva',
          },
          options: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Exatamente 4 alternativas plausíveis sem prefixo A/B/C/D',
          },
          correctIndex: {
            type: Type.INTEGER,
            description: 'Índice da alternativa correta (0 a 3)',
          },
          rationale: {
            type: Type.STRING,
            description: 'Comentário farmacológico completo explicando a resposta correta e por que as distratoras falham',
          },
          clinicalPearl: {
            type: Type.STRING,
            description: 'Pérola clínica curta de alta retenção para prova ou prática médica',
          },
        },
        required: [
          'specialty',
          'difficultyLabel',
          'relatedDrugName',
          'vignette',
          'question',
          'options',
          'correctIndex',
          'rationale',
          'clinicalPearl',
        ],
      },
    },
  },
  required: ['deckTitle', 'studyFocusSummary', 'questions'],
};

const drugResponseSchema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: 'Nome oficial do fármaco em português' },
    drugBankId: { type: Type.STRING, description: 'Código DrugBank (ex: DB00316)' },
    molecularFormula: {
      type: Type.STRING,
      description: "Fórmula molecular química (ex: C14H12F3N3O5) ou 'Biológico (mAb/CAR-T)'",
    },
    therapeuticArea: { type: Type.STRING, enum: THERAPEUTIC_AREAS, description: 'Área terapêutica principal' },
    antimicrobialSubtype: {
      type: Type.STRING,
      enum: ANTIMICROBIAL_SUBTYPES,
      description: 'Subtipo antimicrobiano ou NONE',
    },
    drugClass: { type: Type.STRING, description: 'Classe farmacológica concisa em português' },
    primaryOrgan: { type: Type.STRING, enum: VIRTUAL_ORGANS, description: 'Órgão principal do local de ação' },
    targetCellType: {
      type: Type.STRING,
      enum: TARGET_CELL_TYPES,
      description: 'Tipo de célula ou microrganismo-alvo entre os 30 layouts disponíveis',
    },
    route: { type: Type.STRING, description: 'Via de administração principal (VO, IV, SC, etc)' },
    bioavailabilityPercent: { type: Type.INTEGER, description: 'Biodisponibilidade oral ou sistêmica (0 a 100)' },
    tmaxHours: { type: Type.NUMBER, description: 'Tempo para concentração máxima Tmax em horas' },
    halfLifeHours: { type: Type.NUMBER, description: 'Meia-vida de eliminação t1/2 em horas' },
    vdLiters: { type: Type.NUMBER, description: 'Volume aparente de distribuição em litros (adulto 70kg)' },
    proteinBindingPercent: { type: Type.INTEGER, description: 'Ligação a proteínas plasmáticas (0 a 100)' },
    clearanceRoute: { type: Type.STRING, description: 'Via principal de depuração' },
    molecularTarget: { type: Type.STRING, description: 'Alvo molecular específico (receptor, enzima, canal)' },
    mechanismOfAction: { type: Type.STRING, description: 'Mecanismo de ação celular e molecular detalhado em português' },
    chemicalReaction: { type: Type.STRING, description: 'Equação ou reação química/bioquímica resumida da ação' },
    cellularEffect: { type: Type.STRING, description: 'Efeito fisiológico ou citotóxico resultante na célula-alvo' },
    cellStep1Entry: { type: Type.STRING, description: 'Etapa 1 na célula-alvo: captação ou ligação ao receptor' },
    cellStep2Reaction: { type: Type.STRING, description: 'Etapa 2 na célula-alvo: reação bioquímica intracelular' },
    cellStep3Outcome: { type: Type.STRING, description: 'Etapa 3 na célula-alvo: desfecho estrutural/metabólico final' },
    phase1Pathway: { type: Type.STRING, description: 'Via metabólica hepática de Fase I' },
    phase1Reaction: { type: Type.STRING, description: 'Equação bioquímica da reação de Fase I no hepatócito' },
    phase2Pathway: { type: Type.STRING, description: 'Via metabólica de Fase II (UGT, SULT, GST, NAT2, ou ausente)' },
    phase2Reaction: { type: Type.STRING, description: 'Equação bioquímica da conjugação de Fase II' },
    cypRole: { type: Type.STRING, description: 'Papel em enzimas CYP450/transportadores' },
    activeMetabolites: { type: Type.STRING, description: 'Metabólitos ativos ou tóxicos relevantes' },
    biliaryRenalSplit: { type: Type.STRING, description: 'Proporção de excreção renal vs biliar/fecal' },
    clinicalIndications: { type: Type.STRING, description: 'Principais indicações clínicas' },
    interactionsAndToxicity: { type: Type.STRING, description: 'Principais interações medicamentosas e toxicidades' },
    exclusiveSimulation: customSimulationSchema,
  },
  required: [
    'name',
    'drugBankId',
    'therapeuticArea',
    'antimicrobialSubtype',
    'drugClass',
    'primaryOrgan',
    'targetCellType',
    'route',
    'bioavailabilityPercent',
    'tmaxHours',
    'halfLifeHours',
    'vdLiters',
    'proteinBindingPercent',
    'clearanceRoute',
    'molecularTarget',
    'mechanismOfAction',
    'chemicalReaction',
    'cellularEffect',
    'cellStep1Entry',
    'cellStep2Reaction',
    'cellStep3Outcome',
    'phase1Pathway',
    'phase1Reaction',
    'phase2Pathway',
    'phase2Reaction',
    'cypRole',
    'activeMetabolites',
    'biliaryRenalSplit',
    'clinicalIndications',
    'interactionsAndToxicity',
    'exclusiveSimulation',
  ],
};

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY não configurada no ambiente do servidor.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function normalizeCustomSimulation(
  rawSim: Record<string, unknown> | undefined,
  drugSlug: string,
  fallbackTarget: string,
  fallbackName: string,
  generatedByAi: boolean
) {
  const s = rawSim || {};
  const validHex = (val: unknown, def: string) => {
    const str = String(val || '').trim();
    return /^#[0-9a-fA-F]{6}$/.test(str) ? str : def;
  };
  const rawStages = Array.isArray(s.stageLabels)
    ? s.stageLabels.map((x) => String(x || '').trim()).filter(Boolean)
    : [];
  const stageLabels =
    rawStages.length >= 3
      ? rawStages.slice(0, 3)
      : [
          `1. Ligação ${fallbackName.slice(0, 18)}`,
          `2. Modulação ${fallbackTarget.slice(0, 18)}`,
          '3. Desfecho Celular ✓',
        ];

  return {
    archetype: `CUSTOM_${drugSlug.toUpperCase().slice(0, 48)}`,
    title: String(s.title || `Simulação Exclusiva: ${fallbackTarget}`).slice(0, 200),
    targetLabel: String(s.targetLabel || fallbackTarget || 'Alvo Molecular').slice(0, 120),
    cofactorLabel: String(s.cofactorLabel || 'Cofator / Segundo Mensageiro').slice(0, 120),
    reactantLabel: String(s.reactantLabel || 'Substrato Celular').slice(0, 120),
    pathwayLabel: String(s.pathwayLabel || 'Via de Sinalização Específica').slice(0, 160),
    outcomeBanner: String(s.outcomeBanner || 'RESPOSTA MOLECULAR EXCLUSIVA CONCLUÍDA').slice(0, 160),
    stageLabels,
    accentColor: validHex(s.accentColor, '#00E5FF'),
    secondaryColor: validHex(s.secondaryColor, '#10B981'),
    cellularFlow: CELLULAR_FLOWS.includes(String(s.cellularFlow))
      ? String(s.cellularFlow)
      : 'EXTERIOR_TO_MEMBRANE',
    interactionMode: INTERACTION_MODES.includes(String(s.interactionMode))
      ? String(s.interactionMode)
      : 'INHIBITION',
    moleculeShape: MOLECULE_SHAPES.includes(String(s.moleculeShape))
      ? String(s.moleculeShape)
      : 'HEX_SMALL',
    generatedByAi,
    generatedAtMillis: Date.now(),
  };
}

function sendSse(res: express.Response, event: string, data: unknown) {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'PharmaSim API' });
  });

  app.post('/api/drugs/synthesize-simulation', async (req, res) => {
    const drug = req.body?.drug as Record<string, unknown> | undefined;
    const drugName = String(drug?.name || '').trim();
    if (!drugName || drugName.length < 2) {
      res.status(400).json({ error: 'Dados do fármaco inválidos para gerar simulação.' });
      return;
    }

    try {
      const ai = getGeminiClient();
      const targetCell = String(drug?.targetCellType || 'HEPATOCITO');
      const target = String(drug?.molecularTarget || 'Alvo específico');
      const mechanism = String(drug?.mechanismOfAction || '');
      const reaction = String(drug?.chemicalReaction || '');
      const effect = String(drug?.cellularEffect || '');
      const drugClass = String(drug?.drugClass || '');
      const formula = String(drug?.molecularFormula || '');

      const systemInstruction = `Você é o arquiteto de simulações moleculares exclusivas do PharmaSim.
Crie uma especificação visual e bioquímica ÚNICA para o fármaco informado, moldada ao seu alvo molecular exato, cofator/íon endógeno, trajetória subcelular e mecânica de interação.
PROIBIDO copiar modelos ou rótulos genéricos de outros fármacos da mesma classe — use os elementos bioquímicos próprios deste fármaco.
Responda estritamente no esquema JSON solicitado em português técnico conciso.`;

      const contents = `Crie a simulação molecular exclusiva para este fármaco específico:
- Nome: ${drugName} ${formula ? `(${formula})` : ''}
- Classe: ${drugClass}
- Célula-alvo: ${targetCell}
- Alvo molecular: ${target}
- Mecanismo de ação: ${mechanism}
- Reação bioquímica: ${reaction}
- Efeito celular: ${effect}

Defina exatamente:
1. targetLabel (o receptor/enzima/canal específico deste fármaco),
2. cofactorLabel (íon, ATP, NADP+, Heme, AMPc ou cofator específico envolvido),
3. reactantLabel & pathwayLabel (substrato e cascata intracelular reais deste fármaco),
4. cellularFlow (${CELLULAR_FLOWS.join(' | ')}) coerente com onde ocorre a ação na célula ${targetCell},
5. interactionMode (${INTERACTION_MODES.join(' | ')}) e moleculeShape (${MOLECULE_SHAPES.join(' | ')}),
6. stageLabels (3 rótulos curtos e específicos para o fármaco) e cellStep1Entry/2/3.`;

      const runGen = async (model: string, level: ThinkingLevel) => {
        const resp = await ai.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: customSimulationSchema,
            thinkingConfig: { thinkingLevel: level },
          },
        });
        return resp.text || '';
      };

      let rawJson = '';
      try {
        rawJson = await runGen('gemini-4-hydrogen', ThinkingLevel.LOW);
      } catch (err) {
        const msg = err instanceof Error ? err.message.toLowerCase() : '';
        if (msg.includes('401') || msg.includes('403') || msg.includes('api_key')) {
          throw err;
        }
        rawJson = await runGen('gemini-3.1-flash-lite', ThinkingLevel.MINIMAL);
      }

      if (!rawJson.trim()) {
        throw new Error('Resposta vazia ao sintetizar simulação molecular.');
      }

      const parsed = JSON.parse(rawJson.trim()) as Record<string, unknown>;
      const slug =
        drugName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')
          .replace(/^_+|_+$/g, '') || 'custom';

      const simulation = normalizeCustomSimulation(parsed, slug, target, drugName, true);
      const steps = [
        String(parsed.cellStep1Entry || '').trim(),
        String(parsed.cellStep2Reaction || '').trim(),
        String(parsed.cellStep3Outcome || '').trim(),
      ]
        .filter(Boolean)
        .join(' | ');

      res.json({ simulation, cellBiochemSteps: steps });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Falha ao gerar simulação molecular exclusiva.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/drugs/synthesize', async (req, res) => {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    if (query.length < 2 || query.length > 140) {
      res.status(400).json({ error: 'Informe um nome de fármaco ou código DrugBank válido (2 a 140 caracteres).' });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const sendStage = (payload: Record<string, unknown>) => sendSse(res, 'stage', payload);

    try {
      sendStage({ stage: 'LOOKUP', query, message: `Consultando DrugBank & PubChem para "${query}"...` });
      const lookup = await lookupDrugBankAndPubChem(query);

      sendStage({
        stage: 'STREAMING',
        bytesReceived: 0,
        sourceBadge: lookup.sourceBadge,
        message: `Sintetizando ficha PK/PD e simulação exclusiva via IA (${lookup.sourceBadge})...`,
      });

      const ai = getGeminiClient();
      const systemInstruction = `Você é o motor farmacológico estruturado do PharmaSim, especialista sênior em Farmacologia Clínica, Farmacocinética (PK), Farmacodinâmica (PD) e Bioquímica Hepática.
Sempre integre os dados reais recuperados do DrugBank (https://go.drugbank.com) e PubChem quando fornecidos, classifique corretamente o órgão-alvo em primaryOrgan (${VIRTUAL_ORGANS.join(', ')}) e o layout celular exclusivo em targetCellType (${TARGET_CELL_TYPES.join(', ')}), e gere em exclusiveSimulation uma animação molecular ÚNICA moldada exclusivamente ao alvo, cofator, fluxo celular e etapas deste fármaco (nunca copiando animações de outros fármacos da classe).
Responda exclusivamente no esquema JSON em português técnico preciso e conciso.`;

      const contents = `Extraia e estruture a ficha farmacológica completa e a simulação molecular exclusiva para o fármaco solicitado: "${query}".

${lookup.promptContext}

REQUISITOS OBRIGATÓRIOS PARA PREENCHIMENTO DOS MODELOS DO SIMULADOR:
1. Farmacocinética (PK): F%, Tmax (h), t1/2 (h), Vd (L/70kg), ligação proteica (%), via de depuração e via principal.
2. Farmacodinâmica & Mecanismo de Ação: alvo molecular exato, equação química resumida e efeito celular.
3. Preenchimento dos Layouts Celulares (30 tipos disponíveis): escolha o layout mais adequado em targetCellType e preencha cellStep1Entry (captação/ligação), cellStep2Reaction (reação bioquímica intracelular) e cellStep3Outcome (desfecho na organela).
4. Simulação Exclusiva (exclusiveSimulation): defina targetLabel, cofactorLabel, reactantLabel, pathwayLabel, cellularFlow, interactionMode, moleculeShape e stageLabels próprios deste fármaco.
5. Metabolismo Hepático nos Hepatócitos: vias e equações bioquímicas de Fase I e Fase II, papel em CYP450, metabólitos ativos/tóxicos e proporção renal vs biliar.`;

      let jsonText = '';
      const runStream = async (model: string, level: ThinkingLevel) => {
        let buf = '';
        const stream = await ai.models.generateContentStream({
          model,
          contents,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: drugResponseSchema,
            thinkingConfig: { thinkingLevel: level },
          },
        });
        for await (const chunk of stream) {
          const delta = chunk.text;
          if (delta) {
            buf += delta;
            sendStage({
              stage: 'STREAMING',
              bytesReceived: buf.length,
              sourceBadge: lookup.sourceBadge,
            });
          }
        }
        return buf;
      };

      try {
        jsonText = await runStream('gemini-4-hydrogen', ThinkingLevel.LOW);
      } catch (err) {
        const msg = err instanceof Error ? err.message.toLowerCase() : '';
        if (msg.includes('401') || msg.includes('403') || msg.includes('api_key')) {
          throw err;
        }
        jsonText = await runStream('gemini-3.1-flash-lite', ThinkingLevel.MINIMAL);
      }

      if (!jsonText.trim()) {
        throw new Error('O modelo Gemini retornou uma resposta JSON vazia.');
      }

      const raw = JSON.parse(jsonText.trim()) as Record<string, unknown>;
      const rawName = String(raw.name || query).trim();
      const slug =
        rawName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')
          .replace(/^_+|_+$/g, '') || 'custom_drug';

      const step1 = String(raw.cellStep1Entry || '').trim();
      const step2 = String(raw.cellStep2Reaction || '').trim();
      const step3 = String(raw.cellStep3Outcome || '').trim();
      const combinedSteps = [step1, step2, step3].filter(Boolean).join(' | ');

      const clampInt = (val: unknown, fallback: number, min: number, max: number) => {
        const n = Math.round(Number(val));
        return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
      };
      const clampFloat = (val: unknown, fallback: number, min: number) => {
        const n = Number(val);
        return Number.isFinite(n) ? Math.max(min, n) : fallback;
      };

      const molTarget = String(raw.molecularTarget || 'Alvo molecular específico');
      const customSimulation = normalizeCustomSimulation(
        raw.exclusiveSimulation as Record<string, unknown> | undefined,
        slug,
        molTarget,
        rawName,
        true
      );

      const drug = {
        id: `ai_${slug}_${Date.now() % 100000}`,
        name: rawName,
        drugBankId: String(raw.drugBankId || '').trim() || lookup.drugBankId || 'DrugBank',
        isFeaturedDocDrug: false,
        isAiGenerated: true,
        isManualCustom: false,
        therapeuticArea: THERAPEUTIC_AREAS.includes(String(raw.therapeuticArea))
          ? String(raw.therapeuticArea)
          : 'OUTROS_CLINICOS',
        antimicrobialSubtype: ANTIMICROBIAL_SUBTYPES.includes(String(raw.antimicrobialSubtype))
          ? String(raw.antimicrobialSubtype)
          : 'NONE',
        drugClass: String(raw.drugClass || 'Fármaco Adicionado via IA'),
        primaryOrgan: VIRTUAL_ORGANS.includes(String(raw.primaryOrgan))
          ? String(raw.primaryOrgan)
          : 'FIGADO',
        targetCellType: TARGET_CELL_TYPES.includes(String(raw.targetCellType))
          ? String(raw.targetCellType)
          : 'HEPATOCITO',
        route: String(raw.route || 'VO'),
        bioavailabilityPercent: clampInt(raw.bioavailabilityPercent, 75, 0, 100),
        tmaxHours: clampFloat(raw.tmaxHours, 2.0, 0.05),
        halfLifeHours: clampFloat(raw.halfLifeHours, 8.0, 0.1),
        vdLiters: clampFloat(raw.vdLiters, 60.0, 1.0),
        proteinBindingPercent: clampInt(raw.proteinBindingPercent, 50, 0, 100),
        clearanceRoute: String(raw.clearanceRoute || 'Hepática + Renal'),
        molecularTarget: molTarget,
        mechanismOfAction: String(raw.mechanismOfAction || ''),
        chemicalReaction: String(raw.chemicalReaction || ''),
        cellularEffect: String(raw.cellularEffect || ''),
        phase1Pathway: String(raw.phase1Pathway || 'Oxidação CYP450'),
        phase1Reaction: String(raw.phase1Reaction || ''),
        phase2Pathway: String(raw.phase2Pathway || 'Glicuronidação (UGT)'),
        phase2Reaction: String(raw.phase2Reaction || ''),
        cypRole: String(raw.cypRole || 'Substrato CYP'),
        activeMetabolites: String(raw.activeMetabolites || 'Metabólitos polares'),
        biliaryRenalSplit: String(raw.biliaryRenalSplit || '50% Renal / 50% Biliar'),
        clinicalIndications: String(raw.clinicalIndications || ''),
        interactionsAndToxicity: String(raw.interactionsAndToxicity || ''),
        createdAtMillis: Date.now(),
        molecularFormula: String(raw.molecularFormula || '').trim() || lookup.molecularFormula,
        cellBiochemSteps: combinedSteps,
        drugBankSourceNote: lookup.sourceBadge,
        customSimulation,
      };

      sendSse(res, 'complete', { drug });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Falha desconhecida ao sintetizar fármaco.';
      sendSse(res, 'error', { error: message });
    } finally {
      res.end();
    }
  });

  app.post('/api/study/generate-questions', async (req, res) => {
    const rawDemand = typeof req.body?.demand === 'string' ? req.body.demand.trim() : '';
    const requestedCount = Number(req.body?.questionCount);
    const questionCount = Number.isFinite(requestedCount)
      ? Math.min(8, Math.max(2, Math.round(requestedCount)))
      : 4;
    const difficultyRaw = String(req.body?.difficulty || 'RESIDENCIA').toUpperCase();
    const difficultyMap: Record<string, string> = {
      GRADUACAO: 'Graduação em Saúde (foco em mecanismo molecular, receptores e PK básica)',
      RESIDENCIA: 'Residência Médica / Multiprofissional (casos clínicos, conduta, ajustes e pegadinhas)',
      AVANCADO: 'Especialista / Alta Complexidade (interações CYP450, PK/PD avançada e toxicologia)',
    };
    const difficultyLabel = difficultyMap[difficultyRaw] || difficultyMap.RESIDENCIA;

    const rawContextDrugs = Array.isArray(req.body?.contextDrugs)
      ? (req.body.contextDrugs as Array<Record<string, unknown>>).slice(0, 8)
      : [];

    if (rawDemand.length < 3 && rawContextDrugs.length === 0) {
      res.status(400).json({
        error:
          'Descreva sua demanda de estudo (tema, prova, fármaco ou dúvida) ou selecione fármacos de contexto.',
      });
      return;
    }

    try {
      const ai = getGeminiClient();

      const drugContextLines = rawContextDrugs
        .map((d, idx) => {
          const parts = [
            `${idx + 1}. ${String(d.name || 'Fármaco')}`,
            d.drugClass ? `Classe: ${String(d.drugClass)}` : '',
            d.molecularTarget ? `Alvo: ${String(d.molecularTarget)}` : '',
            d.cypRole ? `CYP/Transporte: ${String(d.cypRole)}` : '',
            d.halfLifeHours ? `t1/2: ${String(d.halfLifeHours)}h` : '',
            d.interactionsAndToxicity ? `Interações/Tox: ${String(d.interactionsAndToxicity).slice(0, 180)}` : '',
            d.clinicalPearls ? `Pérola do usuário: ${String(d.clinicalPearls).slice(0, 140)}` : '',
            d.noteContent ? `Nota do usuário: ${String(d.noteContent).slice(0, 180)}` : '',
          ].filter(Boolean);
          return parts.join(' | ');
        })
        .join('\n');

      const systemInstruction = `Você é um preceptor sênior e professor de Farmacologia Clínica do simulador PharmaSim.
Gere questões inéditas de estudo em português brasileiro rigorosamente alinhadas às demandas específicas informadas pelo usuário.
Regras pedagógicas obrigatórias:
- Produza exatamente ${questionCount} questões de múltipla escolha com 4 alternativas (sem colocar "A)", "B)", etc. no texto das opções).
- Varie o índice correto (correctIndex entre 0 e 3) ao longo do bloco, mantendo distratoras clinicamente plausíveis e bem fundamentadas.
- Evite perguntas triviais de decoreba pura quando o usuário pedir raciocínio clínico; conecte farmacocinética (F%, Tmax, t1/2, Vd, ajuste renal/hepático), mecanismo molecular e interações CYP450/PD.
- Se houver notas pessoais ou pérolas do usuário no contexto, explore esses pontos para reforçar a retenção ativa.
- Responda estritamente no formato JSON do esquema.`;

      const contents = `DEMANDA DO USUÁRIO:
${rawDemand || 'Gerar questões de revisão ativa sobre os fármacos selecionados no contexto.'}

NÍVEL ALVO: ${difficultyLabel}
QUANTIDADE EXATA DE QUESTÕES: ${questionCount}

${
  drugContextLines
    ? `FÁRMACOS E ANOTAÇÕES DE CONTEXTO DO USUÁRIO NO PHARMASIM:\n${drugContextLines}`
    : 'FÁRMACOS DE CONTEXTO: Escolha os fármacos clinicamente mais representativos para atender à demanda do usuário.'
}`;

      const runQuizGen = async (model: string, level: ThinkingLevel) => {
        const resp = await ai.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: studyQuizResponseSchema,
            thinkingConfig: { thinkingLevel: level },
          },
        });
        return resp.text || '';
      };

      let rawJson = '';
      try {
        rawJson = await runQuizGen('gemini-4-hydrogen', ThinkingLevel.LOW);
      } catch (err) {
        const msg = err instanceof Error ? err.message.toLowerCase() : '';
        if (
          msg.includes('401') ||
          msg.includes('403') ||
          msg.includes('api_key') ||
          msg.includes('permission_denied')
        ) {
          throw err;
        }
        rawJson = await runQuizGen('gemini-3.1-flash-lite', ThinkingLevel.MINIMAL);
      }

      const cleanedJson = rawJson
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      if (!cleanedJson) {
        throw new Error('O modelo Gemini retornou uma resposta vazia ao gerar as questões.');
      }

      const parsed = JSON.parse(cleanedJson) as {
        deckTitle?: unknown;
        studyFocusSummary?: unknown;
        questions?: Array<Record<string, unknown>>;
      };

      const rawQuestions = Array.isArray(parsed.questions) ? parsed.questions : [];
      if (rawQuestions.length === 0) {
        throw new Error('Nenhuma questão estruturada foi retornada pelo modelo.');
      }

      const cleanOptionPrefix = (opt: unknown) =>
        String(opt || '')
          .trim()
          .replace(/^[A-Da-d]\s*[).:-]\s+/, '');

      const normalizedQuestions = rawQuestions.slice(0, 8).map((q, idx) => {
        const opts = Array.isArray(q.options)
          ? q.options.map(cleanOptionPrefix).filter(Boolean).slice(0, 4)
          : [];
        while (opts.length < 4) {
          opts.push(`Alternativa ${opts.length + 1}`);
        }
        const rawIdx = Math.round(Number(q.correctIndex));
        const correctIndex = Number.isFinite(rawIdx) ? Math.min(3, Math.max(0, rawIdx)) : 0;

        return {
          id: `aiq_${Date.now()}_${idx}`,
          specialty: String(q.specialty || 'Farmacologia Clínica').slice(0, 80),
          difficultyLabel: String(q.difficultyLabel || difficultyRaw).slice(0, 40),
          relatedDrugName: String(q.relatedDrugName || '').slice(0, 80),
          vignette: String(q.vignette || '').trim(),
          question: String(q.question || 'Analise a conduta farmacológica mais adequada:').trim(),
          options: opts,
          correctIndex,
          rationale: String(q.rationale || '').trim(),
          clinicalPearl: String(q.clinicalPearl || '').trim(),
        };
      });

      res.json({
        deck: {
          id: `deck_${Date.now()}`,
          deckTitle: String(parsed.deckTitle || 'Simulado Personalizado IA').slice(0, 120),
          studyFocusSummary: String(
            parsed.studyFocusSummary || rawDemand || 'Questões geradas sob demanda.'
          ).slice(0, 240),
          demandPrompt: rawDemand,
          difficulty: difficultyRaw,
          createdAtMillis: Date.now(),
          questions: normalizedQuestions,
        },
      });
    } catch (err) {
      const rawMessage =
        err instanceof Error ? err.message : 'Falha ao gerar questões de estudo com IA.';
      const lower = rawMessage.toLowerCase();
      if (
        lower.includes('api_key') ||
        lower.includes('permission_denied') ||
        lower.includes('401') ||
        lower.includes('403')
      ) {
        res.status(401).json({
          error:
            'Chave Gemini API ausente ou inválida. Verifique a variável GEMINI_API_KEY em Settings > Secrets.',
        });
        return;
      }
      if (lower.includes('resource_exhausted') || lower.includes('429')) {
        res.status(429).json({
          error: 'Limite temporário de requisições da Gemini API atingido. Tente novamente em instantes.',
        });
        return;
      }
      res.status(500).json({ error: rawMessage });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PharmaSim server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start PharmaSim server:', err);
  process.exit(1);
});

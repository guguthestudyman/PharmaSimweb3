import { COLORS } from "../../components/canvas/canvasPrimitives";
import type {
  CellularFlowType,
  CustomMolecularSimulation,
  DrugEntity,
  InteractionModeType,
  MoleculeShapeType,
} from "../../types/pharma";
import { resolveArea, resolveCellSteps, resolveCellType } from "../../types/pharma";

export type MechanismArchetype =
  | "BACT_DDN_NO_MYCOLIC"
  | "BACT_KATG_INHA_MYCOLIC"
  | "BACT_EMBB_ARABINO"
  | "BACT_PNCA_POA_PH"
  | "BACT_RPOB_RNAP"
  | "BACT_ALR_DDL_PEPTIDO"
  | "BACT_FOLATE_PAS"
  | "BACT_NDH2_ROS"
  | "BACT_GYRASE_DNA"
  | "BACT_PBP_LYSIS"
  | "BACT_RIBOSOME_30S"
  | "BACT_RIBOSOME_50S"
  | "FUNGO_CYP51_HEME"
  | "FUNGO_AMB_PORE"
  | "FUNGO_FKS1_GLUCAN"
  | "VIRUS_TK_CHAIN_TERM"
  | "VIRUS_NEURAMINIDASE_TRAP"
  | "VIRUS_INTEGRASE_MG2"
  | "PROTO_PRIMAQUINE_ROS"
  | "HELMINTO_TUBULIN"
  | "NEURO_GABAA_PAM"
  | "NEURO_FLUMAZENIL_ANTIDOTE"
  | "NEURO_GABAB_VGCC"
  | "NEURO_DOPAMINE_SYNTH_MAOB"
  | "NEURO_DOPAMINE_AGONIST"
  | "NEURO_ACHE_INHIBITOR"
  | "NEURO_PRALIDOXIME_RESCUE"
  | "NEURO_NMDA_BLOCK"
  | "NEURO_SERT_NET"
  | "NEURO_OPIOID_MOR"
  | "NEURO_NALOXONE_ANTIDOTE"
  | "NEURO_NAV_CLAMP"
  | "NEURO_MS_IMMUNE_BBB"
  | "TUMOR_TKI_COVALENT_ATP"
  | "TUMOR_MAB_ADCC"
  | "TUMOR_CHECKPOINT_PD1"
  | "TUMOR_ADC_PAYLOAD"
  | "TUMOR_BITE_CART_SYNAPSE"
  | "TUMOR_CYTOTOXIC_DNA"
  | "TUMOR_GCSF_PROLIFERATION"
  | "CARDIO_CCB_LTYPE"
  | "CARDIO_MUSCARINIC_M2"
  | "CARDIO_GIRK_S1P"
  | "CARDIO_GLUCAGON_AMPC"
  | "CARDIO_DIGOXIN_ATPASE"
  | "CARDIO_FAB_ANTIDIGOXIN"
  | "CARDIO_DOX_ROS_TOPO2"
  | "CARDIO_NAV_TRICYCLIC"
  | "NEFRON_SGLT2_BLOCK"
  | "NEFRON_MEGALIN_AMINOGLYCOSIDE"
  | "NEFRON_LITIO_ENAC"
  | "HEP_PARACETAMOL_NAPQI"
  | "HEP_NAC_GSH_RESCUE"
  | "HEP_ADH_BLOCK"
  | "HEP_VKORC1_CLOT"
  | "HEP_STATIN_LDLR"
  | "HEP_COMT_BLOCK"
  | "HEP_INSULIN_INCRETIN"
  | "HEP_DIRECT_ANTIDOTE"
  | "HEP_CYP_MODULATION"
  | "ENTERO_INCRETIN_GLP1"
  | "ENTERO_SUR1_KATP"
  | "ENTERO_METFORMIN_AMPK"
  | "ENTERO_DDC_PERIPHERAL"
  | "ENTERO_5HT3_BLOCK"
  | "ENTERO_COX1_ACETYL"
  | "BRONC_GR_NFKB"
  | "BRONC_GMCSF_MACROPHAGE"
  | "PANCREAS_BETA_SECRETAGOGUE"
  | "PANCREAS_BETA_KATP_OPENER"
  | "PANCREAS_ALPHA_GLUCAGON_SUPPRESS"
  | "PANCREAS_GAMMA_PP_MODULATION"
  | "VASC_RAAS_AT1_ECA"
  | "VASC_CAV_NO_CGMP"
  | "PLATELET_COX1_P2Y12_GPIIB"
  | "IMMUNE_HISTAMINE_LEUKOTRIENE"
  | "IMMUNE_CALCINEURIN_CD20"
  | "PARIETAL_PPI_H2_BLOCK"
  | "BRONC_SMOOTH_B2_M3"
  | "ADIPOCYTE_PPAR_BETA3"
  | "BONE_OSTEOCLAST_RANKL_FPPS"
  | "THYROID_TPO_TR_MODULATION"
  | "PROSTATE_ALPHA1A_5AR"
  | "BACT_HPYLORI_UREASE"
  | "BACT_CDIFF_WALL_RNAP"
  | "PROTO_GIARDIA_PFOR_ROS"
  | "PROTO_HEME_KINETOPLAST_DHFR"
  | "FUNGO_SQUALENE_EPOXIDASE"
  | "VIRUS_MPRO_NS5B"
  | "HELMINTO_ION_CHANNEL_GUCL_CA"
  | "PITUITARY_D2_GNRH_V2"
  | "PARATHYROID_CASR_VDR"
  | "ADRENAL_CYP11B1_MR_ALPHA"
  | "EXOCRINE_M3_CFTR_ZYMOGEN"
  | "SPLEEN_SYK_CALCINEURIN"
  | "GONADAL_AROMATASE_CYP17_ER";

export interface MechanismVisualProfile {
  drugId: string;
  archetype: MechanismArchetype | string;
  title: string;
  targetLabel: string;
  reactantLabel: string;
  outcomeBanner: string;
  stageLabels: string[];
  accentColor: string;
  secondaryColor: string;
  customSimulation?: CustomMolecularSimulation;
}

export type BacteriaSubtypeId =
  | "GRAM_POSITIVA"
  | "GRAM_NEGATIVA"
  | "MICOBACTERIA"
  | "HELICOBACTER_PYLORI"
  | "CLOSTRIDIOIDES_DIFFICILE"
  | "TREPONEMA_PALLIDUM"
  | "PSEUDOMONAS_AERUGINOSA"
  | "MYCOPLASMA_ATIPICA";

export type ProtozoaSubtypeId =
  | "GIARDIA_LAMBLIA"
  | "PLASMODIUM_FALCIPARUM"
  | "LEISHMANIA_TRYPANOSOMA"
  | "TOXOPLASMA_GONDII";

export type FungusSubtypeId =
  | "LEVEDURA"
  | "FILAMENTOSO"
  | "DIMORFICO_DERMATOFITO";

export type VirusSubtypeId =
  | "HERPESVIRUS"
  | "INFLUENZA_CORONAVIRUS"
  | "RETROVIRUS_HIV"
  | "HEPATITE_HCV";

export type HelminthSubtypeId = "NEMATODEO" | "PLATELMINTO";

export interface SubtypeMeta<T extends string> {
  id: T;
  displayName: string;
  shortDesc: string;
}

export const BACTERIA_SUBTYPES: SubtypeMeta<BacteriaSubtypeId>[] = [
  { id: "GRAM_POSITIVA", displayName: "Gram-Positiva", shortDesc: "Peptidoglicano espesso sem membrana externa (MRSA/Streptococcus)" },
  { id: "GRAM_NEGATIVA", displayName: "Gram-Negativa", shortDesc: "Membrana externa (LPS) + porinas OmpF + periplasma" },
  { id: "MICOBACTERIA", displayName: "Mycobacterium tuberculosis", shortDesc: "Bacilo Álcool-Ácido Resistente (BAAR): ácidos micólicos, Cord Factor, Ddn/F420 & ATP Sintase" },
  { id: "HELICOBACTER_PYLORI", displayName: "Helicobacter pylori", shortDesc: "Bacilo espiralado flagelado + Urease (escudo NH₃)" },
  { id: "CLOSTRIDIOIDES_DIFFICILE", displayName: "Clostridioides difficile", shortDesc: "Anaeróbio formador de endósporos + toxinas TcdA/B" },
  { id: "TREPONEMA_PALLIDUM", displayName: "Treponema pallidum", shortDesc: "Espiroqueta helicoidal com endoflagelos periplasmáticos" },
  { id: "PSEUDOMONAS_AERUGINOSA", displayName: "Pseudomonas aeruginosa", shortDesc: "Biofilme alginato + porina OprD + bomba MexAB" },
  { id: "MYCOPLASMA_ATIPICA", displayName: "Atípica (Mycoplasma)", shortDesc: "Sem parede de peptidoglicano (intrínseca anti-β-lactâmicos)" },
];

export const PROTOZOA_SUBTYPES: SubtypeMeta<ProtozoaSubtypeId>[] = [
  { id: "GIARDIA_LAMBLIA", displayName: "Giardia lamblia", shortDesc: "Trofozoíto binucleado com 8 flagelos, disco ventral & PFOR" },
  { id: "PLASMODIUM_FALCIPARUM", displayName: "Plasmodium falciparum", shortDesc: "Vacúolo digestivo ácido com cristal de hemozoína & Fe²⁺" },
  { id: "LEISHMANIA_TRYPANOSOMA", displayName: "Trypanosoma / Leishmania", shortDesc: "Cinetoplasto (kDNA), membrana ondulante & NTR-I" },
  { id: "TOXOPLASMA_GONDII", displayName: "Toxoplasma gondii", shortDesc: "Taquizoíto falciforme com conoide apical & DHFR" },
];

export const FUNGUS_SUBTYPES: SubtypeMeta<FungusSubtypeId>[] = [
  { id: "LEVEDURA", displayName: "Levedura (Candida)", shortDesc: "Célula ovóide gemulante com parede 1,3-β-glucana" },
  { id: "FILAMENTOSO", displayName: "Filamentoso (Aspergillus)", shortDesc: "Hifa septada ramificada com Spitzenkörper apical" },
  { id: "DIMORFICO_DERMATOFITO", displayName: "Dermatófito (Trichophyton)", shortDesc: "Hifa queratinofílica + via Esqualeno Epoxidase" },
];

export const VIRUS_SUBTYPES: SubtypeMeta<VirusSubtypeId>[] = [
  { id: "HERPESVIRUS", displayName: "Herpesvírus (HSV/VZV)", shortDesc: "Envelope + capsídeo icosaédrico + Timidina Quinase viral" },
  { id: "INFLUENZA_CORONAVIRUS", displayName: "Influenza / SARS-CoV-2", shortDesc: "RNA viral + espículas NA/Spike & Protease Mpro" },
  { id: "RETROVIRUS_HIV", displayName: "Retrovírus (HIV)", shortDesc: "Envelope gp120 + capsídeo cônico + Integrase 2x Mg²⁺" },
  { id: "HEPATITE_HCV", displayName: "Hepatite C (HCV)", shortDesc: "Flavivírus hepatotrópico + RNA Polimerase NS5B" },
];

export const HELMINTH_SUBTYPES: SubtypeMeta<HelminthSubtypeId>[] = [
  { id: "NEMATODEO", displayName: "Nematódeo (Ascaris/Strongyloides)", shortDesc: "Corpo cilíndrico anelado + β-tubulina & canais GluCl" },
  { id: "PLATELMINTO", displayName: "Platelminto (Schistosoma/Taenia)", shortDesc: "Corpo achatado com ventosas & canais Ca²⁺ tegumentares" },
];

export function resolveBacteriaSubtype(drug: DrugEntity | null | undefined): BacteriaSubtypeId {
  if (!drug) return "MICOBACTERIA";
  const primaryText = `${drug.id} ${drug.name} ${drug.drugClass} ${drug.molecularTarget}`.toLowerCase();
  const fullText = `${primaryText} ${drug.clinicalIndications}`.toLowerCase();
  if (primaryText.includes("pylori") || primaryText.includes("urease") || primaryText.includes("bismuto") || primaryText.includes("helicobacter")) {
    return "HELICOBACTER_PYLORI";
  }
  if (primaryText.includes("difficile") || primaryText.includes("fidaxomicin") || primaryText.includes("d-ala-d-ala")) {
    return "CLOSTRIDIOIDES_DIFFICILE";
  }
  if (primaryText.includes("treponema") || primaryText.includes("sífilis") || primaryText.includes("espiroqueta") || primaryText.includes("penicilina_g")) {
    return "TREPONEMA_PALLIDUM";
  }
  if (primaryText.includes("pseudomonas") || primaryText.includes("piperacilina") || primaryText.includes("oprd") || primaryText.includes("biofilme")) {
    return "PSEUDOMONAS_AERUGINOSA";
  }
  if (
    resolveArea(drug).id === "TUBERCULOSE" ||
    fullText.includes("tuberculosis") ||
    fullText.includes("micobacter") ||
    fullText.includes("micólico") ||
    fullText.includes("ddn") ||
    fullText.includes("katg") ||
    fullText.includes("pretomanid") ||
    fullText.includes("bedaquil") ||
    fullText.includes("delamanid") ||
    fullText.includes("isoniazid") ||
    fullText.includes("rifamp") ||
    fullText.includes("etambutol") ||
    fullText.includes("pirazinamida")
  ) {
    return "MICOBACTERIA";
  }
  if (fullText.includes("mycoplasma") || fullText.includes("atípica") || primaryText.includes("azitromicina") || primaryText.includes("doxiciclina")) {
    return "MYCOPLASMA_ATIPICA";
  }
  if (
    fullText.includes("gram-neg") ||
    fullText.includes("porina") ||
    fullText.includes("carbapen") ||
    fullText.includes("cefalosporina") ||
    fullText.includes("fluoroquinolona") ||
    fullText.includes("meropenem") ||
    fullText.includes("ciprofloxacino") ||
    fullText.includes("ceftriaxona")
  ) {
    return "GRAM_NEGATIVA";
  }
  return "GRAM_POSITIVA";
}

export function resolveProtozoaSubtype(drug: DrugEntity | null | undefined): ProtozoaSubtypeId {
  if (!drug) return "GIARDIA_LAMBLIA";
  const text = `${drug.id} ${drug.name} ${drug.molecularTarget} ${drug.clinicalIndications}`.toLowerCase();
  if (text.includes("giardia") || text.includes("pfor") || text.includes("metronidazol") || text.includes("nitazoxanida")) {
    return "GIARDIA_LAMBLIA";
  }
  if (text.includes("trypanosoma") || text.includes("chagas") || text.includes("leishmania") || text.includes("cinetoplasto")) {
    return "LEISHMANIA_TRYPANOSOMA";
  }
  if (text.includes("toxoplasm") || text.includes("pirimetamina")) {
    return "TOXOPLASMA_GONDII";
  }
  return "PLASMODIUM_FALCIPARUM";
}

export function resolveFungusSubtype(drug: DrugEntity | null | undefined): FungusSubtypeId {
  if (!drug) return "LEVEDURA";
  const text = `${drug.id} ${drug.name} ${drug.drugClass} ${drug.molecularTarget} ${drug.clinicalIndications}`.toLowerCase();
  if (text.includes("terbinafina") || text.includes("esqualeno") || text.includes("trichophyton") || text.includes("onicomicose")) {
    return "DIMORFICO_DERMATOFITO";
  }
  if (text.includes("aspergil") || text.includes("mucor") || text.includes("cetoconazol") || text.includes("voriconazol") || text.includes("itraconazol")) {
    return "FILAMENTOSO";
  }
  return "LEVEDURA";
}

export function resolveVirusSubtype(drug: DrugEntity | null | undefined): VirusSubtypeId {
  if (!drug) return "INFLUENZA_CORONAVIRUS";
  const text = `${drug.id} ${drug.name} ${drug.molecularTarget} ${drug.clinicalIndications}`.toLowerCase();
  if (text.includes("sofosbuvir") || text.includes("ns5b") || text.includes("hepatite")) return "HEPATITE_HCV";
  if (text.includes("dolutegravir") || text.includes("integrase") || text.includes("hiv")) return "RETROVIRUS_HIV";
  if (text.includes("oseltamivir") || text.includes("nirmatrelvir") || text.includes("mpro") || text.includes("influenza") || text.includes("covid")) {
    return "INFLUENZA_CORONAVIRUS";
  }
  return "HERPESVIRUS";
}

export function resolveHelminthSubtype(drug: DrugEntity | null | undefined): HelminthSubtypeId {
  if (!drug) return "NEMATODEO";
  const text = `${drug.id} ${drug.name} ${drug.molecularTarget} ${drug.clinicalIndications}`.toLowerCase();
  return text.includes("praziquantel") || text.includes("schistosoma") || text.includes("taenia") || text.includes("platelminto")
    ? "PLATELMINTO"
    : "NEMATODEO";
}

function prof(
  archetype: MechanismArchetype,
  title: string,
  targetLabel: string,
  reactantLabel: string,
  outcomeBanner: string,
  stageLabels: string[],
  accentColor: string = COLORS.ElectricCyan,
  secondaryColor: string = COLORS.AmberEnzyme
): MechanismVisualProfile {
  return {
    drugId: "",
    archetype,
    title,
    targetLabel,
    reactantLabel,
    outcomeBanner,
    stageLabels,
    accentColor,
    secondaryColor,
  };
}

const BY_ID: Record<string, MechanismVisualProfile> = {
  "pretomanid": prof(
    "BACT_DDN_NO_MYCOLIC",
    "Ativação Ddn (F420H₂) -> NO• + Bloqueio Micólico",
    "Ddn / Citocromo c",
    "NO• (Radicais RNS)",
    "COLAPSO MICÓLICO & HIPÓXICO",
    ["1. Difusão BAAR","2. Clivagem Ddn→NO•","3. Morte Bacilar ✓"],
    COLORS.BioEmerald,
    COLORS.CrimsonAlert
  ),
  "zongertinibe": prof(
    "TUMOR_TKI_COVALENT_ATP",
    "Adição de Michael Covalente em HER2 (Cys805)",
    "HER2-Cys805 (ATP)",
    "Ligação Covalente S-C",
    "SILENCIAMENTO MAPK/PI3K → G1",
    ["1. Bolsão HER2","2. Ligação Cys805","3. Apoptose G1 ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "zuranolona": prof(
    "NEURO_GABAA_PAM",
    "Potenciação Neuroesteroidal GABA-A (γ2/δ)",
    "GABA-A (γ2 + δ)",
    "Influxo Cl⁻ (ΔVm -12mV)",
    "HIPERPOLARIZAÇÃO GABAÉRGICA",
    ["1. Sítio Esteroide","2. Abertura Cl⁻","3. Equilíbrio SNC ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "rifampicina": prof(
    "BACT_RPOB_RNAP",
    "Bloqueio Estérico da RNA Polimerase (rpoB)",
    "RNAP Subunidade β",
    "Parada mRNA (2-3 nt)",
    "TRANSCRIÇÃO BACTERIANA BLOQUEADA",
    ["1. Entrada BAAR","2. Bloqueio rpoB","3. Sem mRNA ✓"],
    COLORS.AmberEnzyme,
    COLORS.CrimsonAlert
  ),
  "rifabutina": prof(
    "BACT_RPOB_RNAP",
    "Inibição da RNA Polimerase (rpoB) — Menor CYP3A4",
    "RNAP Subunidade β",
    "Bloqueio Nascente",
    "TRANSCRIÇÃO INIBIDA (BAIXO CYP)",
    ["1. Captação MAC/TB","2. Trava rpoB","3. Morte Bacilar ✓"],
    COLORS.AmberEnzyme,
    COLORS.ElectricCyan
  ),
  "rifapentina": prof(
    "BACT_RPOB_RNAP",
    "Inibição Prolongada da RNA Polimerase (rpoB)",
    "RNAP Subunidade β",
    "Bloqueio RNAP Longa t½",
    "ESTERILIZAÇÃO LATENTE TB",
    ["1. Entrada Bacilar","2. Complexo rpoB","3. Sem mRNA ✓"],
    COLORS.AmberEnzyme,
    COLORS.BioEmerald
  ),
  "isoniazida": prof(
    "BACT_KATG_INHA_MYCOLIC",
    "Ativação KatG -> Aducto InhA-NAD",
    "KatG -> InhA",
    "Radical Isonicotinoil",
    "PAREDE DE ÁC. MICÓLICO DESTRUÍDA",
    ["1. Pró-fármaco","2. KatG→InhA-NAD","3. Lise Micólica ✓"],
    COLORS.BioEmerald,
    COLORS.AmberEnzyme
  ),
  "etionamida": prof(
    "BACT_KATG_INHA_MYCOLIC",
    "Ativação EthA -> Inibição InhA",
    "EthA -> InhA",
    "Aducto NAD+",
    "BIOSSÍNTESE MICÓLICA INTERROMPIDA",
    ["1. Entrada","2. EthA→InhA","3. Colapso Parede ✓"],
    COLORS.BioEmerald,
    COLORS.AmberEnzyme
  ),
  "tioacetazona": prof(
    "BACT_KATG_INHA_MYCOLIC",
    "Ativação EthA -> Bloqueio Ciclopropanação (MmaA2)",
    "EthA -> MmaA2/HAD",
    "Sulfóxido Reativo",
    "MATURAÇÃO MICÓLICA BLOQUEADA",
    ["1. Entrada","2. EthA→MmaA2","3. Fragilidade BAAR ✓"],
    COLORS.AmberEnzyme,
    COLORS.BioEmerald
  ),
  "pirazinamida": prof(
    "BACT_PNCA_POA_PH",
    "Hidrólise PncA -> Acidificação ΔpH por POA⁻",
    "PncA -> RpsA / ΔpH",
    "Influxo H⁺ (Acidose)",
    "COLAPSO ENERGÉTICO & ΔpH",
    ["1. Conversão PncA","2. Acidose POA⁻/H⁺","3. Colapso ATP ✓"],
    COLORS.CrimsonAlert,
    COLORS.AmberEnzyme
  ),
  "morfazinamida": prof(
    "BACT_PNCA_POA_PH",
    "Pró-fármaco POA -> Acidificação Intracelular",
    "PncA / POA⁻",
    "Prótons H⁺",
    "ACIDOSE INTRACELULAR BACILAR",
    ["1. Hidrólise→POA","2. Queda ΔpH","3. Morte Persistente ✓"],
    COLORS.CrimsonAlert,
    COLORS.AmberEnzyme
  ),
  "etambutol": prof(
    "BACT_EMBB_ARABINO",
    "Inibição EmbA/B/C da Arabinogalactana",
    "EmbB Transmembrana",
    "Âncora Arabinana",
    "DESPRENDIMENTO DA CAMADA MICÓLICA",
    ["1. Alvo EmbB","2. Corte Arabinana","3. Ruptura Parede ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "estreptomicina": prof(
    "BACT_RIBOSOME_30S",
    "Erro de Leitura na Subunidade 30S (S12)",
    "Ribossomo 30S (S12)",
    "Peptídeo Defeituoso",
    "TRADUÇÃO ABERRANTE & MEMBRANA",
    ["1. Ligação 30S","2. Erro Códon mRNA","3. Proteólise Letal ✓"],
    COLORS.BioEmerald,
    COLORS.CrimsonAlert
  ),
  "kanamicina": prof(
    "BACT_RIBOSOME_30S",
    "Erro de Leitura no Sítio A (16S rRNA 30S)",
    "Ribossomo 30S (16S)",
    "Peptídeos Truncados",
    "COLAPSO PROTÉICO BACTERIANO",
    ["1. Entrada Ativa","2. Trava 30S","3. Morte Bacilar ✓"],
    COLORS.BioEmerald,
    COLORS.CrimsonAlert
  ),
  "doxiciclina": prof(
    "BACT_RIBOSOME_30S",
    "Bloqueio aa-tRNA no Sítio A da Subunidade 30S",
    "30S (Sítio A)",
    "Bloqueio aa-tRNA",
    "SÍNTESE PROTEICA INTERROMPIDA",
    ["1. Quelato Mg²⁺","2. Ocupa Sítio A","3. Parada Tradução ✓"],
    COLORS.AmberEnzyme,
    COLORS.ElectricCyan
  ),
  "azitromicina": prof(
    "BACT_RIBOSOME_50S",
    "Obstrução do Túnel Peptídico 50S (A2058)",
    "Subunidade 50S",
    "Túnel Bloqueado",
    "PARADA DO ALONGAMENTO PEPTÍDICO",
    ["1. Entrada Fagócito","2. Trava Túnel 50S","3. Bloqueio Síntese ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "capreomicina": prof(
    "BACT_RIBOSOME_50S",
    "Trava da Ponte Inter-subunidades 70S (TlyA)",
    "Ponte 30S-50S",
    "Congela Translocação",
    "RIBOSSOMO 70S CONGELADO",
    ["1. Alvo TlyA","2. Ponte B2a 70S","3. Morte TB-MDR ✓"],
    COLORS.OncologyViolet,
    COLORS.BioEmerald
  ),
  "viomicina": prof(
    "BACT_RIBOSOME_50S",
    "Inibição da Translocação EF-G na Ponte 70S",
    "Ponte Ribossômica 70S",
    "Bloqueio EF-G",
    "TRADUÇÃO BACTERIANA CONGELADA",
    ["1. Captação","2. Bloqueio EF-G","3. Morte Bacilar ✓"],
    COLORS.OncologyViolet,
    COLORS.AmberEnzyme
  ),
  "cicloserina": prof(
    "BACT_ALR_DDL_PEPTIDO",
    "Análogo D-Ala: Bloqueio Alr & Ddl",
    "Alr & Ddl Ligase",
    "Sem D-Ala-D-Ala",
    "FALHA NA SÍNTESE DE PEPTIDOGLICANO",
    ["1. Transporte CycA","2. Inibe Alr/Ddl","3. Ruptura Parede ✓"],
    COLORS.AmberEnzyme,
    COLORS.CrimsonAlert
  ),
  "terizidona": prof(
    "BACT_ALR_DDL_PEPTIDO",
    "Pró-fármaco Dual de Cicloserina (Alr/Ddl)",
    "Alr & Ddl Ligase",
    "Dímero D-Ala Bloq.",
    "COLAPSO DO PEPTIDOGLICANO",
    ["1. Liberação Cyc","2. Inibe Ddl","3. Lise Celular ✓"],
    COLORS.AmberEnzyme,
    COLORS.CrimsonAlert
  ),
  "pas": prof(
    "BACT_FOLATE_PAS",
    "Competição PABA -> Bloqueio Folato (DHPS/DHFR)",
    "DHPS & DHFR",
    "Depleção THF",
    "BLOQUEIO DE TIMIDILATO & DNA",
    ["1. Entra como PABA","2. Trava DHFR","3. Sem Síntese DNA ✓"],
    COLORS.OncologyViolet,
    COLORS.AmberEnzyme
  ),
  "clofazimina": prof(
    "BACT_NDH2_ROS",
    "Ciclo Redox NDH-2 -> Explosão de ROS",
    "NDH-2 Respiratória",
    "O₂•⁻ / H₂O₂",
    "ESTRESSE OXIDATIVO & DESPOLARIZAÇÃO",
    ["1. Acúmulo Lipídico","2. Sequestro NDH-2","3. Morte por ROS ✓"],
    COLORS.CrimsonAlert,
    COLORS.AmberEnzyme
  ),
  "ofloxacino": prof(
    "BACT_GYRASE_DNA",
    "Complexo Ternário DNA Girase + Quebra Fita Dupla",
    "DNA Girase (GyrA)",
    "Quebras DSB no DNA",
    "FRAGMENTAÇÃO CROMOSSÔMICA LETAL",
    ["1. Via Porinas","2. Grampo GyrA-DNA","3. Quebra DNA ✓"],
    COLORS.OncologyViolet,
    COLORS.CrimsonAlert
  ),
  "levofloxacino": prof(
    "BACT_GYRASE_DNA",
    "Envenenamento S-Isômero de DNA Girase / Topo IV",
    "GyrA & ParC (Topo IV)",
    "Clivagem Irreversível",
    "FRAGMENTAÇÃO DO DNA BACILAR",
    ["1. Captação","2. Complexo GyrA-DNA","3. Lise DNA ✓"],
    COLORS.OncologyViolet,
    COLORS.CrimsonAlert
  ),
  "moxifloxacino": prof(
    "BACT_GYRASE_DNA",
    "Bloqueio Dual DNA Girase & Topoisomerase IV",
    "GyrA + Topo IV",
    "Quebras Fita Dupla",
    "CLIVAGEM CROMOSSÔMICA BACTERICIDA",
    ["1. Penetração Alta","2. Trava Dual GyrA/IV","3. Fragmentação ✓"],
    COLORS.OncologyViolet,
    COLORS.CrimsonAlert
  ),
  "gatifloxacino": prof(
    "BACT_GYRASE_DNA",
    "Estabilização do Complexo Girase-DNA (DSB)",
    "GyrA & Topo IV",
    "Bloqueio Religação",
    "RUPTURA DO CROMOSSOMO BACTERIANO",
    ["1. Entrada","2. Clivagem GyrA","3. Morte Bacilar ✓"],
    COLORS.OncologyViolet,
    COLORS.CrimsonAlert
  ),
  "ciprofloxacino": prof(
    "BACT_GYRASE_DNA",
    "Trava de GyrA em Gram-Negativos (OmpF)",
    "Porinas + DNA Girase",
    "Quebras DSB DNA",
    "MORTE BACTERIANA RÁPIDA",
    ["1. Porinas OmpF","2. Grampo GyrA-DNA","3. Fragmentação ✓"],
    COLORS.ElectricCyan,
    COLORS.CrimsonAlert
  ),
  "amoxicilina": prof(
    "BACT_PBP_LYSIS",
    "Acilação Irreversível das PBPs (Ser-OH)",
    "PBP Transpeptidase",
    "Éster Peniciloil",
    "LISE OSMÓTICA GRAM (+)",
    ["1. Anel β-Lactâmico","2. Acilação PBP","3. Burst Osmótico ✓"],
    COLORS.OncologyViolet,
    COLORS.BioEmerald
  ),
  "ceftriaxona": prof(
    "BACT_PBP_LYSIS",
    "Acilação PBP1a/2/3 & Ativação de Autolisinas",
    "PBP1a / PBP2 / PBP3",
    "Autolisinas Ativadas",
    "RUPTURA DA PAREDE & LISE",
    ["1. Penetração SNC","2. Complexo PBP","3. Lise Osmótica ✓"],
    COLORS.ElectricCyan,
    COLORS.CrimsonAlert
  ),
  "meropenem": prof(
    "BACT_PBP_LYSIS",
    "Passagem Porina OmpF + Acilação PBP2/3 (Anti-ESBL)",
    "Porina + PBP2/3",
    "Estável a β-Lactamase",
    "RUPTURA DO ENVOLTÓRIO GRAM (-)",
    ["1. Porina OmpF","2. Acila PBP2/3","3. Lise Periplasma ✓"],
    COLORS.CrimsonAlert,
    COLORS.BioEmerald
  ),
  "fluconazol": prof(
    "FUNGO_CYP51_HEME",
    "Coordenação N-4 ao Ferro Heme da CYP51",
    "CYP51 (Lanosterol)",
    "Depleção Ergosterol",
    "MEMBRANA FÚNGICA INSTÁVEL",
    ["1. Difusão REL","2. Trava Fe-CYP51","3. Sem Ergosterol ✓"],
    COLORS.AmberEnzyme,
    COLORS.BioEmerald
  ),
  "cetoconazol": prof(
    "FUNGO_CYP51_HEME",
    "Quelação Imidazólica do Heme CYP51 em Hifas",
    "CYP51 + Esteroides",
    "Acúmulo Lanosterol",
    "PARADA DO CRESCIMENTO HIFAL",
    ["1. Captação Hifal","2. Trava CYP51-Fe","3. Ruptura Membrana ✓"],
    COLORS.AmberEnzyme,
    COLORS.CrimsonAlert
  ),
  "anfotericina_b": prof(
    "FUNGO_AMB_PORE",
    "Montagem de Poro Poliênico em Ergosterol",
    "Ergosterol Membrana",
    "Efluxo K⁺ / Mg²⁺",
    "PERDA ELETROLÍTICA & LISE FÚNGICA",
    ["1. Liga Ergosterol","2. Poro Octamérico","3. Efluxo Letal K⁺ ✓"],
    COLORS.CrimsonAlert,
    COLORS.AmberEnzyme
  ),
  "caspofungina": prof(
    "FUNGO_FKS1_GLUCAN",
    "Inibição Fks1 da Síntese de 1,3-β-D-Glucana",
    "1,3-β-Glucana Sintase",
    "Fibrilas Rompidas",
    "EXPLOSÃO OSMÓTICA DA PAREDE",
    ["1. Alvo Fks1","2. Corte β-Glucana","3. Lise Fúngica ✓"],
    COLORS.BioEmerald,
    COLORS.AmberEnzyme
  ),
  "aciclovir": prof(
    "VIRUS_TK_CHAIN_TERM",
    "Trifosforilação Viral (TK) & Terminação de Cadeia",
    "TK Viral + DNA Pol",
    "ACV-TP (Sem 3'-OH)",
    "CADEIA DE DNA VIRAL TERMINADA",
    ["1. Fosforilação TK","2. Incorpora ACV-TP","3. Fim da Fita DNA ✓"],
    COLORS.ElectricCyan,
    COLORS.CrimsonAlert
  ),
  "valaciclovir": prof(
    "VIRUS_TK_CHAIN_TERM",
    "Pró-fármaco L-Valil -> Terminador ACV-TP",
    "PEPT1 -> TK + DNA Pol",
    "ACV-TP Terminal",
    "BLOQUEIO DA REPLICAÇÃO HERPÉTICA",
    ["1. Conversão->ACV","2. Ativação TK","3. Cadeia Quebrada ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "oseltamivir": prof(
    "VIRUS_NEURAMINIDASE_TRAP",
    "Bloqueio da Neuraminidase (Ácido Siálico)",
    "Neuraminidase (NA)",
    "Vírus Preso na Célula",
    "BROTAMENTO & DISSEMINAÇÃO BLOQUEADOS",
    ["1. Carboxilato Ativo","2. Trava Espícula NA","3. Vírus Retido ✓"],
    COLORS.AmberEnzyme,
    COLORS.BioEmerald
  ),
  "dolutegravir": prof(
    "VIRUS_INTEGRASE_MG2",
    "Quelação Dual de 2 Íons Mg²⁺ na Integrase HIV",
    "Integrase (2x Mg²⁺)",
    "Garras Quelantes",
    "INTEGRAÇÃO AO DNA HOSPEDEIRO BLOQUEADA",
    ["1. Sítio Intassoma","2. Quela 2x Mg²⁺","3. Sem Provírus HIV ✓"],
    COLORS.OncologyViolet,
    COLORS.BioEmerald
  ),
  "primaquina": prof(
    "PROTO_PRIMAQUINE_ROS",
    "Ciclo Redox CYP2D6 -> O₂•⁻/H₂O₂ Letal ao Hipnozoíto",
    "Mitocôndria Hepática",
    "5-OH-Primaquina + ROS",
    "COLAPSO DO HIPNOZOÍTO & GAMETÓCITO",
    ["1. Bioativação 2D6","2. Surto H₂O₂","3. Lise Parasitária ✓"],
    COLORS.CrimsonAlert,
    COLORS.BioEmerald
  ),
  "albendazol": prof(
    "HELMINTO_TUBULIN",
    "Ligação à β-Tubulina -> Despolimerização & Depleção ATP",
    "β-Tubulina (Colchicina)",
    "Corte de Microtúbulos",
    "PARALISIA FLÁCIDA & MORTE HELMÍNTICA",
    ["1. Sulfóxido Ativo","2. Quebra Tubulina","3. Paralisia & Sem ATP ✓"],
    COLORS.BioEmerald,
    COLORS.AmberEnzyme
  ),
  "clonazepam": prof(
    "NEURO_GABAA_PAM",
    "Modulador BZD GABA-A (↑ Frequência Abertura Cl⁻)",
    "GABA-A (Sítio α/γ2)",
    "Influxo Rápido Cl⁻",
    "SUPRESSÃO DE DESCARGAS EPILÉPTICAS",
    ["1. Bolsão BZD α/γ2","2. Pulsos Cl⁻","3. Hiperpolarização ✓"],
    COLORS.ElectricCyan,
    COLORS.NeuralIndigo
  ),
  "diazepam": prof(
    "NEURO_GABAA_PAM",
    "Entrada Rápida BHE -> GABA-A Cl⁻ no Status Epiléptico",
    "GABA-A (Sítio α/γ2)",
    "Corrente Inibitória Cl⁻",
    "CESSAÇÃO DA CRISE CONVULSIVA",
    ["1. Lipofilia BHE","2. Abre Canal Cl⁻","3. Estabilização ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "flumazenil": prof(
    "NEURO_FLUMAZENIL_ANTIDOTE",
    "Deslocamento Competitivo de Benzodiazepínicos",
    "GABA-A (Sítio BZD)",
    "Expulsa Agonista BZD",
    "REVERSÃO DA SEDAÇÃO & DEPRESSÃO",
    ["1. Alta Afinidade α/γ","2. Desloca BZD","3. Despertar SNC ✓"],
    COLORS.AmberEnzyme,
    COLORS.BioEmerald
  ),
  "baclofeno": prof(
    "NEURO_GABAB_VGCC",
    "Agonista GABA-B (Gi): ↓ Ca²⁺ Pré + ↑ K⁺ Pós",
    "GABA-B Pré/Pós",
    "Bloqueio Ca²⁺ / Saída K⁺",
    "RELAXAMENTO DA ESPASTICIDADE MEDULAR",
    ["1. Liga GABA-B","2. Fecha Ca²⁺ / Abre K⁺","3. Reduz Tônus ✓"],
    COLORS.NeuralIndigo,
    COLORS.BioEmerald
  ),
  "gabapentina": prof(
    "NEURO_GABAB_VGCC",
    "Bloqueio α2δ de Canais Ca²⁺ Pré-Sinápticos",
    "Subunidade α2δ (VGCC)",
    "Retém Vesículas Glu",
    "SILENCIAMENTO DA DOR NEUROPÁTICA",
    ["1. Transporte LAT1","2. Trava α2δ Ca²⁺","3. Sem Glutamato ✓"],
    COLORS.ElectricCyan,
    COLORS.AmberEnzyme
  ),
  "levodopa": prof(
    "NEURO_DOPAMINE_SYNTH_MAOB",
    "Transporte LAT1 -> AADC -> Reposição Dopaminérgica",
    "AADC Pré-Sináptica",
    "L-DOPA → Dopamina",
    "RESTAURAÇÃO DO TÔNUS ESTRIATAL D1/D2",
    ["1. Cruza BHE (LAT1)","2. Descarboxila→DA","3. Ativa Estriado ✓"],
    COLORS.BioEmerald,
    COLORS.AmberEnzyme
  ),
  "selegilina": prof(
    "NEURO_DOPAMINE_SYNTH_MAOB",
    "Inibição Irreversível Suicida da MAO-B (FAD)",
    "MAO-B Mitocondrial",
    "Bloqueio Catabolismo DA",
    "MAIOR VIDA ÚTIL DA DOPAMINA SINÁPTICA",
    ["1. Propargil-FAD","2. Trava MAO-B","3. Acúmulo de DA ✓"],
    COLORS.AmberEnzyme,
    COLORS.BioEmerald
  ),
  "rasagilina": prof(
    "NEURO_DOPAMINE_SYNTH_MAOB",
    "Inibição Seletiva de 2ª Geração da MAO-B (Sem Anfetamina)",
    "MAO-B (Covalente)",
    "Preserva Dopamina",
    "ESTIMULAÇÃO DOPAMINÉRGICA SUAVE",
    ["1. Aminoindano","2. Inibe MAO-B","3. Tônus DA Estável ✓"],
    COLORS.AmberEnzyme,
    COLORS.ElectricCyan
  ),
  "pramipexol": prof(
    "NEURO_DOPAMINE_AGONIST",
    "Agonista Direto D2/D3 Pós-Sináptico (Gi)",
    "Receptores D2 / D3",
    "Dispensa AADC Pré",
    "CONTROLE MOTOR DIRETO NO PARKINSON",
    ["1. Ligação D3/D2","2. Sinal Gi / ↓AMPc","3. Resposta Motora ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "ropinirol": prof(
    "NEURO_DOPAMINE_AGONIST",
    "Agonista Não-Ergolínico Seletivo D2/D3",
    "Receptores D2 / D3",
    "Ativação Pós-Sináptica",
    "ESTÍMULO ESTRIATAL CONTÍNUO",
    ["1. Sítio D2/D3","2. Ativa Proteína Gi","3. Controle Motor ✓"],
    COLORS.ElectricCyan,
    COLORS.NeuralIndigo
  ),
  "rotigotina": prof(
    "NEURO_DOPAMINE_AGONIST",
    "Liberação Transdérmica 24h em Receptores D1-D5",
    "D3 / D2 / D1 Pós",
    "Estímulo Tônico 24h",
    "REDUÇÃO DAS FLUTUAÇÕES OFF",
    ["1. Adesivo Contínuo","2. Ocupação D2/D3","3. Estabilidade Motora ✓"],
    COLORS.BioEmerald,
    COLORS.ElectricCyan
  ),
  "bromocriptina": prof(
    "NEURO_DOPAMINE_AGONIST",
    "Agonista Ergolínico D2 (Parkinson & Prolactinoma)",
    "Receptor D2 (Gi)",
    "Inibe Adenilil Ciclase",
    "CONTROLE MOTOR & SUPRESSÃO PRL",
    ["1. Núcleo Ergot","2. Ativa D2 (Gi)","3. ↓ PRL / + Motor ✓"],
    COLORS.OncologyViolet,
    COLORS.AmberEnzyme
  ),
  "apomorfina": prof(
    "NEURO_DOPAMINE_AGONIST",
    "Agonista Potente D1/D2 de Resgate Rápido (SC)",
    "D1 + D2 Pós-Sináptico",
    "Início em 5-15 min",
    "RESGATE IMEDIATO DE EPISÓDIO OFF",
    ["1. Absorção SC","2. Acopla D1/D2","3. Reversão OFF ✓"],
    COLORS.CrimsonAlert,
    COLORS.BioEmerald
  ),
  "donepezila": prof(
    "NEURO_ACHE_INHIBITOR",
    "Inibição Reversível da Acetilcolinesterase (AChE)",
    "AChE Sináptica",
    "Acúmulo de ACh",
    "REFORÇO COLINÉRGICO CORTICAL (M1/nAChR)",
    ["1. Trava Sítio AChE","2. ↑ Acetilcolina","3. Ativa Pós-Sinapse ✓"],
    COLORS.BioEmerald,
    COLORS.ElectricCyan
  ),
  "rivastigmina": prof(
    "NEURO_ACHE_INHIBITOR",
    "Inibição Pseudo-Irreversível Dual AChE + BuChE",
    "AChE + BuChE",
    "Carbamoilação Enzima",
    "PRESERVAÇÃO DE ACh CORTICAL & SUBCORTICAL",
    ["1. Transdérmica/VO","2. Carbamoila AChE/Bu","3. Sinal ACh Sustentado ✓"],
    COLORS.BioEmerald,
    COLORS.AmberEnzyme
  ),
  "galantamina": prof(
    "NEURO_ACHE_INHIBITOR",
    "Inibição AChE + Modulação Alostérica α7-nAChR",
    "AChE + α7-nAChR",
    "↑ ACh + Sensibiliza nAChR",
    "DUPLO REFORÇO SINÁPTICO NA MEMÓRIA",
    ["1. Inibe AChE","2. Potencia α7-nAChR","3. Plasticidade ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "pralidoxima": prof(
    "NEURO_PRALIDOXIME_RESCUE",
    "Nucleófilo Oxima: Remove Organofosforado da AChE",
    "AChE-PO(OR)₂",
    "Forma Fosforil-Oxima",
    "AChE REATIVADA ANTES DO ENVELHECIMENTO",
    ["1. Ataque Oxima =NOH","2. Arranca Fosfato","3. AChE Restaurada ✓"],
    COLORS.AmberEnzyme,
    COLORS.BioEmerald
  ),
  "memantina": prof(
    "NEURO_NMDA_BLOCK",
    "Bloqueio Aberto Dependente de Voltagem (NMDA)",
    "Canal NMDA (Glutamato)",
    "Bloqueia Ca²⁺ Tóxico",
    "NEUROPROTEÇÃO SEM BLOQUEAR LTP FISIOLÓGICO",
    ["1. Poro NMDA Aberto","2. Plugue Tipo-Mg²⁺","3. Corta Excitotoxidade ✓"],
    COLORS.OncologyViolet,
    COLORS.ElectricCyan
  ),
  "amantadina": prof(
    "NEURO_NMDA_BLOCK",
    "Antagonista Fraco NMDA + Liberação Dopamina",
    "NMDA + Efluxo DA",
    "Modula Ca²⁺ / ↑ DA",
    "REDUÇÃO DE DISCINESIAS & FADIGA EM",
    ["1. Entra no Canal NMDA","2. Modula Glutamato","3. Menos Discinesia ✓"],
    COLORS.ElectricCyan,
    COLORS.AmberEnzyme
  ),
  "sertralina": prof(
    "NEURO_SERT_NET",
    "Inibição Seletiva SERT (↑ 5-HT Sináptica)",
    "Transportador SERT",
    "Bloqueio Recaptação 5-HT",
    "NEUROPLASTICIDADE & EQUILÍBRIO SEROTONINÉRGICO",
    ["1. Bloqueia SERT","2. ↑ 5-HT na Fenda","3. Adaptação 5-HT1A ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "tramadol": prof(
    "NEURO_SERT_NET",
    "Dual: Agonista MOR (O-Desmetil M1) + SERT/NET",
    "MOR (M1) + SERT/NET",
    "Analgesia Descendente",
    "MODULAÇÃO MULTIMODAL DA DOR",
    ["1. O-Desmetil CYP2D6","2. MOR + Bloq SERT/NET","3. Analgesia Espinhal ✓"],
    COLORS.AmberEnzyme,
    COLORS.OncologyViolet
  ),
  "morfina": prof(
    "NEURO_OPIOID_MOR",
    "Agonista μ-Opioide (Gi): ↓ Ca²⁺ Pré & ↑ K⁺ Pós",
    "Receptor MOR (Gi/o)",
    "Efluxo K⁺ / ↓ Subst. P",
    "ANALGESIA POTENTE SUPRA & ESPINHAL",
    ["1. Acopla MOR (Gi)","2. ↓Ca²⁺ Pré + ↑K⁺ Pós","3. Bloqueio Dor ✓"],
    COLORS.OncologyViolet,
    COLORS.ElectricCyan
  ),
  "naloxona": prof(
    "NEURO_NALOXONE_ANTIDOTE",
    "Antagonista Competitivo Puro μ-Opioide (Resgate)",
    "Receptor MOR (Sítio μ)",
    "Expulsa Opioide",
    "RESTAURAÇÃO IMEDIATA DO DRIVE RESPIRATÓRIO",
    ["1. Afinidade μ > Morfina","2. Desloca Opioide","3. Ventilação Retoma ✓"],
    COLORS.CrimsonAlert,
    COLORS.BioEmerald
  ),
  "carbamazepina": prof(
    "NEURO_NAV_CLAMP",
    "Estabilização do Estado Inativado de Canais Nav",
    "Canal Nav (Estado Inat.)",
    "Corta Disparos Na⁺",
    "SUPRESSÃO DE FOCOS EPILÉPTICOS & TRIGÊMEO",
    ["1. Nav Recém-Aberto","2. Trava Estado Inat.","3. Cessa Trem de Picos ✓"],
    COLORS.AmberEnzyme,
    COLORS.CrimsonAlert
  ),
  "fenitoina": prof(
    "NEURO_NAV_CLAMP",
    "Bloqueio Uso-Dependente de Nav (Cinética Ordem 0)",
    "Canal Nav (Poro Interno)",
    "Bloqueio Influxo Na⁺",
    "CONTENÇÃO DE DESCARGAS DE ALTA FREQUÊNCIA",
    ["1. Alta Frequência","2. Retarda Recuperação Nav","3. Foco Estabilizado ✓"],
    COLORS.AmberEnzyme,
    COLORS.ElectricCyan
  ),
  "interferona_beta": prof(
    "NEURO_MS_IMMUNE_BBB",
    "IFNAR1/2 JAK-STAT: Reduz MMP-9 & Sela a BHE",
    "BHE + IFNAR1/2",
    "↓ MMP-9 / ↑ IL-10",
    "PROTEÇÃO DA BHE & BAINHA DE MIELINA",
    ["1. Liga IFNAR1/2","2. ↓ MMP-9 / VLA-4","3. BHE Selada ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "acetato_glatiramer": prof(
    "NEURO_MS_IMMUNE_BBB",
    "Desvio Th1 -> Th2/Treg via MHC-II (Proteção Mielina)",
    "MHC-II APC + Mielina",
    "Células Treg + BDNF",
    "TOLERÂNCIA IMUNE À PROTEÍNA BÁSICA DA MIELINA",
    ["1. Compete MHC-II","2. Desvio Th2/Treg","3. Mielina Preservada ✓"],
    COLORS.BioEmerald,
    COLORS.NeuralIndigo
  ),
  "erlotinibe": prof(
    "TUMOR_TKI_COVALENT_ATP",
    "Bloqueio Reversível do Bolsão ATP de EGFR (HER1)",
    "EGFR Tirosina Quinase",
    "Compete com ATP",
    "PARADA DE PROLIFERAÇÃO & APOPTOSE",
    ["1. Bolsão ATP EGFR","2. Corta Autofosforilação","3. Parada G1 ✓"],
    COLORS.ElectricCyan,
    COLORS.AmberEnzyme
  ),
  "imatinibe": prof(
    "TUMOR_TKI_COVALENT_ATP",
    "Trava Conformacional DFG-out em BCR-ABL / c-KIT",
    "BCR-ABL (t9;22)",
    "Impede Fosforilação",
    "APOPTOSE DE CLONES LMC Ph+",
    ["1. Alvo BCR-ABL","2. Trava DFG-out","3. Remissão Clonal ✓"],
    COLORS.AmberEnzyme,
    COLORS.BioEmerald
  ),
  "trastuzumabe": prof(
    "TUMOR_MAB_ADCC",
    "Bloqueio HER2 (IV) + Citotoxicidade NK (ADCC)",
    "HER2 Extracelular",
    "Célula NK (FcγRIIIa)",
    "LISE TUMORAL POR PERFORINA/GRANZIMA",
    ["1. IgG1 liga HER2","2. Recruta Célula NK","3. Lise ADCC ✓"],
    COLORS.OncologyViolet,
    COLORS.BioEmerald
  ),
  "nivolumabe": prof(
    "TUMOR_CHECKPOINT_PD1",
    "Bloqueio PD-1 Reativando Linfócito T CD8⁺",
    "PD-1 / PD-L1",
    "Libera Freio T CD8⁺",
    "ATAQUE CITOTÓXICO IMUNOMEDIADO",
    ["1. Anti-PD-1 liga T","2. Rompe PD-1/PD-L1","3. T CD8⁺ Destrói Tumor ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "pembrolizumabe": prof(
    "TUMOR_CHECKPOINT_PD1",
    "Desbloqueio PD-1 de Alta Afinidade para T CD8⁺",
    "Eixo PD-1 / PD-L1",
    "Restaura T CD8⁺",
    "SINAPSE CITOTÓXICA ANTI-TUMORAL",
    ["1. Ocupa PD-1","2. Reativa T Efetora","3. Citólise Tumoral ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "ipilimumabe": prof(
    "TUMOR_CHECKPOINT_PD1",
    "Bloqueio CTLA-4 (CD28 Livre para Priming T)",
    "CTLA-4 / B7 (CD80)",
    "Expansão Clonal T",
    "RECRUTAMENTO DE LINFÓCITOS ANTI-TUMOR",
    ["1. Bloqueia CTLA-4","2. Coestímulo CD28-B7","3. Ataque T CD8⁺ ✓"],
    COLORS.AmberEnzyme,
    COLORS.BioEmerald
  ),
  "trastuzumabe_entansina": prof(
    "TUMOR_ADC_PAYLOAD",
    "Endocitose HER2 -> Clivagem Lisossomal -> DM1",
    "HER2 -> Lisossomo",
    "Payload DM1 (Tubulina)",
    "COLAPSO MITÓTICO & APOPTOSE SELETIVA",
    ["1. Endocitose HER2","2. Clivagem Lisossomo","3. Tubulina Destruída ✓"],
    COLORS.OncologyViolet,
    COLORS.AmberEnzyme
  ),
  "trastuzumabe_deruxtecana": prof(
    "TUMOR_ADC_PAYLOAD",
    "Clivagem Catepsina -> DXd (Topo I + Efeito Bystander)",
    "HER2 -> Catepsina",
    "DXd Inibe Topo I",
    "QUEBRA DE DNA TUMORAL & BYSTANDER",
    ["1. Internalização","2. Clivagem → DXd","3. Quebra DNA + Vizinha ✓"],
    COLORS.OncologyViolet,
    COLORS.CrimsonAlert
  ),
  "brentuximabe_vedotina": prof(
    "TUMOR_ADC_PAYLOAD",
    "Endocitose CD30 -> Liberação de MMAE Anti-Tubulina",
    "CD30 -> Catepsina B",
    "MMAE Rompe Fuso",
    "PARADA EM G2/M & APOPTOSE LINFOMA",
    ["1. Liga CD30","2. Cliva Val-Cit→MMAE","3. Colapso Fuso G2/M ✓"],
    COLORS.AmberEnzyme,
    COLORS.OncologyViolet
  ),
  "blinatumomabe": prof(
    "TUMOR_BITE_CART_SYNAPSE",
    "Ponte Biespecífica BiTE: CD19 (Tumor) ↔ CD3 (T)",
    "CD19 ↔ CD3 (BiTE)",
    "Sinapse Perforina",
    "CITÓLISE DIRECIONADA DE BLASTOS B",
    ["1. Ponte CD19-CD3","2. Ativa Linfócito T","3. Lise por Perforina ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "teclistamabe": prof(
    "TUMOR_BITE_CART_SYNAPSE",
    "Anticorpo Biespecífico BCMA ↔ CD3 no Mieloma",
    "BCMA ↔ CD3",
    "Granzima B / Perforina",
    "DESTRUIÇÃO DE PLASMÓCITOS MALIGNOS",
    ["1. Liga BCMA & CD3","2. Sinapse Citolítica","3. Lise de Mieloma ✓"],
    COLORS.OncologyViolet,
    COLORS.BioEmerald
  ),
  "epcoritamabe": prof(
    "TUMOR_BITE_CART_SYNAPSE",
    "Ponte Biespecífica CD20 ↔ CD3 em Linfoma B",
    "CD20 ↔ CD3",
    "Ativação Policlonal T",
    "DEPLESÃO TUMORAL CD20+ POR PERFORINA",
    ["1. Subcutâneo → Tumor","2. Ponte CD20-CD3","3. Citólise Tumoral ✓"],
    COLORS.ElectricCyan,
    COLORS.OncologyViolet
  ),
  "tisagenlecleucel": prof(
    "TUMOR_BITE_CART_SYNAPSE",
    "Célula CAR-T (4-1BB) contra Antígeno CD19",
    "CAR Anti-CD19 (4-1BB)",
    "Expansão & Citólise",
    "ERRADICAÇÃO PERSISTENTE DE CÉLULAS CD19+",
    ["1. Reconhece CD19","2. Sinal 4-1BB/CD3ζ","3. Lise + Memória T ✓"],
    COLORS.BioEmerald,
    COLORS.ElectricCyan
  ),
  "axicabtagene": prof(
    "TUMOR_BITE_CART_SYNAPSE",
    "Célula CAR-T (CD28) de Explosão Rápida Anti-CD19",
    "CAR Anti-CD19 (CD28)",
    "Perforina & IFN-γ",
    "CITÓLISE ACELERADA EM LINFOMA DIFUSO",
    ["1. Acoplamento CD19","2. Coestímulo CD28","3. Lise Rápida ✓"],
    COLORS.CrimsonAlert,
    COLORS.ElectricCyan
  ),
  "lisocabtagene": prof(
    "TUMOR_BITE_CART_SYNAPSE",
    "CAR-T CD4:CD8 1:1 (4-1BB) Anti-CD19",
    "CAR CD4/CD8 1:1",
    "Sinapse Controlada",
    "CITÓLISE EFICAZ COM MENOR TOXICIDADE",
    ["1. Dose 1:1 CD4/CD8","2. Sinapse Anti-CD19","3. Lise Tumoral ✓"],
    COLORS.BioEmerald,
    COLORS.OncologyViolet
  ),
  "ciclofosfamida": prof(
    "TUMOR_CYTOTOXIC_DNA",
    "Mostarda Fosforamida -> Crosslink N7-Guanina no DNA",
    "DNA Nuclear (N7-G)",
    "Pontes Cruzadas DNA",
    "BLOQUEIO DE REPLICAÇÃO & APOPTOSE",
    ["1. Ativação CYP2B6","2. Mostra Alquila DNA","3. Apoptose Nuclear ✓"],
    COLORS.CrimsonAlert,
    COLORS.OncologyViolet
  ),
  "5_fluorouracil": prof(
    "TUMOR_CYTOTOXIC_DNA",
    "FdUMP + Timidilato Sintase (TYMS) -> Morte Sem Timina",
    "Timidilato Sintase",
    "Complexo Ternário FdUMP",
    "CARÊNCIA DE dTTP & QUEBRA DE DNA",
    ["1. Converte em FdUMP","2. Trava TYMS + Folato","3. Morte Sem Timina ✓"],
    COLORS.OncologyViolet,
    COLORS.AmberEnzyme
  ),
  "metotrexato": prof(
    "TUMOR_CYTOTOXIC_DNA",
    "Inibição 1000x da DHFR -> Depleção de THF",
    "Enzima DHFR",
    "Poliglutamatos MTX",
    "PARADA DE SÍNTESE DE PURINAS & DNA",
    ["1. Captação RFC1","2. Trava DHFR","3. Depleção DNA/Fase S ✓"],
    COLORS.AmberEnzyme,
    COLORS.CrimsonAlert
  ),
  "gcsf": prof(
    "TUMOR_GCSF_PROLIFERATION",
    "Ativação G-CSFR (JAK2/STAT3) na Medula Óssea",
    "Receptor G-CSFR",
    "Maturação Mielóide",
    "EXPANSÃO ACELERADA DE NEUTRÓFILOS",
    ["1. Dimeriza G-CSFR","2. Via JAK2-STAT3","3. Burst Neutrófilos ✓"],
    COLORS.BioEmerald,
    COLORS.ElectricCyan
  ),
  "diltiazem": prof(
    "CARDIO_CCB_LTYPE",
    "Bloqueio de Canal Ca²⁺ Tipo L (Cav1.2) Cardíaco/AV",
    "Canal Cav1.2",
    "↓ Influxo Ca²⁺",
    "CONTROLE DE FC & CONDUÇÃO NÓ AV",
    ["1. Entra no Poro Cav","2. Reduz Ca²⁺ Sistólico","3. Ritmo & PA Estáveis ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "atropina": prof(
    "CARDIO_MUSCARINIC_M2",
    "Antagonismo Muscarínico M2 (Retira Freio Vagal)",
    "Receptor M2 (ACh)",
    "Desbloqueia Nó SA/AV",
    "ELEVAÇÃO IMEDIATA DA FREQUÊNCIA CARDÍACA",
    ["1. Desloca ACh do M2","2. Restaura AMPc SA/AV","3. Taquicardia Resgate ✓"],
    COLORS.BioEmerald,
    COLORS.AmberEnzyme
  ),
  "fingolimode": prof(
    "CARDIO_GIRK_S1P",
    "Agonismo Inicial S1P1 -> Abertura Canal GIRK (K⁺)",
    "S1P1 -> Canal GIRK",
    "Efluxo K⁺ (Bradicardia)",
    "INTERNALIZAÇÃO S1P1 & BLOQUEIO LINFONODO",
    ["1. Fosforilação SPHK2","2. Efluxo K⁺ GIRK","3. Adaptação S1P1 ✓"],
    COLORS.AmberEnzyme,
    COLORS.NeuralIndigo
  ),
  "glucagon": prof(
    "CARDIO_GLUCAGON_AMPC",
    "Bypass de β-Bloqueio via GCGR -> Gs -> ↑ AMPc",
    "Receptor GCGR (Gs)",
    "Disparo AMPc / PKA",
    "RESGATE INOTRÓPICO E CRONOTRÓPICO",
    ["1. Liga GCGR (Sem β1)","2. Aciona AC → ↑AMPc","3. Força & Pulso Voltam ✓"],
    COLORS.BioEmerald,
    COLORS.ElectricCyan
  ),
  "digoxina": prof(
    "CARDIO_DIGOXIN_ATPASE",
    "Inibição Na⁺/K⁺-ATPase -> ↓ NCX -> ↑ Ca²⁺ Reticular",
    "Na⁺/K⁺-ATPase + NCX",
    "↑ Ca²⁺ Sarcoplasmático",
    "INOTROPISMO POSITIVO & TÔNUS VAGAL AV",
    ["1. Bloqueia Na/K-ATPase","2. ↑Na⁺i Freia NCX","3. ↑Contração + ↓FC ✓"],
    COLORS.AmberEnzyme,
    COLORS.ElectricCyan
  ),
  "fab_antidigoxina": prof(
    "CARDIO_FAB_ANTIDIGOXIN",
    "Sequestro 1:1 de Digoxina por Fragmentos Fab",
    "Digoxina-Na⁺/K⁺-ATPase",
    "Complexo Fab Inerte",
    "DESINTOXICAÇÃO & RESTAURAÇÃO DA BOMBA",
    ["1. Infusão Fab","2. Arranca Digoxina","3. Ritmo Sinusal Volta ✓"],
    COLORS.BioEmerald,
    COLORS.ElectricCyan
  ),
  "doxorrubicina": prof(
    "CARDIO_DOX_ROS_TOPO2",
    "Intercalação Topo IIβ + Ciclo Fe²⁺/ROS Cardiotóxico",
    "Mitocôndria (Cardiolipina)",
    "Radicais OH• / O₂•⁻",
    "ESTRESSE OXIDATIVO & ALERTA CARDÍACO",
    ["1. Liga Cardiolipina","2. Redução Quinona-Fe²⁺","3. Alerta Cardiotóxico ✓"],
    COLORS.CrimsonAlert,
    COLORS.AmberEnzyme
  ),
  "amitriptilina": prof(
    "CARDIO_NAV_TRICYCLIC",
    "Bloqueio de Canal Na⁺ Cardíaco (Nav1.5) -> QRS Largo",
    "Nav1.5 Sarcolemal",
    "Retardo Despolarização",
    "RISCO QRS > 100ms (TRATAR COM NaHCO₃)",
    ["1. Entra Nav Cardíaco","2. Retarda Fase 0 Na⁺","3. Alerta QRS / NaHCO₃ ✓"],
    COLORS.CrimsonAlert,
    COLORS.OncologyViolet
  ),
  "dapagliflozina": prof(
    "NEFRON_SGLT2_BLOCK",
    "Bloqueio SGLT2 Proximal -> Glicosúria & Natriurese",
    "Cotransportador SGLT2",
    "Excreção Glicose + Na⁺",
    "PROTEÇÃO RENAL GLOMERULAR (TGF)",
    ["1. Lúmen S1/S2","2. Bloqueia SGLT2","3. Glicosúria + TGF ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "amicacina": prof(
    "NEFRON_MEGALIN_AMINOGLYCOSIDE",
    "Endocitose via Megalina -> Acúmulo Lisossomal",
    "Megalin + Lisossomos",
    "Fosfolipidose Tubular",
    "MONITORAR FUNÇÃO TUBULAR & VALE (TDM)",
    ["1. Filtrado Glomérulo","2. Captação Megalina","3. Alerta Tubular ✓"],
    COLORS.AmberEnzyme,
    COLORS.CrimsonAlert
  ),
  "gentamicina": prof(
    "NEFRON_MEGALIN_AMINOGLYCOSIDE",
    "Captação Megalina -> Ruptura Lisossomal Tubular",
    "Megalin (Túbulo Prox.)",
    "Acúmulo Policatiônico",
    "RISCO DE NECROSE TUBULAR (DOSE ÚNICA DIÁRIA)",
    ["1. Liga Megalina","2. Inchaço Lisossomal","3. Alerta Nefrotóxico ✓"],
    COLORS.AmberEnzyme,
    COLORS.CrimsonAlert
  ),
  "litio": prof(
    "NEFRON_LITIO_ENAC",
    "Entrada via Canal ENaC -> Bloqueio AQP2 (Ducto Coletor)",
    "ENaC & Aquaporina-2",
    "Íon Li⁺ Intracelular",
    "MODULAÇÃO IMPase & RESISTÊNCIA AO ADH",
    ["1. Filtração Livre","2. Entra via ENaC","3. ↓ AQP2 / Monitorar TDM ✓"],
    COLORS.ElectricCyan,
    COLORS.AmberEnzyme
  ),
  "paracetamol": prof(
    "HEP_PARACETAMOL_NAPQI",
    "Via UGT Saturada -> CYP2E1 Gera NAPQI Eletrofílico",
    "CYP2E1 -> Glutationa",
    "NAPQI Depleta GSH",
    "ESTRESSE MITOCONDRIAL (ANTÍDOTO: NAC)",
    ["1. Satura UGT/SULT","2. CYP2E1 → NAPQI","3. Alerta GSH / NAC ✓"],
    COLORS.CrimsonAlert,
    COLORS.AmberEnzyme
  ),
  "nac": prof(
    "HEP_NAC_GSH_RESCUE",
    "Doação de L-Cisteína -> Reposição de Glutationa (GSH)",
    "Síntese GSH + NAPQI",
    "Ácido Mercaptúrico",
    "DETOXIFICAÇÃO HEPÁTICA & PROTEÇÃO CELULAR",
    ["1. Entrega Cisteína","2. Regenera GSH","3. Neutraliza NAPQI ✓"],
    COLORS.BioEmerald,
    COLORS.ElectricCyan
  ),
  "fomepizol": prof(
    "HEP_ADH_BLOCK",
    "Inibição Potente da Álcool Desidrogenase (ADH)",
    "Enzima ADH Hepática",
    "Impede Ác. Fórmico/Oxálico",
    "PREVENÇÃO DE ACIDOSE & CEGUEIRA POR METANOL",
    ["1. Quelação Zn²⁺ ADH","2. Para Oxidação Álcool","3. Sem Metabólito Tóxico ✓"],
    COLORS.BioEmerald,
    COLORS.AmberEnzyme
  ),
  "etanol": prof(
    "HEP_ADH_BLOCK",
    "Competição de Alta Afinidade pela ADH",
    "Enzima ADH (Zn²⁺)",
    "Saturação Competitiva",
    "BLOQUEIO DA FORMAÇÃO DE FORMALDEÍDO/OXALATO",
    ["1. Ocupa Sítio ADH","2. Desloca Metanol","3. Excreção Segura ✓"],
    COLORS.AmberEnzyme,
    COLORS.BioEmerald
  ),
  "vitamina_k": prof(
    "HEP_VKORC1_CLOT",
    "Ciclo VKOR -> KH₂ -> γ-Carboxilação Fatores II/VII/IX/X",
    "GGCX + VKORC1",
    "Hidroquinona KH₂",
    "RESTAURAÇÃO DOS FATORES DE COAGULAÇÃO",
    ["1. Reduz para KH₂","2. γ-Carboxila Gla","3. Hemostasia Ativa ✓"],
    COLORS.BioEmerald,
    COLORS.AmberEnzyme
  ),
  "sinvastatina": prof(
    "HEP_STATIN_LDLR",
    "Bloqueio HMG-CoA Redutase -> ↑ Receptores LDL-R",
    "HMG-CoA Redutase",
    "SREBP-2 → ↑ LDL-R",
    "DEPURAÇÃO ACELERADA DE LDL PLASMÁTICO",
    ["1. Captação OATP1B1","2. Trava HMG-CoA","3. ↑ LDL-R na Membrana ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "entacapona": prof(
    "HEP_COMT_BLOCK",
    "Bloqueio Periférico COMT -> Preserva L-DOPA",
    "Enzima COMT (Mg²⁺)",
    "Impede Metilação 3-OMD",
    "MAIS L-DOPA DISPONÍVEL PARA O CÉREBRO",
    ["1. Sítio Nitrocatecol","2. Trava COMT Perif.","3. Prolonga Levodopa ✓"],
    COLORS.AmberEnzyme,
    COLORS.BioEmerald
  ),
  "tolcapona": prof(
    "HEP_COMT_BLOCK",
    "Bloqueio Dual Central & Periférico da COMT",
    "COMT Hepática & SNC",
    "↑ AUC da L-DOPA",
    "REDUÇÃO DO TEMPO OFF (MONITORAR TGO/TGP)",
    ["1. Cruza BHE & Fígado","2. Inibe COMT Dual","3. Prolonga L-DOPA ✓"],
    COLORS.AmberEnzyme,
    COLORS.CrimsonAlert
  ),
  "insulina": prof(
    "HEP_INSULIN_INCRETIN",
    "Receptor Insulina (TK) -> IRS/AKT -> Glicogênio & GLUT4",
    "IR Tirosina Quinase",
    "↑ Glicogênio / ↓ Gliconeog.",
    "CAPTAÇÃO DE GLICOSE & ANABOLISMO",
    ["1. Dimeriza IR α/β","2. Cascata PI3K-AKT","3. Glicemia Normalizada ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "tirzepatida": prof(
    "HEP_INSULIN_INCRETIN",
    "Agonismo Dual GIPR + GLP-1R -> Sensibilidade Hepática",
    "GIPR + GLP-1R",
    "↓ Esteatose & Glucagon",
    "CONTROLE GLICÊMICO & PERDA PONDERAL POTENTE",
    ["1. Duplo Alvo GIP/GLP1","2. ↑ AMPc + Insulina","3. ↓ Glicemia & Peso ✓"],
    COLORS.BioEmerald,
    COLORS.ElectricCyan
  ),
  "idarucizumabe": prof(
    "HEP_DIRECT_ANTIDOTE",
    "Anticorpo Fab Humanizado: Afinidade 350x por Dabigatrana",
    "Dabigatrana Livre",
    "Sequestro 1:1 (5 min)",
    "REVERSÃO IMEDIATA DA ANTICOAGULAÇÃO",
    ["1. Bolus IV Fab","2. Captura Dabigatrana","3. Trombina Livre ✓"],
    COLORS.BioEmerald,
    COLORS.ElectricCyan
  ),
  "protamina": prof(
    "HEP_DIRECT_ANTIDOTE",
    "Neutralização Eletrostática (+ Arg) da Heparina (-)",
    "Heparina Não-Fracionada",
    "Sal Protamina-Heparina",
    "NEUTRALIZAÇÃO RÁPIDA DE SANGRAMENTO",
    ["1. Cargas Positivas (+)","2. Complexo com HNF (-)","3. Coagulação Volta ✓"],
    COLORS.AmberEnzyme,
    COLORS.BioEmerald
  ),
  "azul_metileno": prof(
    "HEP_DIRECT_ANTIDOTE",
    "Redutor NADPH-MetHb Redutase: Fe³⁺ -> Fe²⁺ Hemoglobina",
    "Metemoglobina (Fe³⁺)",
    "Leucometileno Redutor",
    "TRANSPORTE NORMAL DE O₂ RESTAURADO",
    ["1. Reduz→Leucometileno","2. Doa Elétron ao Fe³⁺","3. Hb-Fe²⁺ Ativa ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "leucovorina": prof(
    "HEP_DIRECT_ANTIDOTE",
    "Resgate THF Direto (Bypass da DHFR Bloqueada pelo MTX)",
    "Via Folato Pós-DHFR",
    "5-Formil-THF",
    "SALVAMENTO DE CÉLULAS SAUDÁVEIS",
    ["1. Entra em Cél. Sãs","2. Contorna DHFR","3. Síntese DNA Salva ✓"],
    COLORS.BioEmerald,
    COLORS.AmberEnzyme
  ),
  "cimetidina": prof(
    "HEP_CYP_MODULATION",
    "Coordenação Heme Ferro -> Inibição Pan-CYP450",
    "Fe²⁺/³⁺ CYP1A2/2C9/2D6/3A4",
    "Bloqueio Heme + OCT2",
    "INIBIÇÃO METABÓLICA SISTÊMICA & BLQ H2",
    ["1. Anel Imidazol","2. Coordena Ferro CYP","3. Reduz Depuração ✓"],
    COLORS.AmberEnzyme,
    COLORS.CrimsonAlert
  ),
  "claritromicina": prof(
    "HEP_CYP_MODULATION",
    "Inibição Baseada em Mecanismo (MBI) do CYP3A4",
    "CYP3A4 (Complexo MI)",
    "Bloqueio Irreversível 3A4",
    "ELEVAÇÃO ACENTUADA DE SUBSTRATOS CYP3A4",
    ["1. Nitroso-Alcano","2. Liga Heme CYP3A4","3. Alerta Interações ✓"],
    COLORS.CrimsonAlert,
    COLORS.AmberEnzyme
  ),
  "efavirenz": prof(
    "HEP_CYP_MODULATION",
    "Ativação Nuclear CAR/PXR -> Indução CYP2B6 / CYP3A4",
    "Receptor Nuclear CAR/PXR",
    "↑ Transcrição CYP",
    "ACELERAÇÃO DA DEPURAÇÃO DE CO-FÁRMACOS",
    ["1. Liga CAR/PXR Nuclear","2. ↑ mRNA CYP2B6/3A4","3. Indução Enzimática ✓"],
    COLORS.ElectricCyan,
    COLORS.OncologyViolet
  ),
  "dipirona": prof(
    "HEP_CYP_MODULATION",
    "Hidrólise -> 4-MAA Ativo (COX Central / NO-cGMP-K_ATP)",
    "Hidrólise -> 4-MAA/4-AA",
    "↑ NO-cGMP + ↓ PGE2",
    "ANALGESIA & ANTIPIREXE SEM LESÃO GÁSTRICA",
    ["1. Hidrólise→4-MAA","2. COX Central + CB1","3. Analgesia/Antipirese ✓"],
    COLORS.BioEmerald,
    COLORS.ElectricCyan
  ),
  "semaglutida": prof(
    "ENTERO_INCRETIN_GLP1",
    "GLP-1R (Gs -> ↑ AMPc) + Absorção SNAC (Estômago)",
    "Receptor GLP-1R",
    "↑ Insulina / ↓ Glucagon",
    "SACIEDADE CENTRAL & CONTROLE GLICÊMICO",
    ["1. SNAC / Receptor GLP1","2. ↑ AMPc Dependent-Glic.","3. Saciedade + HbA1c ↓ ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "liraglutida": prof(
    "ENTERO_INCRETIN_GLP1",
    "Ligação C16 Albumina -> Ativação Sustentada GLP-1R",
    "GLP-1R + Hipotálamo",
    "Retardo Esvaziamento",
    "REDUÇÃO PONDERAL & PROTEÇÃO CARDIOVASCULAR",
    ["1. Cadeia Lipídica C16","2. Ativa GLP-1R","3. Saciedade & Glicemia ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "dulaglutida": prof(
    "ENTERO_INCRETIN_GLP1",
    "Fusão GLP-1-Fc -> Ativação Semanal de GLP-1R",
    "GLP-1R (Fc-IgG4)",
    "Secreção Glicose-Dep.",
    "CONTROLE GLICÊMICO SEM HIPOGLICEMIA",
    ["1. Protegida da DPP-4","2. Sinal GLP-1R/AMPc","3. Controle Semanal ✓"],
    COLORS.BioEmerald,
    COLORS.ElectricCyan
  ),
  "gliclazida": prof(
    "ENTERO_SUR1_KATP",
    "Bloqueio Canal K_ATP (SUR1) -> Influxo Ca²⁺",
    "SUR1 (Canal K_ATP)",
    "Despolarização -> Ca²⁺",
    "SECREÇÃO DE INSULINA PELAS CÉLULAS β",
    ["1. Liga SUR1 Seletivo","2. Fecha Saída K⁺","3. Exocitose Insulina ✓"],
    COLORS.AmberEnzyme,
    COLORS.BioEmerald
  ),
  "glimepirida": prof(
    "ENTERO_SUR1_KATP",
    "Fechamento SUR1/K_ATP + Sensibilização Periférica",
    "Complexo SUR1/Kir6.2",
    "Despolarização ΔVm+",
    "LIBERAÇÃO RÁPIDA DE INSULINA",
    ["1. Acopla SUR1 65kDa","2. Abre Ca²⁺ Tipo L","3. Insulina Liberada ✓"],
    COLORS.AmberEnzyme,
    COLORS.CrimsonAlert
  ),
  "metformina": prof(
    "ENTERO_METFORMIN_AMPK",
    "Captação OCT1 -> Complexo I -> Ativação AMPK",
    "OCT1 + AMPK / GPD2",
    "↑ Razão AMP/ATP",
    "↓ GLICONEOGÊNESE & ↑ CAPTAÇÃO GLICOSE INTESTINAL",
    ["1. Entrada OCT1","2. Ativa AMPK","3. Reduz Produção Glicose ✓"],
    COLORS.BioEmerald,
    COLORS.ElectricCyan
  ),
  "carbidopa": prof(
    "ENTERO_DDC_PERIPHERAL",
    "Aducto Hidrazona com PLP -> Bloqueia DDC Periférica",
    "DDC / AADC (PLP)",
    "Poupa L-DOPA na Mucosa",
    "↑ ENTREGA DE L-DOPA AO CÉREBRO & ↓ NÁUSEA",
    ["1. Não cruza BHE","2. Captura Cofator PLP","3. L-DOPA Intacta ✓"],
    COLORS.BioEmerald,
    COLORS.AmberEnzyme
  ),
  "benserazida": prof(
    "ENTERO_DDC_PERIPHERAL",
    "Inibição Periférica da AADC sem Cruzar BHE",
    "AADC / DDC Entérica",
    "Trava Descarboxilação",
    "DISPONIBILIDADE CENTRAL MÁXIMA DE LEVODOPA",
    ["1. Mucosa / Fígado","2. Bloqueia AADC","3. L-DOPA Livre → BHE ✓"],
    COLORS.BioEmerald,
    COLORS.ElectricCyan
  ),
  "ondansetrona": prof(
    "ENTERO_5HT3_BLOCK",
    "Bloqueio de Canal Catiônico 5-HT3 Vagal / Enterócito",
    "Receptor 5-HT3 Vagal",
    "Corta Influxo Na⁺/Ca²⁺",
    "SUPRESSÃO POTENTE DO REFLEXO EMÉTICO",
    ["1. Antagoniza 5-HT3","2. Para Disparo Vagal","3. Sem Náusea/Vômito ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "aspirina": prof(
    "ENTERO_COX1_ACETYL",
    "Acetilação Covalente Irreversível da COX-1 (Ser530)",
    "COX-1 (Ser530-OH)",
    "Ac. Salicílico + COX-Ac",
    "BLOQUEIO TXA2 PLAQUETÁRIO POR 7-10 DIAS",
    ["1. Veia Porta / COX-1","2. Acetila Ser530","3. Sem TXA2 Plaquetário ✓"],
    COLORS.CrimsonAlert,
    COLORS.AmberEnzyme
  ),
  "prednisona": prof(
    "BRONC_GR_NFKB",
    "Conversão 11β-HSD1 -> Prednisolona -> Transrepressão NF-κB",
    "Receptor GR Nuclear",
    "↓ NF-κB / Citocinas",
    "CONTROLE DE EDEMA & INFLAMAÇÃO AÉREA",
    ["1. Ativa Prednisolona","2. Dímero GR no Núcleo","3. Freia NF-κB ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "dexametasona": prof(
    "BRONC_GR_NFKB",
    "Potente Ligação ao GR -> Bloqueio NF-κB & AP-1",
    "GR Citosólico → Núcleo",
    "↓ COX-2 / IL-6 / Edema",
    "ANTI-INFLAMATÓRIO DE ALTA POTÊNCIA SEM RETENÇÃO Na⁺",
    ["1. Libera HSP90 do GR","2. Transrepressão DNA","3. Reduz Edema/Citocina ✓"],
    COLORS.BioEmerald,
    COLORS.ElectricCyan
  ),
  "gmcsf": prof(
    "BRONC_GMCSF_MACROPHAGE",
    "Ativação GM-CSFRβ (JAK2/STAT5) no Macrófago Alveolar",
    "GM-CSFR Alveolar",
    "Limpeza Surfactante",
    "RECUPERAÇÃO DA DEFESA & TROCA ALVEOLAR",
    ["1. Liga GM-CSFR","2. Sinal JAK2-STAT5","3. Alvéolo Limpo ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
};

const EXPANDED_BY_ID: Record<string, MechanismVisualProfile> = {
  "sitagliptina": prof(
    "PANCREAS_BETA_SECRETAGOGUE",
    "Inibe DPP-4 -> ↑ GLP-1 Endógeno em GLP-1R da Célula β",
    "DPP-4 → GLP-1R (Gs)",
    "↑ AMPc / EPAC2 (Glicose-Dep.)",
    "EXOCITOSE DE INSULINA SEM HIPOGLICEMIA",
    ["1. Bloqueia DPP-4","2. Ativa GLP-1R (β)","3. Libera Insulina ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "diazoxido": prof(
    "PANCREAS_BETA_KATP_OPENER",
    "Abertura Canal K_ATP (SUR1/Kir6.2) -> Hiperpolarização β",
    "SUR1 / Kir6.2 (Aberto)",
    "Efluxo K⁺ → Fecha Ca²⁺",
    "SUPRESSÃO DA SECREÇÃO DE INSULINA",
    ["1. Abre Poro K_ATP","2. Efluxo K⁺ (-75mV)","3. Insulina Retida ✓"],
    COLORS.AmberEnzyme,
    COLORS.ElectricCyan
  ),
  "octreotida": prof(
    "PANCREAS_ALPHA_GLUCAGON_SUPPRESS",
    "Agonista SSTR2/5 (Gi) -> ↑ GIRK + ↓ Ca²⁺ na Célula α",
    "SSTR2 / SSTR5 (Gi)",
    "↓ AMPc + Fecha Cav",
    "SUPRESSÃO POTENTE DE GLUCAGON",
    ["1. Liga SSTR2/5","2. Abre GIRK / ↓AMPc","3. Glucagon Bloqueado ✓"],
    COLORS.OncologyViolet,
    COLORS.ElectricCyan
  ),
  "pramlintida": prof(
    "PANCREAS_ALPHA_GLUCAGON_SUPPRESS",
    "Análogo Amilina (AMYR) -> Freio Pós-Prandial da Célula α",
    "Receptor AMYR / Célula α",
    "Freio Parácrino Glucagon",
    "REDUÇÃO DO PICO DE GLUCAGON PÓS-PRANDIAL",
    ["1. Acopla AMYR","2. Inibe Célula α","3. ↓ Glicemia Pós-Refeição ✓"],
    COLORS.BioEmerald,
    COLORS.AmberEnzyme
  ),
  "lanreotida": prof(
    "PANCREAS_GAMMA_PP_MODULATION",
    "SSTR2/5 de Depósito -> Silenciamento da Célula Gama (PP)",
    "SSTR2/5 (Célula γ PP)",
    "↓ AMPc / ↓ Ca²⁺",
    "CONTROLE DE POLIPEPTÍDEO PANCREÁTICO (PP)",
    ["1. Depósito SSTR2/5","2. Fecha Ca²⁺ (Gi)","3. Suprime Exocitose PP ✓"],
    COLORS.OncologyViolet,
    COLORS.BioEmerald
  ),
  "betanecol": prof(
    "PANCREAS_GAMMA_PP_MODULATION",
    "Agonista Muscarínico M3 Vagal (Gq -> IP3/Ca²⁺) na Célula γ",
    "Receptor M3 (Gq)",
    "PLCβ → IP3 → ↑ Ca²⁺",
    "SECREÇÃO VAGOMIMÉTICA DE POLIPEPTÍDEO PP",
    ["1. Estímulo M3","2. IP3 Libera Ca²⁺","3. Exocitose PP ✓"],
    COLORS.BioEmerald,
    COLORS.AmberEnzyme
  ),
  "losartana": prof(
    "VASC_RAAS_AT1_ECA",
    "EXP3174 Bloqueia Receptor AT1R Vascular (Gq)",
    "AT1R Vascular (Gq)",
    "↓ IP3/Ca²⁺ + ↑ NO",
    "VASODILATAÇÃO ARTERIOLAR & NEFROPROTEÇÃO",
    ["1. CYP2C9→EXP3174","2. Bloqueia AT1R","3. Vasodilatação ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "enalapril": prof(
    "VASC_RAAS_AT1_ECA",
    "Enalaprilato Quela Zn²⁺ da ECA -> ↓ Ang II & ↑ Bradicinina/NO",
    "ECA Endotelial (Zn²⁺)",
    "↑ Bradicinina → eNOS (NO)",
    "QUEDA DA PÓS-CARGA & PROTEÇÃO ENDOTELIAL",
    ["1. CES1→Enalaprilato","2. Quela Zn²⁺ ECA","3. ↑ NO Vasodilatador ✓"],
    COLORS.BioEmerald,
    COLORS.ElectricCyan
  ),
  "anlodipino": prof(
    "VASC_CAV_NO_CGMP",
    "Bloqueio Seletivo de Canal Ca²⁺ Tipo L (Cav1.2) Arteriolar",
    "Cav1.2 Vascular",
    "↓ Influxo Ca²⁺ → ↓ MLCK",
    "RELAXAMENTO ARTERIOLAR SUSTENTADO",
    ["1. Sítio Diidropiridina","2. Fecha Cav1.2","3. Queda PA Suave ✓"],
    COLORS.AmberEnzyme,
    COLORS.BioEmerald
  ),
  "sildenafila": prof(
    "VASC_CAV_NO_CGMP",
    "Inibição Seletiva da PDE5 -> Preserva GMPc Vascular",
    "Enzima PDE5 (GMPc)",
    "↑↑ GMPc → PKG",
    "VASODILATAÇÃO PULMONAR & CAVERNOSA",
    ["1. Eixo NO→sGC","2. Bloqueia PDE5","3. ↑GMPc / Relaxamento ✓"],
    COLORS.ElectricCyan,
    COLORS.OncologyViolet
  ),
  "nitroglicerina": prof(
    "VASC_CAV_NO_CGMP",
    "Desnitração ALDH2 -> NO• -> Ativação sGC (GMPc)",
    "ALDH2 → sGC (Heme)",
    "Libera NO• → ↑ GMPc",
    "VENODILATAÇÃO RÁPIDA & ALÍVIO ANGINOSO",
    ["1. ALDH2→NO•","2. Ativa sGC Heme","3. Venodilatação ✓"],
    COLORS.CrimsonAlert,
    COLORS.ElectricCyan
  ),
  "clopidogrel": prof(
    "PLATELET_COX1_P2Y12_GPIIB",
    "Tiól CYP2C19 -> Ponte Dissulfeto Covalente no P2Y12 (Cys97)",
    "P2Y12 (Cys97-SH)",
    "Ponte S-S Irreversível",
    "ANTIAGREGAÇÃO PLAQUETÁRIA (7 DIAS)",
    ["1. Bioativa CYP2C19","2. Ponte S-S P2Y12","3. GPIIb/IIIa Fechada ✓"],
    COLORS.AmberEnzyme,
    COLORS.BioEmerald
  ),
  "ticagrelor": prof(
    "PLATELET_COX1_P2Y12_GPIIB",
    "Bloqueio Alostérico Direto e Reversível do Receptor P2Y12",
    "P2Y12 (Alostérico)",
    "Mantém VASP-P / AMPc",
    "INIBIÇÃO RÁPIDA & POTENTE DA AGREGAÇÃO",
    ["1. Sem Pró-fármaco","2. Trava P2Y12 Direto","3. Sem Fibrinogênio ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "tirofibana": prof(
    "PLATELET_COX1_P2Y12_GPIIB",
    "Mimético RGD Bloqueia Integrina GPIIb/IIIa (αIIbβ3)",
    "Integrina GPIIb/IIIa",
    "Desloca Fibrinogênio",
    "BLOQUEIO DA VIA FINAL DE AGREGAÇÃO",
    ["1. Ocupa Sítio RGD","2. Bloqueia Fibrinogênio","3. Trombo Prevenido ✓"],
    COLORS.CrimsonAlert,
    COLORS.ElectricCyan
  ),
  "loratadina": prof(
    "IMMUNE_HISTAMINE_LEUKOTRIENE",
    "Agonista Inverso Periférico Seletivo de H1 (Desloratadina)",
    "Receptor H1 (Gq)",
    "↓ IP3/Ca²⁺ Histamínico",
    "CONTROLE DE URTICÁRIA & RINITE SEM SEDAÇÃO",
    ["1. Excluída por P-gp","2. Inativa H1 (Gq)","3. Sem Prurido/Edema ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "montelucaste": prof(
    "IMMUNE_HISTAMINE_LEUKOTRIENE",
    "Antagonista CysLT1 -> Bloqueia LTD4 & Eosinófilos",
    "Receptor CysLT1",
    "↓ Quimiotaxia Eosinófilo",
    "REDUÇÃO DE INFLAMAÇÃO ALÉRGICA TARDIA",
    ["1. Bloqueia CysLT1","2. Freia LTD4/E4","3. Via Aérea Desinflamada ✓"],
    COLORS.AmberEnzyme,
    COLORS.BioEmerald
  ),
  "ciclosporina": prof(
    "IMMUNE_CALCINEURIN_CD20",
    "Complexo Ciclofilina A ─┤ Calcineurina -> Retém NFAT",
    "Ciclofilina → Calcineurina",
    "Bloqueia NFAT / IL-2",
    "IMUNOSSUPRESSÃO DE LINFÓCITOS T",
    ["1. Liga Ciclofilina A","2. Trava Calcineurina","3. Sem IL-2 Nuclear ✓"],
    COLORS.OncologyViolet,
    COLORS.AmberEnzyme
  ),
  "rituximabe": prof(
    "IMMUNE_CALCINEURIN_CD20",
    "Anticorpo Anti-CD20 -> Lise CDC (C1q) & ADCC (NK)",
    "CD20 Linfócito B",
    "C1q + FcγRIIIa (NK)",
    "DEPLEÇÃO SELETIVA DE CÉLULAS B CD20⁺",
    ["1. Liga CD20 (IgG1)","2. Recruta C1q & NK","3. Lise de Linfócito B ✓"],
    COLORS.ElectricCyan,
    COLORS.OncologyViolet
  ),
  "omeprazol": prof(
    "PARIETAL_PPI_H2_BLOCK",
    "Aprisionamento Ácido -> Sulfenamida -> Ponte S-S Cys813",
    "H⁺/K⁺-ATPase (Cys813)",
    "Sulfenamida Covalente",
    "SUPRESSÃO >90% DA ACIDEZ GÁSTRICA",
    ["1. pH<1 → Sulfenamida","2. Liga Cys813 (S-S)","3. Bomba H⁺ Travada ✓"],
    COLORS.AmberEnzyme,
    COLORS.BioEmerald
  ),
  "famotidina": prof(
    "PARIETAL_PPI_H2_BLOCK",
    "Bloqueio Seletivo Receptor H2 (Gs) Sem Inibir CYP450",
    "Receptor H2 (Gs)",
    "↓ AMPc → Retém Bomba",
    "CONTROLE ÁCIDO NOTURNO SEM INTERAÇÃO CYP",
    ["1. Compete Histamina","2. ↓ AMPc / PKA","3. ↓ Secreção HCl ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "salbutamol": prof(
    "BRONC_SMOOTH_B2_M3",
    "Agonista β2 (Gs) -> ↑ AMPc/PKA -> Inativa MLCK",
    "Receptor β2-AR (Gs)",
    "↑ AMPc → ↓ MLCK",
    "BRONCODILATAÇÃO RÁPIDA EM MINUTOS",
    ["1. Liga β2-AR","2. Dispara AMPc/PKA","3. Brônquio Dilatado ✓"],
    COLORS.BioEmerald,
    COLORS.ElectricCyan
  ),
  "tiotropio": prof(
    "BRONC_SMOOTH_B2_M3",
    "Bloqueio M3 Cinético Lento (34h) Contra Tônus Vagal",
    "Receptor M3 (Gq)",
    "Bloqueia ACh / IP3",
    "BRONCODILATAÇÃO SUSTENTADA 24H NA DPOC",
    ["1. Ocupa M3 (34h)","2. Corta Sinal Gq/Ca²⁺","3. Via Aérea Aberta 24h ✓"],
    COLORS.ElectricCyan,
    COLORS.OncologyViolet
  ),
  "pioglitazona": prof(
    "ADIPOCYTE_PPAR_BETA3",
    "Ativação Nuclear PPAR-γ/RXR -> ↑ GLUT4 & Adiponectina",
    "PPAR-γ / RXR Nuclear",
    "Transcrição GLUT4",
    "SENSIBILIZAÇÃO INSULÍNICA & ↓ ESTEATOSE",
    ["1. Liga PPAR-γ Nuclear","2. ↑ Adiponectina","3. Captação GLUT4 ↑ ✓"],
    COLORS.AmberEnzyme,
    COLORS.BioEmerald
  ),
  "mirabegrona": prof(
    "ADIPOCYTE_PPAR_BETA3",
    "Agonista β3-Adrenérgico (Gs) -> ↑ AMPc / HSL / UCP1",
    "Receptor β3-AR (Gs)",
    "↑ AMPc → PKA/UCP1",
    "TERMOGÊNESE β3 & RELAXAMENTO DETRUSOR",
    ["1. Ativa β3-AR (Gs)","2. ↑ AMPc / PKA","3. UCP1 & Relaxamento ✓"],
    COLORS.ElectricCyan,
    COLORS.AmberEnzyme
  ),
  "alendronato": prof(
    "BONE_OSTEOCLAST_RANKL_FPPS",
    "Hidroxiapatita -> Endocitose Osteoclasto -> Inibe FPPS",
    "FPPS (Mevalonato)",
    "Bloqueia Prenilação Rho",
    "COLAPSO DA BORDA FRANJADA & ANTIRREABSORÇÃO",
    ["1. Liga Hidroxiapatita","2. Trava FPPS","3. Apoptose Osteoclasto ✓"],
    COLORS.AmberEnzyme,
    COLORS.CrimsonAlert
  ),
  "denosumabe": prof(
    "BONE_OSTEOCLAST_RANKL_FPPS",
    "Neutralização de RANKL -> Impede Diferenciação via RANK",
    "RANKL ↔ Receptor RANK",
    "Bloqueia NF-κB / NFATc1",
    "BLOQUEIO DA OSTEOCLASTOGÊNESE (SEGURO DRC)",
    ["1. Sequestra RANKL","2. Desliga Sinal RANK","3. Osso Preservado ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "levotiroxina": prof(
    "THYROID_TPO_TR_MODULATION",
    "Desiodação DIO1/2 (T4 → T3) -> TR Nuclear & ↓ TSH",
    "DIO1/2 → TRα/TRβ",
    "T3 Ativo + ↓ TSH",
    "EUTIREOIDISMO & METABOLISMO RESTAURADO",
    ["1. 5'-Desiodação→T3","2. Ativa Receptor TR","3. Feedback TSH OK ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "metimazol": prof(
    "THYROID_TPO_TR_MODULATION",
    "Inibição da Tireoperoxidase (TPO) -> Bloqueia Iodinação",
    "TPO (Coloide Apical)",
    "Bloqueia I⁻ + MIT/DIT",
    "CONTROLE DA SÍNTESE DE T3/T4 NO HIPERTIREOIDISMO",
    ["1. Captação Folicular","2. Trava Heme TPO","3. ↓ Síntese T3/T4 ✓"],
    COLORS.AmberEnzyme,
    COLORS.BioEmerald
  ),
  "tansulosina": prof(
    "PROSTATE_ALPHA1A_5AR",
    "Antagonismo Urosseletivo α1A -> Relaxa Uretra Prostática",
    "Receptor α1A-AR (Gq)",
    "↓ IP3 / Ca²⁺ Estromal",
    "DESOBSTRUÇÃO RÁPIDA DO FLUXO URINÁRIO",
    ["1. Seletividade α1A","2. ↓ Ca²⁺ Estroma","3. Uretra Aberta ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "finasterida": prof(
    "PROSTATE_ALPHA1A_5AR",
    "Aduto NADPH-Finasterida na 5α-Redutase Tipo 2 -> ↓ DHT",
    "5α-Redutase Tipo 2",
    "Testosterona ─┤ DHT",
    "INVOLUÇÃO GLANDULAR PROSTÁTICA (-25% VOLUME)",
    ["1. Complexo NADP-Fin.","2. Bloqueia DHT (-90%)","3. Próstata Reduzida ✓"],
    COLORS.OncologyViolet,
    COLORS.BioEmerald
  ),
  "bedaquilina": prof(
    "BACT_NDH2_ROS",
    "Bloqueio do Rotor c da F₀F₁ ATP Sintase de M. tuberculosis",
    "ATP Sintase F₀F₁ (Sub. c)",
    "ATP Intracelular ↓↓",
    "COLAPSO BIOENERGÉTICO EM M. TUBERCULOSIS MDR/XDR",
    ["1. Cruza Ác. Micólicos","2. Trava Subunidade c","3. Depleção Letal ATP ✓"],
    COLORS.BioEmerald,
    COLORS.ElectricCyan
  ),
  "delamanid": prof(
    "BACT_DDN_NO_MYCOLIC",
    "Ativação Ddn/F420 -> Bloqueio Metoximicolato & NO• em M. tb",
    "Ddn (F420H₂) + Micolatos",
    "NO• + Sem Parede BAAR",
    "RUPTURA DA PAREDE DE M. TUBERCULOSIS",
    ["1. Entra Macrófago/M.tb","2. Ddn/F420 Gera NO•","3. Colapso Micólico ✓"],
    COLORS.BioEmerald,
    COLORS.CrimsonAlert
  ),
  "linezolida": prof(
    "BACT_RIBOSOME_50S",
    "Bloqueio do Sítio P 50S/70S -> Para Iniciação em M. tuberculosis",
    "23S rRNA (50S Sítio P)",
    "Sem Complexo 70S-fMet",
    "PARADA DA SÍNTESE PROTEICA (ESQUEMA BPaL)",
    ["1. Sítio P da Sub. 50S","2. Impede Junção 30S","3. Sem Tradução ✓"],
    COLORS.AmberEnzyme,
    COLORS.BioEmerald
  ),
  "subsalicilato_bismuto": prof(
    "BACT_HPYLORI_UREASE",
    "Bi³⁺ Bloqueia Urease (NH₃) & Rompe H. pylori no Muco",
    "Urease (Cys) H. pylori",
    "Sem Nuvem NH₃ -> pH↓",
    "ERRADICAÇÃO SINÉRGICA DE H. PYLORI",
    ["1. Penetra Mucina","2. Inibe Urease Bi³⁺","3. Lise Ácida H. pylori ✓"],
    COLORS.AmberEnzyme,
    COLORS.BioEmerald
  ),
  "vancomicina": prof(
    "BACT_CDIFF_WALL_RNAP",
    "5 Pontes H em D-Ala-D-Ala -> Bloqueio Parede MRSA / C. diff",
    "Dipeptídeo D-Ala-D-Ala",
    "Capuz Estérico Lipídeo II",
    "LISE BACTERICIDA DE MRSA & C. DIFFICILE",
    ["1. Liga D-Ala-D-Ala","2. Trava Transglicosil.","3. Ruptura Parede ✓"],
    COLORS.OncologyViolet,
    COLORS.BioEmerald
  ),
  "fidaxomicina": prof(
    "BACT_CDIFF_WALL_RNAP",
    "Trava Grampo RNAP Exclusiva de Clostridioides difficile",
    "RNAP (Subunidade σ/β)",
    "Sem Toxina & Esporos",
    "ERRADICAÇÃO SELETIVA DE C. DIFF (MENOR RECIDIVA)",
    ["1. Ação Luminal Cólon","2. Trava RNAP C. diff","3. Sem Esporo/Toxina ✓"],
    COLORS.BioEmerald,
    COLORS.AmberEnzyme
  ),
  "penicilina_g": prof(
    "BACT_PBP_LYSIS",
    "Acilação Irreversível de PBPs de Treponema pallidum",
    "PBP Espiroqueta (Tp47)",
    "Éster Peniciloil",
    "LISE DEFINITIVA DE TREPONEMA PALLIDUM",
    ["1. Cruza Envelope Fino","2. Acila PBP Treponema","3. Lise Espiroqueta ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "piperacilina_tazobactam": prof(
    "BACT_PBP_LYSIS",
    "Tazobactam Destrói β-Lactamase + Piperacilina Acila PBP3",
    "β-Lactamase + PBP3",
    "Biofilme P. aeruginosa",
    "LISE DE PSEUDOMONAS AERUGINOSA",
    ["1. Porina / Biofilme","2. Tazobactam Inibe βL","3. Lise P. aeruginosa ✓"],
    COLORS.CrimsonAlert,
    COLORS.BioEmerald
  ),
  "metronidazol": prof(
    "PROTO_GIARDIA_PFOR_ROS",
    "Redução PFOR/Ferredoxina em Giardia -> Radical Nitro R-NO₂•⁻",
    "PFOR Hidrogenossomo",
    "Radical R-NO₂•⁻ → DNA",
    "CLIVAGEM DO DNA DE GIARDIA LAMBLIA",
    ["1. Entra Trofozoíto","2. PFOR Gera R-NO₂•⁻","3. Colapso Binuclear ✓"],
    COLORS.CrimsonAlert,
    COLORS.BioEmerald
  ),
  "nitazoxanida": prof(
    "PROTO_GIARDIA_PFOR_ROS",
    "Tizoxanida Bloqueia Cofator TPP da PFOR em Giardia",
    "PFOR (Cofator TPP)",
    "Sem ATP Anaeróbio",
    "DESCOLAMENTO & MORTE DE GIARDIA LAMBLIA",
    ["1. Tizoxanida Ativa","2. Bloqueia PFOR-TPP","3. Depleção ATP Giardia ✓"],
    COLORS.AmberEnzyme,
    COLORS.BioEmerald
  ),
  "cloroquina": prof(
    "PROTO_HEME_KINETOPLAST_DHFR",
    "Aprisionamento Ácido -> Bloqueia Polimerização Hemozoína",
    "Vacúolo Digestivo",
    "Heme Livre Tóxico (FP-IX)",
    "LISE ERITROCITÁRIA DO PLASMODIUM",
    ["1. Trapping Ácido","2. Bloqueia Hemozoína","3. Heme Tóxico Mata ✓"],
    COLORS.ElectricCyan,
    COLORS.CrimsonAlert
  ),
  "artemeter": prof(
    "PROTO_HEME_KINETOPLAST_DHFR",
    "Clivagem Endoperóxido por Fe²⁺-Heme -> Radicais Letais",
    "Fe²⁺-Heme + PfATP6",
    "Radicais Carbono•",
    "DEPURAÇÃO RÁPIDA DE P. FALCIPARUM",
    ["1. Ponte O-O + Fe²⁺","2. Explosão Radicais","3. Alquila PfATP6 ✓"],
    COLORS.CrimsonAlert,
    COLORS.AmberEnzyme
  ),
  "benznidazol": prof(
    "PROTO_HEME_KINETOPLAST_DHFR",
    "Nitrorredutase NTR-I Cinetoplástica -> Aductos kDNA",
    "NTR-I (Cinetoplasto)",
    "Glioxal → Aducto kDNA",
    "MORTE DE TRYPANOSOMA CRUZI (CHAGAS)",
    ["1. Cinetoplasto NTR-I","2. Gera Glioxal Reativo","3. Destrói kDNA ✓"],
    COLORS.AmberEnzyme,
    COLORS.CrimsonAlert
  ),
  "pirimetamina": prof(
    "PROTO_HEME_KINETOPLAST_DHFR",
    "Inibição 2000x da DHFR de Toxoplasma gondii",
    "DHFR Parasitária",
    "Depleção THF / dTMP",
    "BLOQUEIO DA REPLICAÇÃO DE TOXOPLASMA",
    ["1. Vacúolo Taquizoíto","2. Trava DHFR 2000x","3. Sem Síntese DNA ✓"],
    COLORS.OncologyViolet,
    COLORS.BioEmerald
  ),
  "terbinafina": prof(
    "FUNGO_SQUALENE_EPOXIDASE",
    "Inibe Esqualeno Epoxidase -> Acúmulo Tóxico em Dermatófitos",
    "Esqualeno Epoxidase",
    "↑↑ Esqualeno Intracel.",
    "LISE FUNGICIDA DE DERMATÓFITOS",
    ["1. Liga Esqualeno Epox.","2. Retém Esqualeno","3. Ruptura Membrana ✓"],
    COLORS.AmberEnzyme,
    COLORS.CrimsonAlert
  ),
  "nirmatrelvir": prof(
    "VIRUS_MPRO_NS5B",
    "Aduto Tioimidato Covalente em Cys145 da Protease Mpro",
    "Protease Mpro (Cys145)",
    "Ligação Covalente S-C",
    "BLOQUEIO DA CLIVAGEM DE POLIPROTEÍNAS VIRAIS",
    ["1. Grupo Nitrila→Mpro","2. Aduto Cys145","3. Sem Novos Vírions ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "sofosbuvir": prof(
    "VIRUS_MPRO_NS5B",
    "Trifosfato GS-461203 -> Terminação de Cadeia na NS5B HCV",
    "NS5B RdRp (HCV)",
    "GS-461203-TP",
    "PARADA DA REPLICAÇÃO & CURA DO HCV",
    ["1. ProTide → TP Ativo","2. Entra na NS5B","3. RNA HCV Terminado ✓"],
    COLORS.BioEmerald,
    COLORS.ElectricCyan
  ),
  "ivermectina": prof(
    "HELMINTO_ION_CHANNEL_GUCL_CA",
    "Abertura Sustentada de Canais GluCl -> Influxo Cl⁻",
    "Canal GluCl (Faringe)",
    "Hiperpolarização Cl⁻",
    "PARALISIA FARÍNGEA & MORTE DE NEMATÓDEOS",
    ["1. Sítio GluCl Verme","2. Influxo Maciço Cl⁻","3. Paralisia Tônica ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "praziquantel": prof(
    "HELMINTO_ION_CHANNEL_GUCL_CA",
    "Abertura de Canais Ca²⁺ Tegumentares -> Espasmo & Vacúolos",
    "Canal Ca²⁺ Tegumento",
    "Influxo Súbito Ca²⁺",
    "PARALISIA ESPÁSTICA & EXPOSIÇÃO ANTIGÊNICA",
    ["1. Tegumento Platelm.","2. Enxurrada Ca²⁺","3. Espasmo & Ataque Imune ✓"],
    COLORS.CrimsonAlert,
    COLORS.AmberEnzyme
  ),
  "cabergolina": prof(
    "PITUITARY_D2_GNRH_V2",
    "Agonismo Prolongado D2 (Gi/o) -> Supressão de Prolactina",
    "Receptor D2 (Lactotrofo)",
    "↓ AMPc / ↓ Ca²⁺",
    "SUPRESSÃO DA PROLACTINA & REGRESSÃO ADENOMA",
    ["1. Liga D2 Hipófise","2. Gi Inibe AMPc","3. Retém Prolactina ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "desmopressina": prof(
    "PITUITARY_D2_GNRH_V2",
    "Análogo ADH Seletivo V2 (Gs) -> Aquaporina-2 & vWF",
    "Eixo Neuro-Hipófise / V2",
    "↑ AMPc / PKA → AQP2",
    "CONCENTRAÇÃO URINÁRIA & HEMOSTASIA vWF",
    ["1. Repõe Eixo ADH","2. Ativa V2 (Gs)","3. AQP2 & vWF Ativos ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "leuprolida": prof(
    "PITUITARY_D2_GNRH_V2",
    "Superagonismo Contínuo GnRH -> Down-Regulation LH/FSH",
    "GnRH-R (Gonadotrofo)",
    "Endocitose GnRH-R",
    "BLOQUEIO DO EIXO HIPÓFISE-GONADAL (↓↓ LH/FSH)",
    ["1. Estímulo Tônico","2. Dessensibiliza GnRH","3. Supressão LH/FSH ✓"],
    COLORS.OncologyViolet,
    COLORS.BioEmerald
  ),
  "cinacalcete": prof(
    "PARATHYROID_CASR_VDR",
    "Calcimimético Alostérico CaSR -> Supressão Imediata de PTH",
    "CaSR (Paratireoide)",
    "↑ Sensib. Ca²⁺ / ↓ AMPc",
    "REDUÇÃO PARALELA DE PTH & CÁLCIO SÉRICO",
    ["1. Sítio Alostérico CaSR","2. Simula Hipercalcemia","3. Bloqueia Exocitose PTH ✓"],
    COLORS.AmberEnzyme,
    COLORS.BioEmerald
  ),
  "calcitriol": prof(
    "PARATHYROID_CASR_VDR",
    "Complexo Nuclear VDR-RXR -> Repressão Gênica de PTH",
    "VDR-RXR Nuclear",
    "Promotor VDRE PTH",
    "SUPRESSÃO GENÔMICA DO PTH & ABSORÇÃO Ca²⁺",
    ["1. Entra na Paratireoide","2. Forma VDR-RXR","3. Reprime Gene PTH ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "fludrocortisona": prof(
    "ADRENAL_CYP11B1_MR_ALPHA",
    "Reposição Mineralocorticoide (9α-F) no Receptor MR",
    "Eixo Adrenal / Receptor MR",
    "↑ SGK1 / ENaC / Na⁺K⁺",
    "ESTABILIZAÇÃO VOLÊMICA & ELETROLÍTICA ADRENAL",
    ["1. Supre Zona Glomerulosa","2. Resiste 11β-HSD2","3. Restaura Na⁺/PA ✓"],
    COLORS.BioEmerald,
    COLORS.AmberEnzyme
  ),
  "metirapona": prof(
    "ADRENAL_CYP11B1_MR_ALPHA",
    "Bloqueio Mitocondrial CYP11B1 (11β-Hidroxilase) Adrenal",
    "CYP11B1 (Córtex Adrenal)",
    "11-Desoxicortisol Retido",
    "CONTROLE RÁPIDO DO HIPERCORTISOLISMO",
    ["1. Zona Fasciculada","2. Trava Heme CYP11B1","3. Queda do Cortisol ✓"],
    COLORS.CrimsonAlert,
    COLORS.AmberEnzyme
  ),
  "fentolamina": prof(
    "ADRENAL_CYP11B1_MR_ALPHA",
    "Bloqueio Competitivo α1/α2 na Crise Adrenal (Feocromocitoma)",
    "α1/α2-AR (Catecolaminas)",
    "Desloca Adrenalina",
    "REVERSÃO DA CRISE ADRENÉRGICA & VASOSPASMO",
    ["1. Surto Medula Adrenal","2. Bloqueia α1/α2-AR","3. Perfusão Restaurada ✓"],
    COLORS.CrimsonAlert,
    COLORS.BioEmerald
  ),
  "pilocarpina": prof(
    "EXOCRINE_M3_CFTR_ZYMOGEN",
    "Agonista Muscarínico M3 (Gq) -> AQP5 & Cl⁻ Salivar/Lacrimal",
    "Receptor M3 Exócrino",
    "↑ Ca²⁺ → AQP5 / TMEM16A",
    "SECREÇÃO SALIVAR, LACRIMAL & SUDORÍPARA",
    ["1. Acopla M3 Acinar","2. IP3 / ↑ Ca²⁺ Citosol","3. Fluxo Exócrino Ativo ✓"],
    COLORS.BioEmerald,
    COLORS.ElectricCyan
  ),
  "ivacaftor": prof(
    "EXOCRINE_M3_CFTR_ZYMOGEN",
    "Potenciador Direto do Poro CFTR Mutado (Cl⁻/HCO₃⁻)",
    "Canal Apical CFTR",
    "Estabiliza Poro Aberto",
    "FLUIDIFICAÇÃO DE MUCO & NORMALIZAÇÃO DO SUOR",
    ["1. Ducto Exócrino","2. Abre Poro CFTR","3. Fluxo Cl⁻/HCO₃⁻ ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "pancrelipase": prof(
    "EXOCRINE_M3_CFTR_ZYMOGEN",
    "Reposição dos Grânulos de Zimogênio (Lipase/Amilase/Protease)",
    "Enzimas Ácinos Exócrinos",
    "Hidrólise Duodenal pH>5,5",
    "DIGESTÃO EXÓCRINA & FIM DA ESTEATORREIA",
    ["1. Microesfera Entérica","2. Libera no Duodeno","3. Hidrólise Nutrientes ✓"],
    COLORS.AmberEnzyme,
    COLORS.BioEmerald
  ),
  "fostamatinibe": prof(
    "SPLEEN_SYK_CALCINEURIN",
    "Metabólito R406 Inibe Quinase SYK (FcγR) no Baço",
    "Quinase SYK (Macrófago)",
    "Desliga Fagocitose FcγR",
    "PLAQUETAS POUPADAS DA DESTRUIÇÃO ESPLÊNICA",
    ["1. Ativação→R406","2. Bloqueia SYK Esplênica","3. Plaquetas Sobem ✓"],
    COLORS.OncologyViolet,
    COLORS.BioEmerald
  ),
  "tacrolimo": prof(
    "SPLEEN_SYK_CALCINEURIN",
    "Complexo FKBP12 -> Inibe Calcineurina em Timócitos/T",
    "FKBP12 + Calcineurina",
    "Retém NFAT Fora Núcleo",
    "BLOQUEIO SELETIVO DE IL-2 & TOLERÂNCIA IMUNE",
    ["1. Liga FKBP12 Timócito","2. Trava Calcineurina","3. Silencia Gene IL-2 ✓"],
    COLORS.ElectricCyan,
    COLORS.BioEmerald
  ),
  "anastrozol": prof(
    "GONADAL_AROMATASE_CYP17_ER",
    "Coordenação Triazol ao Heme da Aromatase (CYP19A1)",
    "Aromatase CYP19A1",
    "Bloqueia E1 / E2 (>97%)",
    "DEPLEÇÃO ESTROGÊNICA EM TUMORES RE+",
    ["1. Célula Granulosa/Estroma","2. Trava Heme CYP19A1","3. Estradiol Zera ✓"],
    COLORS.OncologyViolet,
    COLORS.BioEmerald
  ),
  "abiraterona": prof(
    "GONADAL_AROMATASE_CYP17_ER",
    "Inibição Seletiva CYP17A1 (17α-OH & C17,20-Liase)",
    "CYP17A1 (Leydig/Adrenal)",
    "Sem DHEA / Testosterona",
    "BLOQUEIO TOTAL DA SÍNTESE ANDROGÊNICA",
    ["1. Libera Abiraterona","2. Trava Dupla CYP17A1","3. Testosterona Zero ✓"],
    COLORS.AmberEnzyme,
    COLORS.CrimsonAlert
  ),
  "tamoxifeno": prof(
    "GONADAL_AROMATASE_CYP17_ER",
    "Bioativação CYP2D6→Endoxifeno -> Dobra Inibitória H12 ERα",
    "ERα Nuclear (Hélice H12)",
    "Endoxifeno + NCoR",
    "ANTAGONISMO SELETIVO DO RECEPTOR DE ESTROGÊNIO",
    ["1. CYP2D6 → Endoxifeno","2. Desloca Hélice H12","3. Silencia Proliferação ✓"],
    COLORS.ElectricCyan,
    COLORS.OncologyViolet
  ),
};

export function buildExclusiveSimulationFromDrug(drug: DrugEntity): CustomMolecularSimulation {
  const combined = `${drug.drugClass} ${drug.molecularTarget} ${drug.mechanismOfAction} ${drug.chemicalReaction} ${drug.cellularEffect}`.toLowerCase();
  const cellId = resolveCellType(drug).id;

  let cellularFlow: CellularFlowType = 'EXTERIOR_TO_MEMBRANE';
  if (['BACTERIA', 'PROTOZOARIO', 'FUNGO', 'VIRUS', 'HELMINTO'].includes(cellId)) {
    cellularFlow = 'PATHOGEN_ENVELOPE_TO_CORE';
  } else if (cellId === 'NEURONIO') {
    cellularFlow = 'SYNAPTIC_CLEFT_MODULATION';
  } else if (/nuclear|dna|rna|ppar|rxr|vdr|erα|transcri|fator|genôm|nf-?κb|nfat/.test(combined)) {
    cellularFlow = 'CYTOSOL_TO_NUCLEUS';
  } else if (/mitoc|atp sintase|ros|nao-b|mao|respirat|cardiolipina/.test(combined)) {
    cellularFlow = 'CYTOSOL_TO_MITOCHONDRIA';
  } else if (/exocit|grânulo|insulina|glucagon|vesíc|pth|zimog/.test(combined)) {
    cellularFlow = 'VESICLE_EXOCYTOSIS';
  } else if (/intracel|citosol|quinase|ampk|calcineurin|dhfr|cyp|sglt|atpase/.test(combined)) {
    cellularFlow = 'MEMBRANE_TO_CYTOSOL';
  }

  let interactionMode: InteractionModeType = 'INHIBITION';
  if (/covalen|irrevers|alquila|ponte s-s|acilação|cys\d+|ser\d+/.test(combined)) {
    interactionMode = 'COVALENT_BLOCK';
  } else if (/alostér|pam|potencia/.test(combined)) {
    interactionMode = 'ALLOSTERIC_PAM';
  } else if (/poro|lise|ruptura|osmótic|perforina/.test(combined)) {
    interactionMode = 'PORE_LYSIS';
  } else if (/sirna|silenc|gene|repress|transcri/.test(combined)) {
    interactionMode = 'GENE_SILENCING';
  } else if (/agonista|ativador|estimul|abre|abertura|reposit/.test(combined)) {
    interactionMode = 'ACTIVATION';
  }

  let moleculeShape: MoleculeShapeType = 'HEX_SMALL';
  if (/anticorpo|mab\b|igg|biespec|car-t|fab|biológic/.test(combined) || /mab$/i.test(drug.name)) {
    moleculeShape = 'ANTIBODY_Y';
  } else if (/peptíd|insulina|glp-1|glucagon|octreot|desmopress|oxitoc/.test(combined)) {
    moleculeShape = 'PEPTIDE_CHAIN';
  } else if (/pró-fármaco|profármaco|ativad|ciclo|aduto/.test(combined)) {
    moleculeShape = 'PRODRUG_RING';
  } else if (/íon|quel|lítio|zn²|mg²|fe²|ca²|bismuto|cisplat/.test(combined)) {
    moleculeShape = 'ION_COMPLEX';
  }

  const cofactorMatch = `${drug.chemicalReaction} ${drug.mechanismOfAction}`.match(
    /(ATP|NADPH|NADP\+|NADH|F420H₂|GSH|Glutationa|Mg²⁺|Ca²⁺|Zn²⁺|Cl⁻|Na⁺|K⁺|H⁺|AMPc|GMPc|IP3|Heme|Fe²⁺|FAD|THF|NO•)/i
  );
  const cofactorLabel = cofactorMatch
    ? `${cofactorMatch[1]} (${drug.cypRole ? drug.cypRole.split(',')[0].slice(0, 18) : 'Cofator Endógeno'})`.slice(0, 42)
    : (drug.cypRole ? drug.cypRole.slice(0, 32) : 'Cofator Intracelular');

  const rawSteps = resolveCellSteps(drug);
  const stageLabels = rawSteps.slice(0, 3).map((step, i) => {
    const clean = step.replace(/^\d+\.\s*/, '').trim();
    const short = clean.length > 24 ? `${clean.slice(0, 21)}...` : clean;
    return i === 2 ? `${i + 1}. ${short} ✓` : `${i + 1}. ${short}`;
  });

  const slug = drug.id.replace(/[^a-z0-9]+/gi, '_').slice(0, 28);
  const accentPalette = ['#00E5FF', '#10B981', '#F59E0B', '#818CF8', '#C084FC', '#14B8A6'];
  let hash = 0;
  for (let i = 0; i < drug.name.length; i++) {
    hash = (hash * 31 + drug.name.charCodeAt(i)) | 0;
  }
  const accentColor = accentPalette[Math.abs(hash) % accentPalette.length];
  const secondaryColor =
    interactionMode === 'PORE_LYSIS' || interactionMode === 'COVALENT_BLOCK'
      ? '#FB7185'
      : '#10B981';

  const targetShort = (drug.molecularTarget || 'Alvo Molecular').slice(0, 36);
  const reactionShort = (drug.chemicalReaction || drug.mechanismOfAction || 'Cascata Bioquímica').slice(0, 42);
  const outcomeShort = (drug.cellularEffect || 'Resposta Celular Estabelecida').toUpperCase().slice(0, 48);

  return {
    archetype: `CUSTOM_${slug.toUpperCase()}`,
    title: `${drug.name}: ${targetShort}`,
    targetLabel: targetShort,
    cofactorLabel,
    reactantLabel: reactionShort,
    pathwayLabel: (drug.phase1Pathway || drug.drugClass || 'Via Intracelular').slice(0, 40),
    outcomeBanner: outcomeShort,
    stageLabels,
    accentColor,
    secondaryColor,
    cellularFlow,
    interactionMode,
    moleculeShape,
    generatedByAi: Boolean(drug.isAiGenerated && !drug.isManualCustom),
    generatedAtMillis: drug.createdAtMillis || Date.now(),
  };
}

export function resolveMechanismVisualProfile(drug: DrugEntity | null | undefined): MechanismVisualProfile {
  if (!drug) {
    return {
      ...BY_ID["pretomanid"],
      drugId: "pretomanid",
    };
  }
  if (drug.customSimulation) {
    const sim = drug.customSimulation;
    return {
      drugId: drug.id,
      archetype: sim.archetype,
      title: sim.title,
      targetLabel: sim.targetLabel,
      reactantLabel: sim.reactantLabel,
      outcomeBanner: sim.outcomeBanner,
      stageLabels: sim.stageLabels,
      accentColor: sim.accentColor,
      secondaryColor: sim.secondaryColor,
      customSimulation: sim,
    };
  }
  if (drug.isAiGenerated || drug.isManualCustom) {
    const sim = buildExclusiveSimulationFromDrug(drug);
    return {
      drugId: drug.id,
      archetype: sim.archetype,
      title: sim.title,
      targetLabel: sim.targetLabel,
      reactantLabel: sim.reactantLabel,
      outcomeBanner: sim.outcomeBanner,
      stageLabels: sim.stageLabels,
      accentColor: sim.accentColor,
      secondaryColor: sim.secondaryColor,
      customSimulation: sim,
    };
  }
  const hit = BY_ID[drug.id] ?? EXPANDED_BY_ID[drug.id];
  if (hit) {
    return { ...hit, drugId: drug.id };
  }
  return { ...resolveFromDrugText(drug), drugId: drug.id };
}

function resolveFromDrugText(drug: DrugEntity): MechanismVisualProfile {
  const text = `${drug.drugClass} ${drug.molecularTarget} ${drug.mechanismOfAction} ${drug.chemicalReaction}`.toLowerCase();
  const cellId = resolveCellType(drug).id;

  switch (cellId) {
    case "BACTERIA":
      if (text.includes("girase") || text.includes("gyra") || text.includes("topoisomerase")) return BY_ID["ciprofloxacino"];
      if (text.includes("pbp") || text.includes("β-lactâm") || text.includes("peptidoglicano")) return BY_ID["amoxicilina"];
      if (text.includes("50s") || text.includes("23s")) return BY_ID["azitromicina"];
      if (text.includes("30s") || text.includes("16s")) return BY_ID["doxiciclina"];
      if (text.includes("rpob") || text.includes("rna polimerase")) return BY_ID["rifampicina"];
      if (text.includes("inha") || text.includes("katg") || text.includes("micólico")) return BY_ID["isoniazida"];
      if (text.includes("ddn") || text.includes("f420") || text.includes("atp sintase")) return BY_ID["pretomanid"];
      return prof(
        "BACT_PBP_LYSIS",
        `Ação Antimicrobiana: ${drug.molecularTarget.slice(0, 32)}`,
        drug.molecularTarget.slice(0, 26),
        drug.drugClass.slice(0, 22),
        "ERRADICAÇÃO BACTERIANA",
        ["1. Captação", "2. Inibição Alvo", "3. Morte Bacilar ✓"],
        COLORS.BioEmerald,
        COLORS.AmberEnzyme
      );
    case "FUNGO":
      if (text.includes("ergosterol") && text.includes("poro")) return BY_ID["anfotericina_b"];
      if (text.includes("glucana") || text.includes("fks")) return BY_ID["caspofungina"];
      return BY_ID["fluconazol"];
    case "VIRUS":
      if (text.includes("neuraminidase") || text.includes("siálico")) return BY_ID["oseltamivir"];
      if (text.includes("integrase") || text.includes("mg")) return BY_ID["dolutegravir"];
      return BY_ID["aciclovir"];
    case "PROTOZOARIO":
      return BY_ID["primaquina"];
    case "HELMINTO":
      return BY_ID["albendazol"];
    case "NEURONIO":
      if (text.includes("gaba-a") || text.includes("cl⁻")) return BY_ID["zuranolona"];
      if (text.includes("nalox")) return BY_ID["naloxona"];
      if (text.includes("opioid") || text.includes("mor")) return BY_ID["morfina"];
      if (text.includes("nmda")) return BY_ID["memantina"];
      if (text.includes("ache") || text.includes("colinesterase")) return BY_ID["donepezila"];
      if (text.includes("mao") || text.includes("dopamina")) return BY_ID["levodopa"];
      if (text.includes("sert") || text.includes("serotonina")) return BY_ID["sertralina"];
      if (text.includes("nav") || text.includes("sódio")) return BY_ID["carbamazepina"];
      return prof(
        "NEURO_GABAA_PAM",
        `Modulação Neuronal: ${drug.molecularTarget.slice(0, 30)}`,
        drug.molecularTarget.slice(0, 26),
        "Modulação Iônica",
        "EQUILÍBRIO SINÁPTICO ESTABELECIDO",
        ["1. Ligação Receptor", "2. Sinal Sináptico", "3. Resposta SNC ✓"],
        COLORS.ElectricCyan,
        COLORS.BioEmerald
      );
    case "CELULA_TUMORAL":
      if (text.includes("pd-1") || text.includes("pd-l1") || text.includes("ctla")) return BY_ID["nivolumabe"];
      if (text.includes("adc") || text.includes("catepsina")) return BY_ID["trastuzumabe_deruxtecana"];
      if (text.includes("car-t") || text.includes("biespecíf") || text.includes("cd3")) return BY_ID["blinatumomabe"];
      if (text.includes("adcc") || text.includes("nk")) return BY_ID["trastuzumabe"];
      if (text.includes("dna") || text.includes("dhfr") || text.includes("alquil")) return BY_ID["ciclofosfamida"];
      return BY_ID["zongertinibe"];
    case "CARDIOMIOCITO":
      if (text.includes("atpase")) return BY_ID["digoxina"];
      if (text.includes("muscarín") || text.includes("m2")) return BY_ID["atropina"];
      if (text.includes("gcgr") || text.includes("ampc")) return BY_ID["glucagon"];
      if (text.includes("nav")) return BY_ID["amitriptilina"];
      return BY_ID["diltiazem"];
    case "NEFRON":
      if (text.includes("megalin") || text.includes("lisossom")) return BY_ID["gentamicina"];
      if (text.includes("enac") || text.includes("aqp2")) return BY_ID["litio"];
      return BY_ID["dapagliflozina"];
    case "HEPATOCITO":
      if (text.includes("hmg-coa") || text.includes("estatina")) return BY_ID["sinvastatina"];
      if (text.includes("insulina") || text.includes("glp-1")) return BY_ID["insulina"];
      if (text.includes("glutationa") || text.includes("gsh")) return BY_ID["nac"];
      if (text.includes("napqi")) return BY_ID["paracetamol"];
      if (text.includes("adh")) return BY_ID["fomepizol"];
      if (text.includes("vitamina k") || text.includes("vkor")) return BY_ID["vitamina_k"];
      if (text.includes("comt")) return BY_ID["entacapona"];
      return BY_ID["efavirenz"];
    case "ENTEROCITO":
      if (text.includes("glp-1")) return BY_ID["semaglutida"];
      if (text.includes("sur1") || text.includes("k_atp")) return BY_ID["gliclazida"];
      if (text.includes("ampk")) return BY_ID["metformina"];
      if (text.includes("5-ht3")) return BY_ID["ondansetrona"];
      if (text.includes("cox")) return BY_ID["aspirina"];
      return BY_ID["carbidopa"];
    case "EPITELIO_BRONQUICO":
      if (text.includes("gm-csf")) return BY_ID["gmcsf"];
      return BY_ID["dexametasona"];
    case "CELULA_BETA_PANCREATICA":
      if (text.includes("diazóx") || text.includes("abridor")) return EXPANDED_BY_ID["diazoxido"];
      if (text.includes("dpp-4") || text.includes("glp-1")) return EXPANDED_BY_ID["sitagliptina"];
      return BY_ID["gliclazida"];
    case "CELULA_ALFA_PANCREATICA":
      if (text.includes("amilina") || text.includes("amy")) return EXPANDED_BY_ID["pramlintida"];
      return EXPANDED_BY_ID["octreotida"];
    case "CELULA_GAMA_PANCREATICA":
      if (text.includes("muscarín") || text.includes("m3")) return EXPANDED_BY_ID["betanecol"];
      return EXPANDED_BY_ID["lanreotida"];
    case "ENDOTELIO_VASCULAR":
      if (text.includes("pde5") || text.includes("nitrato") || text.includes("cav1.2") || text.includes("cálcio")) {
        return EXPANDED_BY_ID["sildenafila"];
      }
      return EXPANDED_BY_ID["losartana"];
    case "PLAQUETA":
      if (text.includes("cox-1") || text.includes("ser530")) return BY_ID["aspirina"];
      if (text.includes("gpiib") || text.includes("integrina")) return EXPANDED_BY_ID["tirofibana"];
      return EXPANDED_BY_ID["clopidogrel"];
    case "CELULA_IMUNE_MASTOCITO":
      if (text.includes("calcineurin") || text.includes("cd20")) return EXPANDED_BY_ID["ciclosporina"];
      return EXPANDED_BY_ID["loratadina"];
    case "CELULA_PARIETAL_GASTRICA":
      if (text.includes("h2") || text.includes("histam")) return EXPANDED_BY_ID["famotidina"];
      return EXPANDED_BY_ID["omeprazol"];
    case "MUSCULO_LISO_BRONQUICO":
      if (text.includes("muscarín") || text.includes("m3")) return EXPANDED_BY_ID["tiotropio"];
      return EXPANDED_BY_ID["salbutamol"];
    case "ADIPOCITO_MUSCULO":
      if (text.includes("β3") || text.includes("beta3")) return EXPANDED_BY_ID["mirabegrona"];
      return EXPANDED_BY_ID["pioglitazona"];
    case "OSSO_OSTEOCLASTO":
      if (text.includes("rankl")) return EXPANDED_BY_ID["denosumabe"];
      return EXPANDED_BY_ID["alendronato"];
    case "TIREOCITO":
      if (text.includes("tpo") || text.includes("peroxidase")) return EXPANDED_BY_ID["metimazol"];
      return EXPANDED_BY_ID["levotiroxina"];
    case "UROTELIO_PROSTATA":
      if (text.includes("5α") || text.includes("redutase")) return EXPANDED_BY_ID["finasterida"];
      return EXPANDED_BY_ID["tansulosina"];
    case "CELULA_HIPOFISARIA":
      if (text.includes("gnrh") || text.includes("lh") || text.includes("fsh")) return EXPANDED_BY_ID["leuprolida"];
      if (text.includes("adh") || text.includes("vasopress") || text.includes("v2")) return EXPANDED_BY_ID["desmopressina"];
      return EXPANDED_BY_ID["cabergolina"];
    case "CELULA_PARATIREOIDE":
      if (text.includes("vdr") || text.includes("vitamina d") || text.includes("calcitriol")) return EXPANDED_BY_ID["calcitriol"];
      return EXPANDED_BY_ID["cinacalcete"];
    case "CELULA_ADRENOCORTICAL":
      if (text.includes("cyp11") || text.includes("cortisol")) return EXPANDED_BY_ID["metirapona"];
      if (text.includes("feocrom") || text.includes("α1") || text.includes("catecolam")) return EXPANDED_BY_ID["fentolamina"];
      return EXPANDED_BY_ID["fludrocortisona"];
    case "CELULA_ACINAR_EXOCRINA":
      if (text.includes("cftr") || text.includes("cl⁻")) return EXPANDED_BY_ID["ivacaftor"];
      if (text.includes("lipase") || text.includes("zimog") || text.includes("amilase")) return EXPANDED_BY_ID["pancrelipase"];
      return EXPANDED_BY_ID["pilocarpina"];
    case "CELULA_ESPLENICA_TIMOCITO":
      if (text.includes("calcineur") || text.includes("fkbp") || text.includes("nfat")) return EXPANDED_BY_ID["tacrolimo"];
      return EXPANDED_BY_ID["fostamatinibe"];
    case "CELULA_GONADAL":
      if (text.includes("cyp17") || text.includes("testoster") || text.includes("andro")) return EXPANDED_BY_ID["abiraterona"];
      if (text.includes("erα") || (text.includes("estrog") && text.includes("serm"))) return EXPANDED_BY_ID["tamoxifeno"];
      return EXPANDED_BY_ID["anastrozol"];
  }
}

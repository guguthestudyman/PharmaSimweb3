import type { DrugEntity } from '../types/pharma';
import { FEATURED_AND_TB_DRUGS } from './seeds/featuredAndTbDrugs';
import { ANTIMICROBIAL_DRUGS } from './seeds/antimicrobialDrugs';
import { CNS_DRUGS } from './seeds/cnsDrugs';
import { ENDO_ONCO_DRUGS } from './seeds/endoOncoDrugs';
import { ENDOCRINE_EXOCRINE_DRUGS } from './seeds/endocrineExocrineDrugs';
import { EXPANDED_HUMAN_CELL_DRUGS } from './seeds/expandedHumanCellDrugs';
import { EXPANDED_MICROBE_DRUGS } from './seeds/expandedMicrobeDrugs';
import { TOX_AND_CLINICAL_DRUGS } from './seeds/toxAndClinicalDrugs';

export const SEED_DRUGS: DrugEntity[] = [
  ...FEATURED_AND_TB_DRUGS,
  ...ANTIMICROBIAL_DRUGS,
  ...CNS_DRUGS,
  ...ENDO_ONCO_DRUGS,
  ...TOX_AND_CLINICAL_DRUGS,
  ...EXPANDED_HUMAN_CELL_DRUGS,
  ...EXPANDED_MICROBE_DRUGS,
  ...ENDOCRINE_EXOCRINE_DRUGS,
];

/**
 * Matches Room query:
 * ORDER BY isFeaturedDocDrug DESC, isAiGenerated DESC, name ASC
 */
export function sortCatalogDrugs(drugs: DrugEntity[]): DrugEntity[] {
  return [...drugs].sort((a, b) => {
    if (a.isFeaturedDocDrug !== b.isFeaturedDocDrug) {
      return a.isFeaturedDocDrug ? -1 : 1;
    }
    if (a.isAiGenerated !== b.isAiGenerated) {
      return a.isAiGenerated ? -1 : 1;
    }
    return a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' });
  });
}

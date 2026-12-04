/** RizalNet — canonical identities, independent of the graph UI.
 * Research inventories remain unchanged. Matching a record is not evidence
 * that every claimed appearance or biography has been verified.
 */
import {
  noliCharacters, noliUnnamedIndividuals, noliHistoricalLiteraryReferences,
  type CharacterRecord, type NovelId,
} from './noliCharacterInventory';
import {
  filiCharacters, filiUnnamedIndividuals, filiHistoricalLiteraryReferences,
} from './filiCharacterInventory';

export type NovelView = NovelId | 'both';
export interface CharacterIdentity {
  id: string;
  name: string;
  aliases: string[];
  appearances: Partial<Record<NovelId, CharacterRecord>>;
}

// Maintain compatibility with existing graph characterId values.
// Selo's identity is linked explicitly in El Filibusterismo, chapter IV.
// Source: https://www.gutenberg.org/ebooks/10676
const idOverrides: Readonly<Record<string, string>> = {
  ibarra: 'crisostomo-ibarra',
  maria: 'maria-clara',
  'mountain-grandfather': 'selo',
};

export function canonicalCharacterId(id: string): string {
  return idOverrides[id] ?? id;
}

const sourceInventories: Record<NovelId, CharacterRecord[]> = {
  noli: [...noliCharacters, ...noliUnnamedIndividuals, ...noliHistoricalLiteraryReferences],
  fili: [...filiCharacters, ...filiUnnamedIndividuals, ...filiHistoricalLiteraryReferences],
};

const identityById = new Map<string, CharacterIdentity>();
for (const novel of ['noli', 'fili'] as const) {
  for (const record of sourceInventories[novel]) {
    const id = canonicalCharacterId(record.id);
    const identity = identityById.get(id) ?? {
      id, name: record.name, aliases: [], appearances: {},
    };
    if (identity.appearances[novel]) {
      throw new Error(`Duplicate appearance: ${novel}:${id}`);
    }
    // Use actual source membership, not the other novel claims in record.novels.
    identity.appearances[novel] = record;
    identity.aliases = [...new Set([...identity.aliases, record.name, ...(record.aliases ?? [])])];
    if (id === 'selo' && novel === 'fili') identity.name = record.name;
    identityById.set(id, identity);
  }
}

export const characterIdentities: CharacterIdentity[] = [...identityById.values()];
export const sharedCharacterIdentities = characterIdentities.filter(
  character => character.appearances.noli && character.appearances.fili,
);

export function getCharacterIdentity(id: string): CharacterIdentity | undefined {
  return identityById.get(canonicalCharacterId(id));
}

export function getCharacterAppearance(id: string, novel: NovelId): CharacterRecord | undefined {
  return getCharacterIdentity(id)?.appearances[novel];
}

// Keep research-only and candidate records searchable in the inventory, but
// preserve the source's per-novel graph eligibility until the audit is complete.
export function getCharactersForView(view: NovelView, graphOnly = false): CharacterIdentity[] {
  const novels: NovelId[] = view === 'both' ? ['noli', 'fili'] : [view];
  return characterIdentities.filter(character => novels.some(novel => {
    const appearance = character.appearances[novel];
    return appearance !== undefined && (!graphOnly || appearance.graphEligible);
  }));
}

function normalize(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

export function searchCharacterIdentities(query: string, view: NovelView = 'both', graphOnly = false): CharacterIdentity[] {
  const term = normalize(query);
  if (!term) return [];
  return getCharactersForView(view, graphOnly).filter(character =>
    [character.name, ...character.aliases].some(name => normalize(name).includes(term)),
  );
}

// Deliberately separate uncertain or same-title records; do not merge by name.
export const identityReviewNotes = [
  { ids: ['captain-general', 'fili-captain-general'], decision: 'keep-separate', reason: 'Same office is not evidence of the same officeholder.' },
  { ids: ['lucia', 'lucia-tales'], decision: 'review', reason: 'Same name alone is insufficient; retain separate records until family history and source passages are reconciled.' },
  { ids: ['basilio', 'capitan-basilio'], decision: 'keep-separate', reason: 'Sisa’s son and the town notable are different people.' },
  { ids: ['maria-clara', 'nun-santa-clara'], decision: 'review', reason: 'The identity of the nun in the Noli epilogue is not explicit.' },
] as const;

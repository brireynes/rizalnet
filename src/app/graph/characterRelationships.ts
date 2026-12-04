/** RizalNet — first-pass relationship inventory.
 * Chapter references are research anchors, not an exhaustive textual audit.
 * All records require chapter-level editorial verification before final publication.
 * No UI or existing inventory files are modified.
 */
import { canonicalCharacterId, getCharacterIdentity } from "./characterIdentityMap";
import type { NovelId } from "./noliCharacterInventory";

export type RelationshipType = "family" | "romantic" | "ally" | "conflict" | "mentor" | "association";
export interface CharacterRelationship {
  id: string;
  novel: NovelId;
  source: string;
  target: string;
  type: RelationshipType;
  label: string;
  chapters: string[];
  verificationStatus: "needs_review";
  supplementary: boolean;
  sourceUrl: string;
}
export const RELATIONSHIP_COLORS: Record<RelationshipType, string> = {
  family: "#7d6b9f", romantic: "#c05a83", ally: "#45956c",
  conflict: "#b8483f", mentor: "#b58a40", association: "#86765d",
};
const sources: Record<NovelId, string> = {
  noli: "https://www.gutenberg.org/ebooks/6737",
  fili: "https://www.gutenberg.org/ebooks/10676",
};
type Row = [NovelId, string, string, RelationshipType, string, string];
const rows: Row[] = [
  ["noli", "ibarra", "maria", "romantic", "Betrothed", "VII"],
  ["noli", "ibarra", "rafael", "family", "Father and son", "IV"],
  ["noli", "rafael", "don-saturnino", "family", "Father and son", "X"],
  ["noli", "don-saturnino", "don-pedro-eibarramendia", "family", "Father and son", "L"],
  ["noli", "ibarra", "elias", "ally", "Mutual rescue and assistance", "XXIII, LXI"],
  ["noli", "ibarra", "damaso", "conflict", "Public confrontation", "XXXIV"],
  ["noli", "ibarra", "tasyo", "mentor", "Advice on school project", "XXV"],
  ["noli", "ibarra", "schoolmaster", "ally", "Educational reform", "XIX"],
  ["noli", "ibarra", "nor-juan", "association", "School construction", "XXVI, XXXII"],
  ["noli", "ibarra", "captain-general", "ally", "Official support", "XXXVII"],
  ["noli", "ibarra", "lucas", "conflict", "Demand for compensation; conspiracy", "XLI, LV"],
  ["noli", "ibarra", "yellow-man", "conflict", "Attempt on Ibarra's life", "XXXII"],
  ["noli", "rafael", "damaso", "conflict", "Persecution and exhumation", "IV, XIII"],
  ["noli", "rafael", "guevara", "ally", "Friend and defender", "IV"],
  ["noli", "rafael", "schoolmaster", "ally", "Supported the teacher", "XIX"],
  ["noli", "damaso", "maria", "family", "Biological father and daughter", "LX"],
  ["noli", "maria", "pia", "family", "Mother and daughter", "VI, LX"],
  ["noli", "maria", "tiago", "family", "Father who raised her", "VI"],
  ["noli", "tiago", "pia", "family", "Husband and wife", "VI"],
  ["noli", "maria", "isabel", "family", "Caregiver and relative", "VI, VII"],
  ["noli", "isabel", "tiago", "family", "Cousins", "VI"],
  ["noli", "damaso", "tiago", "association", "Family friend and religious influence", "VI"],
  ["noli", "maria", "linares", "romantic", "Proposed marriage", "XLIII, LX"],
  ["noli", "maria", "salvi", "conflict", "Unwanted attention", "XXIV, LX"],
  ["noli", "victorina", "tiburcio", "family", "Married couple", "XLII"],
  ["noli", "victorina", "linares", "association", "Introduces Linares", "XLII"],
  ["noli", "linares", "carlicos", "association", "Letter of introduction", "XLII, XLIII"],
  ["noli", "alferez", "consolacion", "family", "Married couple", "XI, XXXIX"],
  ["noli", "alferez", "salvi", "conflict", "Rival local authorities", "XI"],
  ["noli", "consolacion", "sisa", "conflict", "Mistreatment", "XXXIX"],
  ["noli", "sisa", "basilio", "family", "Mother and son", "XVI, LXIII"],
  ["noli", "sisa", "crispin", "family", "Mother and son", "XV, XVI"],
  ["noli", "basilio", "crispin", "family", "Brothers", "XV"],
  ["noli", "sisa", "pedro-sisa", "family", "Married couple", "XVI"],
  ["noli", "chief-sexton", "crispin", "conflict", "Accusation and punishment", "XV"],
  ["noli", "chief-sexton", "basilio", "conflict", "Harsh treatment", "XV"],
  ["noli", "basilio", "elias", "association", "Final encounter", "LXIII"],
  ["noli", "basilio", "selo", "ally", "Shelter and care", "LXIII"],
  ["noli", "basilio", "lucia", "ally", "Assistance on the journey", "LXIII"],
  ["noli", "selo", "lucia", "family", "Grandfather and granddaughter", "LXIII"],
  ["noli", "filipo", "doray", "family", "Married couple", "XIV"],
  ["noli", "filipo", "capitan-basilio", "conflict", "Opposing town factions", "XX"],
  ["noli", "filipo", "tasyo", "association", "Discussion of town affairs", "XIV, LIII"],
  ["noli", "sibyla", "old-priest", "association", "Consultation", "IX"],
  ["noli", "capitan-basilio", "sinang", "family", "Father and daughter", "XXIII"],
  ["noli", "capitana-tika", "sinang", "family", "Mother and daughter", "XXIII"],
  ["noli", "maria", "sinang", "ally", "Friends", "XXIII, XXIV"],
  ["noli", "maria", "iday", "ally", "Friends", "XXIII"],
  ["noli", "maria", "neneng", "ally", "Friends", "XXIII"],
  ["noli", "maria", "victoria", "ally", "Friends", "XXIII"],
  ["noli", "maria", "andeng", "association", "Foster sisters", "VII, XXIII"],
  ["noli", "sinang", "victoria", "family", "Cousins", "XXIII"],
  ["noli", "leon", "iday", "romantic", "Sweethearts", "XXIII"],
  ["noli", "albino", "victoria", "romantic", "Courtship", "XXIII"],
  ["noli", "albino", "salvi", "conflict", "Dispute over the game", "XXIV"],
  ["noli", "maria", "leper", "ally", "Gives him her locket", "XXVII"],
  ["noli", "gravedigger", "ibarra", "association", "Reports fate of father's remains", "XIII"],
  ["noli", "elias", "tandang-pablo", "ally", "Appeal to postpone violence", "XLV"],
  ["noli", "bruno", "tarsilo", "family", "Brothers", "XLVI"],
  ["noli", "bruno", "tarsilo-bruno-father", "family", "Father and son", "XLVI"],
  ["noli", "tarsilo", "tarsilo-bruno-father", "family", "Father and son", "XLVI"],
  ["noli", "lucas", "bruno", "association", "Recruitment for uprising", "XLVI"],
  ["noli", "lucas", "tarsilo", "association", "Recruitment for uprising", "XLVI"],
  ["noli", "lucas", "yellow-man", "family", "Brothers", "XLI"],
  ["noli", "alferez", "tarsilo", "conflict", "Interrogation and torture", "LVII"],
  ["noli", "tinong", "tinchang", "family", "Married couple", "LIX"],
  ["noli", "tinong", "don-primitivo", "family", "Cousins", "LIX"],
  ["noli", "tinong", "ibarra", "association", "Invitation and acquaintance", "II, LIX"],
  ["noli", "elias", "elias-father", "family", "Father and son", "L"],
  ["noli", "elias", "elias-mother", "family", "Mother and son", "L"],
  ["noli", "elias", "elias-twin-sister", "family", "Twins", "L"],
  ["noli", "elias-father", "elias-mother", "family", "Parents of the twins", "L"],
  ["noli", "elias-grandfather", "elias-grandmother", "family", "Married couple", "L"],
  ["noli", "elias-grandfather", "elias-father", "family", "Father and son", "L"],
  ["noli", "elias-grandmother", "elias-father", "family", "Mother and son", "L"],
  ["noli", "elias-grandfather", "balat", "family", "Father and son", "L"],
  ["noli", "elias-grandmother", "balat", "family", "Mother and son", "L"],
  ["noli", "balat", "elias-father", "family", "Brothers", "L"],
  ["noli", "elias", "balat", "family", "Nephew and uncle", "L"],
  ["noli", "don-pedro-eibarramendia", "elias-grandfather", "conflict", "False accusation", "L, LIV"],
  ["noli", "elias-twin-sister", "elias-sister-fiance", "romantic", "Engagement", "L"],
  ["noli", "capitana-tinay", "antonio", "family", "Mother and son", "XXXV"],
  ["noli", "kapitan-martin", "luis-chiquito", "association", "Correspondents", "XXVIII"],
  ["noli", "andong", "andong-mother-in-law", "family", "In-laws", "LVII"],
  ["noli", "abbess-santa-clara", "nun-santa-clara", "conflict", "Dismisses her complaint", "Epilogue"],
  ["noli", "elias", "salome", "romantic", "Sweethearts", "Omitted chapter: Elías y Salomé"],
  ["fili", "ibarra", "maria", "romantic", "Lost love", "VII, XXIII"],
  ["fili", "ibarra", "basilio", "ally", "Attempts to recruit Basilio", "VII, XXXIII"],
  ["fili", "ibarra", "fili-captain-general", "association", "Influential adviser", "I, XI"],
  ["fili", "ibarra", "florentino", "ally", "Receives refuge and counsel", "XXXIX"],
  ["fili", "ibarra", "isagani", "conflict", "Isagani frustrates the plot", "XXXV"],
  ["fili", "ibarra", "quiroga", "association", "Business dealings and coercion", "XVI"],
  ["fili", "ibarra", "tales", "association", "Visit and exchange of possessions", "X"],
  ["fili", "ibarra", "timoteo", "association", "Wedding patron", "XXXIV, XXXV"],
  ["fili", "basilio", "juli", "romantic", "Betrothed", "IV, VIII"],
  ["fili", "basilio", "tiago", "association", "Patron and student-servant", "VI"],
  ["fili", "basilio", "sisa", "family", "Mother and son", "VI"],
  ["fili", "basilio", "crispin", "family", "Brothers", "VI"],
  ["fili", "basilio", "isagani", "ally", "Student friends", "II, XXXV"],
  ["fili", "isagani", "florentino", "family", "Nephew and uncle", "II"],
  ["fili", "isagani", "paulita", "romantic", "Sweethearts", "II, XXIV"],
  ["fili", "paulita", "juanito", "romantic", "Married couple", "XXXIV"],
  ["fili", "isagani", "juanito", "conflict", "Romantic rivals", "XXIV, XXXIV"],
  ["fili", "paulita", "victorina", "family", "Niece and aunt", "XXIV"],
  ["fili", "victorina", "tiburcio", "family", "Married couple", "I, XXIV"],
  ["fili", "tiburcio", "florentino", "ally", "Receives shelter", "I"],
  ["fili", "juanito", "timoteo", "family", "Father and son", "XXXIV"],
  ["fili", "juli", "tales", "family", "Father and daughter", "IV"],
  ["fili", "tales", "selo", "family", "Father and son", "IV"],
  ["fili", "juli", "selo", "family", "Grandfather and granddaughter", "IV, VIII"],
  ["fili", "tales", "tano", "family", "Father and son", "IV"],
  ["fili", "tales", "lucia-tales", "family", "Father and daughter", "IV"],
  ["fili", "juli", "tano", "family", "Siblings", "IV"],
  ["fili", "juli", "lucia-tales", "family", "Sisters", "IV"],
  ["fili", "tales", "fili-tales-wife", "family", "Married couple", "IV"],
  ["fili", "fili-tales-wife", "juli", "family", "Mother and daughter", "IV"],
  ["fili", "fili-tales-wife", "tano", "family", "Mother and son", "IV"],
  ["fili", "fili-tales-wife", "lucia-tales", "family", "Mother and daughter", "IV"],
  ["fili", "tales", "fili-friar-administrator", "conflict", "Land dispute", "IV, X"],
  ["fili", "tales", "fili-new-tenant", "conflict", "Land dispossession", "X"],
  ["fili", "juli", "penchang", "association", "Servant and employer", "VIII, IX"],
  ["fili", "juli", "hermana-bali", "association", "Advice and accompaniment", "XXX"],
  ["fili", "juli", "camorra", "conflict", "Abuse of authority", "XXX"],
  ["fili", "tiago", "irene", "association", "Confessor and adviser", "XXIX"],
  ["fili", "basilio", "irene", "conflict", "Inheritance dispute", "XXIX"],
  ["fili", "makaraig", "isagani", "ally", "Spanish academy campaign", "XIV"],
  ["fili", "makaraig", "sandoval", "ally", "Spanish academy campaign", "XIV"],
  ["fili", "makaraig", "pecson", "ally", "Spanish academy campaign", "XIV"],
  ["fili", "makaraig", "tadeo", "association", "Student group", "XXV"],
  ["fili", "isagani", "sandoval", "ally", "Student campaign", "XIV"],
  ["fili", "isagani", "pecson", "ally", "Student campaign", "XIV"],
  ["fili", "isagani", "pasta", "association", "Seeks advice on academy", "XV"],
  ["fili", "makaraig", "custodio", "conflict", "Academy petition decision", "XX"],
  ["fili", "makaraig", "irene", "association", "Seeks backing for petition", "XIV"],
  ["fili", "custodio", "pepay", "association", "Intermediary for petition", "XIV, XXII"],
  ["fili", "isagani", "fernandez", "mentor", "Debate on education", "XXVII"],
  ["fili", "placido", "millon", "conflict", "Humiliation in physics class", "XIII"],
  ["fili", "placido", "juanito", "association", "Classmates", "XII, XIII"],
  ["fili", "placido", "cabesang-andang", "family", "Mother and son", "XIX"],
  ["fili", "placido", "ibarra", "association", "Encounter after leaving class", "XIX"],
  ["fili", "salvi", "leeds", "conflict", "Disturbed by the performance", "XVIII"],
  ["fili", "sinong", "basilio", "association", "Travel to San Diego", "V"],
  ["fili", "capitan-basilio", "sinang", "family", "Father and daughter", "VI"],
  ["fili", "capitan-basilio", "capitana-tika", "family", "Married couple", "VI"],
  ["fili", "florentino", "fili-florentino-mother", "family", "Mother and son", "II"],
  ["fili", "florentino", "fili-florentino-sweetheart", "romantic", "Former sweetheart", "II"],
  ["fili", "tano", "mautang", "association", "Fellow soldiers", "XXXVIII"],
  ["fili", "tano", "selo", "family", "Grandfather and grandson", "IV, XXXVIII"],
];

export const characterRelationships: CharacterRelationship[] = rows.map(
  ([novel, rawSource, rawTarget, type, label, chapter]) => {
    const source = canonicalCharacterId(rawSource);
    const target = canonicalCharacterId(rawTarget);
    return {
      id: `${novel}:${source}:${target}:${type}`, novel, source, target, type, label,
      chapters: chapter.split(", "), verificationStatus: "needs_review",
      supplementary: chapter.startsWith("Omitted chapter"), sourceUrl: sources[novel],
    };
  },
);

// By default return only links whose endpoints are eligible in the respective novel.
// Supplementary material and research-only nodes can be requested separately.
export function getRelationshipsForView(
  view: NovelId | "both", graphOnly = true, includeSupplementary = false,
): CharacterRelationship[] {
  return characterRelationships.filter(edge => {
    if (view !== "both" && edge.novel !== view) return false;
    if (!includeSupplementary && edge.supplementary) return false;
    const a = getCharacterIdentity(edge.source)?.appearances[edge.novel];
    const b = getCharacterIdentity(edge.target)?.appearances[edge.novel];
    return !!a && !!b && (!graphOnly || (a.graphEligible && b.graphEligible));
  });
}

export function getCharacterRelationships(
  id: string, view: NovelId | "both" = "both", graphOnly = true, includeSupplementary = false,
): CharacterRelationship[] {
  const canonicalId = canonicalCharacterId(id);
  return getRelationshipsForView(view, graphOnly, includeSupplementary).filter(
    edge => edge.source === canonicalId || edge.target === canonicalId,
  );
}

/**
 * RizalNet — Cytoscape data adapter.
 *
 * Converts the research inventories and relationship records into Cytoscape
 * elements without changing the inventories or the graph UI.
 *
 * Research note: relationship records currently carry `needs_review` status.
 * The adapter only includes relationships whose two endpoint records are
 * marked graphEligible for the selected novel.
 */

import type { ElementDefinition } from "cytoscape";
import {
  getCharactersForView,
  type NovelView,
} from "./characterIdentityMap";
import {
  getRelationshipsForView,
  RELATIONSHIP_COLORS,
  type CharacterRelationship,
} from "./characterRelationships";
import type { NovelId } from "./noliCharacterInventory";

const NOVEL_COLORS: Record<NovelId, string> = {
  noli: "#31655e",
  fili: "#92503d",
};

function getVisibleAppearances(
  identity: ReturnType<typeof getCharactersForView>[number],
  view: NovelView,
) {
  const candidates: NovelId[] = view === "both" ? ["noli", "fili"] : [view];

  return candidates.flatMap((novel) => {
    const appearance = identity.appearances[novel];
    return appearance?.graphEligible ? [{ novel, appearance }] : [];
  });
}

function buildNode(
  identity: ReturnType<typeof getCharactersForView>[number],
  view: NovelView,
): ElementDefinition {
  const visibleAppearances = getVisibleAppearances(identity, view);
  const visibleNovels = visibleAppearances.map(({ novel }) => novel);
  const isShared = visibleNovels.includes("noli") && visibleNovels.includes("fili");

  // In a single-novel view, use the name printed in that novel. In Both view,
  // use the canonical identity name and retain other names in `aliases`.
  const label =
    view === "both"
      ? identity.name
      : visibleAppearances[0]?.appearance.name ?? identity.name;

  const color =
    view === "both"
      ? isShared
        ? "#b58a40"
        : NOVEL_COLORS[visibleNovels[0] ?? "noli"]
      : NOVEL_COLORS[view];

  const rolesByNovel: Partial<Record<NovelId, string>> = {};
  const biosByNovel: Partial<Record<NovelId, string>> = {};
  const firstAppearances: Partial<Record<NovelId, string>> = {};
  const categoriesByNovel: Partial<Record<NovelId, string>> = {};

  for (const { novel, appearance } of visibleAppearances) {
    rolesByNovel[novel] = appearance.role;
    const bio = appearance.bio[novel];
    if (bio) biosByNovel[novel] = bio;
    if (appearance.firstAppearance) {
      firstAppearances[novel] = appearance.firstAppearance;
    }
    categoriesByNovel[novel] = appearance.category;
  }

  const role = [...new Set(Object.values(rolesByNovel).filter(Boolean))].join(" / ");

  return {
    data: {
      id: identity.id,
      characterId: identity.id,
      label,
      color,
      aliases: identity.aliases.filter((alias) => alias !== label),
      novels: visibleNovels,
      shared: isShared,
      role,
      rolesByNovel,
      biosByNovel,
      firstAppearances,
      categoriesByNovel,
    },
  };
}

function edgeGroupKey(edge: CharacterRelationship): string {
  const [first, second] = [edge.source, edge.target].sort();
  return JSON.stringify([first, second, edge.type, edge.label]);
}

function buildEdges(
  relationships: CharacterRelationship[],
  view: NovelView,
): ElementDefinition[] {
  // In the Both view, the same documented tie may occur in both novels.
  // Render that tie once and preserve both novel/chapter references in its data.
  const groups = new Map<string, CharacterRelationship[]>();

  for (const relationship of relationships) {
    const key = view === "both" ? edgeGroupKey(relationship) : relationship.id;
    const group = groups.get(key) ?? [];
    group.push(relationship);
    groups.set(key, group);
  }

  return [...groups.values()].map((group, index) => {
    const first = group[0];
    const novels = [...new Set(group.map((relationship) => relationship.novel))];
    const chaptersByNovel: Partial<Record<NovelId, string[]>> = {};

    for (const relationship of group) {
      const existing = chaptersByNovel[relationship.novel] ?? [];
      chaptersByNovel[relationship.novel] = [
        ...new Set([...existing, ...relationship.chapters]),
      ];
    }

    return {
      data: {
        id: `relationship-${index}-${first.type}`,
        source: first.source,
        target: first.target,
        label: first.label,
        color: RELATIONSHIP_COLORS[first.type],
        relationshipType: first.type,
        novels,
        chaptersByNovel,
        verificationStatus: first.verificationStatus,
        sourceUrls: [...new Set(group.map((relationship) => relationship.sourceUrl))],
        supplementary: group.some((relationship) => relationship.supplementary),
      },
    };
  });
}

/** Build the complete, graph-eligible Cytoscape dataset for a novel view. */
export function buildCharacterGraphElements(view: NovelView): ElementDefinition[] {
  const identities = getCharactersForView(view, true);
  const nodes = identities.map((identity) => buildNode(identity, view));
  const relationships = getRelationshipsForView(view, true, false);
  const edges = buildEdges(relationships, view);

  return [...nodes, ...edges];
}

/** Counts used by the integration check and future graph diagnostics. */
export function getCharacterGraphStats(view: NovelView) {
  const identities = getCharactersForView(view, true);
  const relationships = getRelationshipsForView(view, true, false);
  const sharedNodes =
    view === "both"
      ? identities.filter((identity) => getVisibleAppearances(identity, "both").length === 2).length
      : 0;

  return {
    nodes: identities.length,
    edges: buildEdges(relationships, view).length,
    sharedNodes,
  };
}

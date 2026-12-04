"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import cytoscape, {
    type Core,
    type ElementDefinition,
    type NodeSingular,
    type EdgeSingular,
} from "cytoscape";
import { buildCharacterGraphElements } from "./characterGraphData";
import { buildRelationshipClusters } from "./characterGraphLayout";
import { getCharacterPortrait } from "./characterPortraits";
import CharacterDetails from "./CharacterDetails";

type Novel = "noli" | "fili" | "both";
type LabelMode = "key" | "all" | "focus";

type SearchResult = {
    id: string;
    label: string;
};

// Keep the full inventory intact; filter only the displayed elements.
function normalizeSearch(value: string) {
    return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
}

function filterGraphElements(elements: ElementDefinition[], showAll: boolean) {
    if (showAll) return elements;

    const nodes = elements.filter((element) => element.data.source === undefined);
    const importantIds = new Set(
        nodes.filter((element) => {
            const categories = Object.values(element.data.categoriesByNovel ?? {});
            return categories.some((category) => category === "main" || category === "supporting");
        }).map((element) => element.data.id)
    );

    return elements.filter((element) => {
        const { id, source, target } = element.data;
        return source === undefined
            ? importantIds.has(id)
            : importantIds.has(source) && importantIds.has(target);
    });
}

// ==========================================
// HIGHLIGHT CHARACTER AND RELATIONSHIPS
// ==========================================

// Each Cytoscape instance owns its highlight state; destroyed instances are collectible.
const lastHighlight = new WeakMap<Core, string | null>();
function highlightCharacter(cy: Core, id: string | null) {
    const node = id ? cy.getElementById(id) : undefined;
    const next = node && !node.empty() ? id : null;
    if (lastHighlight.get(cy) === next) return;
    cy.batch(() => {
        cy.elements().removeClass("dimmed hovered active-relationship");
        if (next && node) {
            cy.elements().not("node.community").addClass("dimmed");
            node.closedNeighborhood().removeClass("dimmed");
            node.addClass("hovered");
            node.connectedEdges().addClass("active-relationship");
        }
    });
    lastHighlight.set(cy, next);
}

// ==========================================
// MAIN CHARACTER GRAPH COMPONENT
// ==========================================

export default function CharacterGraph({
    novel,
}: {
    novel: Novel;
}) {
    // Cytoscape container.
    const containerRef = useRef<HTMLDivElement>(null);

    // Cytoscape instance.
    const cyRef = useRef<Core | null>(null);

    // The graph is focused by default. Both views use the same data adapter.
    const [showAll, setShowAll] = useState(false);
    const [labelMode, setLabelMode] = useState<LabelMode>("key");
    const fullElements = useMemo(() => buildCharacterGraphElements(novel).map((element) => {
        if (element.data.source !== undefined) return element;
        const portraitUrl = getCharacterPortrait(String(element.data.characterId ?? element.data.id), novel);
        const important = Object.values(element.data.categoriesByNovel ?? {}).some(
            category => category === "main" || category === "supporting"
        );
        return { ...element, data: { ...element.data, important, ...(portraitUrl ? { portraitUrl } : {}) } };
    }), [novel]);
    const elements = useMemo(() => filterGraphElements(fullElements, showAll), [fullElements, showAll]);
    // Build visual-only communities from the existing relationships. No edges or
    // character records are added or changed by this layout layer.
    const layoutElements = useMemo(() => {
        const nodes = elements.filter(element => element.data.source === undefined);
        const edges = elements.filter(element => element.data.source !== undefined);
        const layout = buildRelationshipClusters(
            nodes.map(element => ({ id: String(element.data.id) })),
            edges.map(element => ({
                source: String(element.data.source),
                target: String(element.data.target),
                relationshipType: String(element.data.relationshipType ?? "association"),
            })),
        );

        const parentByNode = new Map<string, string>();
        const parentElements: ElementDefinition[] = [];
        for (const cluster of layout.clusters.filter(group => group.nodeIds.length >= 3)) {
            const parentId = `layout-${cluster.id}`;
            parentElements.push({
                data: { id: parentId, label: "", color: "#e8dcc0", isCommunity: true },
                classes: "community",
            });
            for (const nodeId of cluster.nodeIds) parentByNode.set(nodeId, parentId);
        }

        const groupedNodes = nodes.map(element => {
            const parent = parentByNode.get(String(element.data.id));
            return parent
                ? { ...element, data: { ...element.data, parent } }
                : element;
        });

        return [...parentElements, ...groupedNodes, ...edges];
    }, [elements]);
    const totalCharacters = useMemo(() => fullElements.filter(element => element.data.source === undefined).length, [fullElements]);
    const searchIndex = useMemo(() => elements.filter(element => element.data.source === undefined).map(({ data }) => ({
        id: String(data.id), label: String(data.label),
        names: [String(data.label), ...(Array.isArray(data.aliases) ? data.aliases.filter((alias: unknown): alias is string => typeof alias === "string") : [])].map(normalizeSearch),
    })), [elements]);
    const visibleCharacters = searchIndex.length;
    const visibleIds = useMemo(() => new Set(searchIndex.map(record => record.id)), [searchIndex]);

    // Search states.
    const [searchQuery, setSearchQuery] = useState("");

    const [searchResults, setSearchResults] = useState<SearchResult[]>([]);

    const [searchMessage, setSearchMessage] = useState("");

    // Selected character states.
    const [selectedCharacterId, setSelectedCharacterId] =
        useState<string | null>(null);


    // Stores the currently highlighted graph node.
    const searchFocusRef = useRef<string | null>(null);

    // ==========================================
    // CHARACTER SEARCH
    // ==========================================

    function handleSearch(value: string) {
        setSearchQuery(value);
        setSearchMessage("");

        // Remove the previous selection.
        searchFocusRef.current = null;

        setSelectedCharacterId(null);


        const cy = cyRef.current;

        if (!cy) {
            setSearchResults([]);
            return;
        }

        cy.batch(() => {
            highlightCharacter(cy, null);
            cy.nodes(".selected-character").removeClass("selected-character");
        });

        const query = normalizeSearch(value);

        if (!query) {
            setSearchResults([]);
            return;
        }

        // Normalize names once per graph dataset rather than on each keystroke.
        const results: SearchResult[] = searchIndex
            .filter(record => record.names.some(name => name.includes(query)))
            .map(({ id, label }) => ({ id, label }));

        setSearchResults(results);

        if (results.length === 0) {
            setSearchMessage(
                showAll ? "No characters found in this view." : "No matches. Select All characters to search minor characters too."
            );
        }
    }

    // ==========================================
    // LOCATE AND SELECT CHARACTER
    // ==========================================

    function locateCharacter(id: string) {
        const cy = cyRef.current;

        if (!cy) return;

        const node = cy.getElementById(id);

        if (node.empty()) return;

        const characterId = node.data("characterId");

        if (typeof characterId !== "string" || !characterId) {
            setSearchMessage(
                "Character information is unavailable."
            );
            return;
        }

        const characterName = String(
            node.data("label") ?? node.id()
        );

        // Remember the selected graph node.
        searchFocusRef.current = id;

        // Update selected character information.
        setSelectedCharacterId(characterId);


        // Highlight the character and connections.
        cy.batch(() => {
            highlightCharacter(cy, id);
            cy.nodes(".selected-character").removeClass("selected-character");
            node.addClass("selected-character");
        });

        // Zoom and center on the character.
        const nextZoom = Math.min(
            cy.maxZoom(),
            Math.max(cy.zoom(), 1.3)
        );

        cy.zoom(nextZoom);
        cy.center(node);

        // Update search interface.
        setSearchQuery(characterName);
        setSearchResults([]);

        setSearchMessage(
            `Located: ${characterName}`
        );
    }

    // ==========================================
    // CLEAR SEARCH AND SELECTION
    // ==========================================

    function clearSearch() {
        setSearchQuery("");
        setSearchResults([]);
        setSearchMessage("");

        searchFocusRef.current = null;

        setSelectedCharacterId(null);


        const cy = cyRef.current;

        if (cy) {
            cy.batch(() => {
                highlightCharacter(cy, null);
                cy.nodes(".selected-character").removeClass("selected-character");
            });
        }
    }

    // ==========================================
    // ZOOM CONTROLS
    // ==========================================

    function changeZoom(factor: number) {
        const cy = cyRef.current;

        if (!cy) return;

        const nextZoom = Math.max(
            cy.minZoom(),
            Math.min(
                cy.maxZoom(),
                cy.zoom() * factor
            )
        );

        cy.zoom({
            level: nextZoom,
            renderedPosition: {
                x: cy.width() / 2,
                y: cy.height() / 2,
            },
        });
    }

    function zoomIn() {
        changeZoom(1.2);
    }

    function zoomOut() {
        changeZoom(1 / 1.2);
    }

    // ==========================================
    // RESET GRAPH VIEW
    // ==========================================

    function resetView() {
        const cy = cyRef.current;

        if (!cy) return;

        clearSearch();

        cy.fit(cy.elements(), 40);
    }

    // ==========================================
    // INITIALIZE CYTOSCAPE GRAPH
    // ==========================================

    useEffect(() => {
        if (!containerRef.current) return;

        const cy = cytoscape({
            container: containerRef.current,

            elements: layoutElements,

            // ==================================
            // GRAPH STYLING
            // ==================================

            style: [
                {
                    selector: "node",
                    style: {
                        "background-color": "data(color)",

                        label: "data(label)",

                        width: 56,
                        height: 56,

                        "font-size": 17,
                        "min-zoomed-font-size": 7,
                        "text-wrap": "wrap",
                        "text-max-width": "145px",
                        "text-background-color": "#fff8e8",
                        "text-background-opacity": 0.92,
                        "text-background-shape": "roundrectangle",
                        "text-background-padding": "3px",
                        "font-weight": "bold",

                        color: "#372b20",

                        "text-valign": "bottom",
                        "text-halign": "center",

                        "text-margin-y": 10,

                        "border-width": 3,
                        "border-color": "#f6edcf",
                    },
                },

                {
                    selector: "node[?important]",
                    style: { width: 72, height: 72 },
                },
                // Subtle boundaries group characters connected through the same
                // relationship community without inventing additional edges.
                {
                    selector: "node.community",
                    style: {
                        label: "",
                        "background-color": "#e8dcc0",
                        "background-opacity": 0.22,
                        "border-color": "#c8b58e",
                        "border-width": 1.5,
                        "border-style": "dashed",
                        shape: "round-rectangle",
                        padding: "34px",
                    },
                },
                // Hide names without rebuilding or rearranging the network.
                {
                    selector: "node.hide-name",
                    style: { label: "" },
                },
                // Only illustrated nodes receive an image. Other nodes retain their existing style.
                {
                    selector: "node[portraitUrl]",
                    style: {
                        "background-image": "data(portraitUrl)",
                        "background-fit": "cover",
                        "background-clip": "node",
                        "border-color": "data(color)",
                    },
                },

                {
                    selector: "edge",
                    style: {
                        width: 2,
                        opacity: 0.65,

                        "line-color": "data(color)",

                        "curve-style": "bezier",

                        label: "",

                        "font-size": 14,
                        "min-zoomed-font-size": 6,

                        color: "#5a4632",

                        "text-background-color": "#fff8e8",
                        "text-background-opacity": 0.96,
                        "text-background-shape": "roundrectangle",
                    },
                },

                {
                    selector: "edge.active-relationship",
                    style: {
                        label: "data(label)",
                        width: 3.5,
                        opacity: 1,
                    },
                },

                // Dimmed graph elements.
                {
                    selector: ".dimmed",
                    style: {
                        opacity: 0.18,
                    },
                },

                // Hovered character.
                {
                    selector: "node.hovered",
                    style: {
                        label: "data(label)",
                        "min-zoomed-font-size": 0,
                        "border-color": "#b58a40",
                        "border-width": 5,
                    },
                },

                // Selected character.
                {
                    selector: "node.selected-character",
                    style: {
                        label: "data(label)",
                        "min-zoomed-font-size": 0,
                        "border-color": "#d3ab58",
                        "border-width": 5,
                    },
                },
            ],

            // ==================================
            // GRAPH LAYOUT
            // ==================================

            layout: {
                name: "cose",
                animate: false,
                fit: true,
                padding: 58,
                nodeDimensionsIncludeLabels: true,
                nodeRepulsion: (node: NodeSingular) => node.data("isCommunity")
                    ? 15000
                    : node.data("important") ? 9000 : 6200,
                idealEdgeLength: (edge: EdgeSingular) => {
                    const type = String(edge.data("relationshipType") ?? "association");
                    if (type === "family" || type === "identity") return 92;
                    if (type === "romantic") return 98;
                    if (type === "mentor") return 112;
                    if (type === "ally") return 126;
                    if (type === "conflict") return 138;
                    return 146;
                },
                componentSpacing: 135,
                gravity: 0.18,
                numIter: 1400,
                randomize: true,
            },

            // ==================================
            // ZOOM AND PAN CONFIGURATION
            // ==================================

            minZoom: 0.05,
            maxZoom: 3,

            zoomingEnabled: true,
            userZoomingEnabled: true,

            panningEnabled: true,
            userPanningEnabled: true,

            boxSelectionEnabled: false,
        });

        cyRef.current = cy;
        const resizeObserver = new ResizeObserver(() => {
            if (!cy.destroyed()) cy.resize();
        });
        resizeObserver.observe(containerRef.current);

        // ==================================
        // CHARACTER CLICK / TAP EVENT
        // ==================================

        cy.on("tap", "node", (event) => {
            const node = event.target;

            const characterId = node.data("characterId");

            if (
                typeof characterId !== "string" ||
                !characterId
            ) {
                return;
            }

            const characterName = String(
                node.data("label") ?? node.id()
            );

            // Store the selected graph node.
            searchFocusRef.current = node.id();

            // Update selected character information.
            setSelectedCharacterId(characterId);


            // Update the search interface.
            setSearchQuery(characterName);

            setSearchResults([]);

            setSearchMessage(
                `Selected: ${characterName}`
            );

            // Highlight the selected character.
            cy.batch(() => {
                highlightCharacter(cy, node.id());
                cy.nodes(".selected-character").removeClass("selected-character");
                node.addClass("selected-character");
            });
        });

        // ==================================
        // HOVER INTERACTION
        // ==================================

        cy.on("mouseover", "node", (event) => {
            const node = event.target;
            if (node.data("isCommunity")) return;
            highlightCharacter(cy, node.id());
        });

        // ==================================
        // RESTORE SELECTED CHARACTER
        // AFTER HOVERING
        // ==================================

        cy.on("mouseout", "node", () => {
            highlightCharacter(
                cy,
                searchFocusRef.current
            );
        });

        // ==================================
        // CLEANUP
        // ==================================

        return () => {
            resizeObserver.disconnect();
            cyRef.current = null;

            cy.destroy();
        };
    }, [layoutElements]);

    useEffect(() => {
        const cy = cyRef.current;
        if (!cy) return;
        cy.batch(() => {
            cy.nodes().filter(node => !node.data("isCommunity")).forEach(node => {
                const hide = labelMode === "focus" || (labelMode === "key" && !node.data("important"));
                if (hide) node.addClass("hide-name");
                else node.removeClass("hide-name");
            });
        });
    }, [layoutElements, labelMode]);

    // ==========================================
    // COMPONENT UI
    // ==========================================


    return (
        <div className="flex min-h-[700px] w-full flex-1 flex-col bg-[#f6edcf] text-[#372b20] xl:min-h-0">
            <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)_auto] xl:grid-cols-[minmax(0,1fr)_320px] xl:grid-rows-1">
                <section className="flex min-h-0 min-w-0 flex-col">
                    {/* CHARACTER SEARCH */}
                    <div className="shrink-0 border-b border-[#d8c6a0] bg-[#fbf4df] px-4 py-3 sm:px-5">
                        <div className="mb-2 flex items-center justify-between gap-3">
                            <label
                                htmlFor="character-search"
                                className="font-serif text-sm font-semibold tracking-wide text-[#503a29]"
                            >
                                Explore the characters
                            </label>
                            <span className="text-[10px] uppercase tracking-[0.18em] text-[#8b7656]">
                                Search the network
                            </span>
                        </div>

                        <form
                            className="flex flex-wrap items-center gap-2"
                            onSubmit={(event) => {
                                event.preventDefault();

                                const query = normalizeSearch(searchQuery);

                                const exactMatch = searchResults.find(
                                    (result) => normalizeSearch(result.label) === query
                                );

                                if (exactMatch) {
                                    locateCharacter(exactMatch.id);
                                } else if (searchResults.length === 1) {
                                    locateCharacter(searchResults[0].id);
                                } else if (searchResults.length > 1) {
                                    setSearchMessage(
                                        "Choose a character from the matching results."
                                    );
                                }
                            }}
                        >
                            <div className="flex min-w-0 flex-1 items-center rounded-lg border border-[#cdbb96] bg-[#fffdf5] px-3 shadow-inner shadow-[#7b5c37]/5 focus-within:border-[#31655e] focus-within:ring-2 focus-within:ring-[#31655e]/10">
                                <svg
                                    aria-hidden="true"
                                    viewBox="0 0 24 24"
                                    className="mr-2 h-4 w-4 shrink-0 text-[#927b58]"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                >
                                    <circle cx="10.8" cy="10.8" r="6.5" />
                                    <path d="m16 16 4.2 4.2" />
                                </svg>
                                <input
                                    id="character-search"
                                    type="search"
                                    value={searchQuery}
                                    onChange={(event) =>
                                        handleSearch(event.target.value)
                                    }
                                    placeholder="Search by name or alias..."
                                    aria-label="Search characters"
                                    autoComplete="off"
                                    className="min-w-0 flex-1 bg-transparent py-3 text-sm text-[#372b20] outline-none placeholder:text-[#a18c6a]"
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={clearSearch}
                                        className="ml-2 rounded px-2 py-1 text-xs text-[#806b4b] transition hover:bg-[#eee2c6]"
                                    >
                                        Clear
                                    </button>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={!searchQuery.trim()}
                                className="rounded-lg border border-[#38231d] bg-[#38231d] px-4 py-3 text-sm font-medium text-[#fff8e8] transition hover:bg-[#31655e] hover:border-[#31655e] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Find
                            </button>
                        </form>

                        {/* SEARCH RESULTS */}
                        {searchResults.length > 0 && (
                            <div className="mt-2 max-h-48 overflow-y-auto rounded-lg border border-[#d8c6a0] bg-[#fffdf5] shadow-lg">
                                {searchResults.map((character) => (
                                    <button
                                        key={character.id}
                                        type="button"
                                        onClick={() => locateCharacter(character.id)}
                                        className="flex w-full items-center justify-between border-b border-[#eee3ca] px-4 py-3 text-left text-sm transition last:border-b-0 hover:bg-[#f4ead2]"
                                    >
                                        <span className="font-medium text-[#372b20]">
                                            {character.label}
                                        </span>
                                        <span className="text-xs font-semibold text-[#31655e]">
                                            Locate →
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}

                        {searchMessage && (
                            <p
                                role="status"
                                className="mt-2 text-xs text-[#806b4b]"
                            >
                                {searchMessage}
                            </p>
                        )}
                    </div>

                    {/* GRAPH CONTROLS */}
                    <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-[#d8c6a0] bg-[#f1e5c8] px-4 py-2.5 sm:px-5">
                        <span className="mr-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#806b4b]">
                            View
                        </span>
                        <button
                            type="button"
                            onClick={zoomIn}
                            aria-label="Zoom in"
                            className="flex h-9 w-9 items-center justify-center rounded-md border border-[#c8b58e] bg-[#fff8e8] text-lg text-[#503a29] transition hover:border-[#31655e] hover:text-[#31655e]"
                        >
                            +
                        </button>
                        <button
                            type="button"
                            onClick={zoomOut}
                            aria-label="Zoom out"
                            className="flex h-9 w-9 items-center justify-center rounded-md border border-[#c8b58e] bg-[#fff8e8] text-lg text-[#503a29] transition hover:border-[#31655e] hover:text-[#31655e]"
                        >
                            −
                        </button>
                        <button
                            type="button"
                            onClick={resetView}
                            className="rounded-md border border-[#c8b58e] bg-[#fff8e8] px-3 py-2 text-xs font-medium text-[#503a29] transition hover:border-[#31655e] hover:text-[#31655e]"
                        >
                            Reset view
                        </button>
                        <div className="flex flex-wrap items-center gap-2 sm:ml-3" role="group" aria-label="Character visibility">
                            <button
                                type="button"
                                aria-pressed={!showAll}
                                onClick={() => { if (showAll) { clearSearch(); setShowAll(false); } }}
                                className={`rounded-md border px-3 py-2 text-xs font-medium transition ${!showAll ? "border-[#38231d] bg-[#38231d] text-[#fff8e8]" : "border-[#c8b58e] bg-[#fff8e8] text-[#503a29]"}`}
                            >
                                Key characters
                            </button>
                            <button
                                type="button"
                                aria-pressed={showAll}
                                onClick={() => { if (!showAll) { clearSearch(); setShowAll(true); } }}
                                className={`rounded-md border px-3 py-2 text-xs font-medium transition ${showAll ? "border-[#38231d] bg-[#38231d] text-[#fff8e8]" : "border-[#c8b58e] bg-[#fff8e8] text-[#503a29]"}`}
                            >
                                All characters
                            </button>
                            <span className="text-xs text-[#806b4b]" aria-live="polite">
                                {visibleCharacters} of {totalCharacters} characters
                            </span>
                        </div>
                        <label className="flex items-center gap-2 text-xs font-medium text-[#604a32] sm:ml-2">
                            Names
                            <select value={labelMode} onChange={event => setLabelMode(event.target.value as LabelMode)}
                                className="rounded-md border border-[#c8b58e] bg-[#fff8e8] px-2 py-2 text-xs text-[#503a29]">
                                <option value="key">Key characters</option>
                                <option value="all">All characters</option>
                                <option value="focus">On hover / selection</option>
                            </select>
                        </label>
                        <span className="ml-auto text-[10px] text-[#8b7656]">
                            Scroll to zoom · Drag to pan
                        </span>
                    </div>

                    {/* INTERACTIVE GRAPH CANVAS */}
                    <div
                        ref={containerRef}
                        className="h-[520px] w-full shrink-0 sm:h-[660px] xl:h-[740px]"
                        style={{
                            backgroundColor: "#f6edcf",
                            backgroundImage:
                                "radial-gradient(rgba(181, 138, 64, 0.22) 0.8px, transparent 0.8px)",
                            backgroundSize: "22px 22px",
                        }}
                        aria-label="Interactive character relationship graph"
                        onMouseLeave={() => {
                            const cy = cyRef.current;

                            if (cy) {
                                highlightCharacter(
                                    cy,
                                    searchFocusRef.current
                                );
                            }
                        }}
                    />
                </section>

                {/* CHARACTER INFORMATION SIDEBAR */}
                <aside className="min-h-0 overflow-y-auto border-t border-[#d8c6a0] bg-[#fff8e8] px-5 py-5 xl:border-l xl:border-t-0">
                    <CharacterDetails novel={novel} selectedId={selectedCharacterId} onClear={clearSearch}
                        onNavigate={locateCharacter}
                        canNavigate={id => visibleIds.has(id)} />
                </aside>
            </div>

            {/* GRAPH LEGEND */}
            <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-3 border-t border-[#d8c6a0] bg-[#fbf4df] px-4 py-3 text-xs text-[#604a32] sm:px-5">
                <span className="mr-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8b7656]">
                    Legend
                </span>

                {(novel === "noli" || novel === "both") && (
                    <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full bg-[#31655e]" />
                        Noli Me Tangere
                    </div>
                )}

                {(novel === "fili" || novel === "both") && (
                    <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full bg-[#92503d]" />
                        El Filibusterismo
                    </div>
                )}

                {novel === "both" && (
                    <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full bg-[#b58a40]" />
                        Both novels
                    </div>
                )}
                <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full border-2 border-[#b58a40] bg-[#fff8e8]" />
                    Highlighted character
                </div>

                {[["Family", "#7d6b9f"], ["Romantic", "#c05a83"], ["Alliance", "#45956c"], ["Conflict", "#b8483f"], ["Mentorship", "#b58a40"], ["Association", "#86765d"]].map(([label, color]) => (
                    <div key={label} className="flex items-center gap-2">
                        <span className="h-1 w-5 rounded-full" style={{ backgroundColor: color }} />
                        {label}
                    </div>
                ))}
                <span className="ml-auto text-[10px] text-[#8b7656]">
                    Select a node to inspect its connections
                </span>
            </div>
        </div>
    );
}

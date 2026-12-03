
"use client";

import { useEffect, useRef, useState } from "react";
import cytoscape, {
    type Core,
    type ElementDefinition,
} from "cytoscape";

type Novel = "noli" | "fili" | "both";

type SearchResult = {
    id: string;
    label: string;
};

// ==========================================
// NOLI ME TANGERE SAMPLE GRAPH
// ==========================================

const noliElements: ElementDefinition[] = [
    {
        data: {
            id: "ibarra",
            characterId: "crisostomo-ibarra",
            label: "Crisostomo Ibarra",
            color: "#28495d",
        },
    },
    {
        data: {
            id: "maria",
            characterId: "maria-clara",
            label: "Maria Clara",
            color: "#28495d",
        },
    },
    {
        data: {
            id: "elias",
            characterId: "elias",
            label: "Elias",
            color: "#28495d",
        },
    },
    {
        data: {
            id: "noli-edge-1",
            source: "ibarra",
            target: "maria",
            label: "Engaged",
            color: "#c05a83",
        },
    },
    {
        data: {
            id: "noli-edge-2",
            source: "ibarra",
            target: "elias",
            label: "Ally",
            color: "#45956c",
        },
    },
];

// ==========================================
// EL FILIBUSTERISMO SAMPLE GRAPH
// ==========================================

const filiElements: ElementDefinition[] = [
    {
        data: {
            id: "simoun",
            characterId: "crisostomo-ibarra",
            label: "Simoun",
            color: "#633c45",
        },
    },
    {
        data: {
            id: "basilio",
            characterId: "basilio",
            label: "Basilio",
            color: "#633c45",
        },
    },
    {
        data: {
            id: "juli",
            characterId: "juli",
            label: "Juli",
            color: "#633c45",
        },
    },
    {
        data: {
            id: "fili-edge-1",
            source: "simoun",
            target: "basilio",
            label: "Recruits",
            color: "#45956c",
        },
    },
    {
        data: {
            id: "fili-edge-2",
            source: "basilio",
            target: "juli",
            label: "Engaged",
            color: "#c05a83",
        },
    },
];

// ==========================================
// COMBINED GRAPH
// ==========================================

const combinedElements: ElementDefinition[] = [
    ...noliElements,
    ...filiElements,
    {
        data: {
            id: "combined-edge-1",
            source: "ibarra",
            target: "simoun",
            label: "Same Identity",
            color: "#b58a40",
        },
    },
];

// ==========================================
// HIGHLIGHT CHARACTER AND RELATIONSHIPS
// ==========================================

function highlightCharacter(cy: Core, id: string | null) {
    cy.elements().removeClass("dimmed hovered");

    if (!id) return;

    const node = cy.getElementById(id);

    if (node.empty()) return;

    // Dim all graph elements.
    cy.elements().addClass("dimmed");

    // Restore the selected node and its direct connections.
    node.closedNeighborhood().removeClass("dimmed");

    // Highlight the character.
    node.addClass("hovered");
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

    // Search states.
    const [searchQuery, setSearchQuery] = useState("");

    const [searchResults, setSearchResults] = useState<SearchResult[]>([]);

    const [searchMessage, setSearchMessage] = useState("");

    // Selected character states.
    const [selectedCharacterId, setSelectedCharacterId] =
        useState<string | null>(null);

    const [selectedCharacterName, setSelectedCharacterName] =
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
        setSelectedCharacterName(null);

        const cy = cyRef.current;

        if (!cy) {
            setSearchResults([]);
            return;
        }

        highlightCharacter(cy, null);

        cy.nodes().removeClass("selected-character");

        const query = value.trim().toLowerCase();

        if (!query) {
            setSearchResults([]);
            return;
        }

        // Find matching character names.
        const results: SearchResult[] = cy
            .nodes()
            .filter((node) =>
                String(node.data("label"))
                    .toLowerCase()
                    .includes(query)
            )
            .map((node) => ({
                id: node.id(),
                label: String(node.data("label")),
            }));

        setSearchResults(results);

        if (results.length === 0) {
            setSearchMessage(
                "No characters found in this view."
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
        setSelectedCharacterName(characterName);

        // Highlight the character and connections.
        highlightCharacter(cy, id);

        cy.nodes().removeClass("selected-character");

        node.addClass("selected-character");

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
        setSelectedCharacterName(null);

        const cy = cyRef.current;

        if (cy) {
            highlightCharacter(cy, null);

            cy.nodes().removeClass("selected-character");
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

        cy.fit(cy.elements(), 100);
    }

    // ==========================================
    // INITIALIZE CYTOSCAPE GRAPH
    // ==========================================

    useEffect(() => {
        if (!containerRef.current) return;

        // Determine which graph to display.
        const elements =
            novel === "noli"
                ? noliElements
                : novel === "fili"
                    ? filiElements
                    : combinedElements;

        const cy = cytoscape({
            container: containerRef.current,

            elements,

            // ==================================
            // GRAPH STYLING
            // ==================================

            style: [
                {
                    selector: "node",
                    style: {
                        "background-color": "data(color)",

                        label: "data(label)",

                        width: 55,
                        height: 55,

                        "font-size": 12,
                        "font-weight": "bold",

                        color: "#23313b",

                        "text-valign": "bottom",
                        "text-halign": "center",

                        "text-margin-y": 10,

                        "border-width": 3,
                        "border-color": "#ffffff",
                    },
                },

                {
                    selector: "edge",
                    style: {
                        width: 2,

                        "line-color": "data(color)",

                        "curve-style": "bezier",

                        label: "data(label)",

                        "font-size": 11,

                        color: "#374151",

                        "text-background-color": "#ffffff",
                        "text-background-opacity": 1,
                        "text-background-shape": "roundrectangle",
                    },
                },

                // Dimmed graph elements.
                {
                    selector: ".dimmed",
                    style: {
                        opacity: 0.15,
                    },
                },

                // Hovered character.
                {
                    selector: "node.hovered",
                    style: {
                        "border-color": "#b58a40",
                        "border-width": 5,
                    },
                },

                // Selected character.
                {
                    selector: ".selected-character",
                    style: {
                        "border-color": "#d3ab58",
                        "border-width": 5,
                    },
                },
            ],

            // ==================================
            // GRAPH LAYOUT
            // ==================================

            layout: {
                name: "circle",
                padding: 100,
            },

            // ==================================
            // ZOOM AND PAN CONFIGURATION
            // ==================================

            minZoom: 0.3,
            maxZoom: 3,

            zoomingEnabled: true,
            userZoomingEnabled: true,

            panningEnabled: true,
            userPanningEnabled: true,

            boxSelectionEnabled: false,
        });

        cyRef.current = cy;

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

            setSelectedCharacterName(characterName);

            // Update the search interface.
            setSearchQuery(characterName);

            setSearchResults([]);

            setSearchMessage(
                `Selected: ${characterName}`
            );

            // Highlight the selected character.
            highlightCharacter(cy, node.id());

            cy.nodes().removeClass("selected-character");

            node.addClass("selected-character");
        });

        // ==================================
        // HOVER INTERACTION
        // ==================================

        cy.on("mouseover", "node", (event) => {
            const node = event.target;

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
            cyRef.current = null;

            cy.destroy();
        };
    }, [novel]);

    // ==========================================
    // COMPONENT UI
    // ==========================================

    return (
        <div className="w-full">

            {/* ==================================
                CHARACTER SEARCH
            ================================== */}

            <div className="border-b border-gray-200 bg-white px-4 py-3">

                <form
                    className="flex flex-wrap items-center gap-2"

                    onSubmit={(event) => {
                        event.preventDefault();

                        const query = searchQuery
                            .trim()
                            .toLowerCase();

                        const exactMatch = searchResults.find(
                            (result) =>
                                result.label.toLowerCase() === query
                        );

                        if (exactMatch) {
                            locateCharacter(exactMatch.id);
                        } else if (searchResults.length === 1) {
                            locateCharacter(searchResults[0].id);
                        } else if (searchResults.length > 1) {
                            setSearchMessage(
                                "Select a character from the results."
                            );
                        }
                    }}
                >

                    <input
                        type="search"

                        value={searchQuery}

                        onChange={(event) =>
                            handleSearch(event.target.value)
                        }

                        placeholder="Search characters..."

                        aria-label="Search characters"

                        autoComplete="off"

                        className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-[#23313b] outline-none transition focus:border-[#183b50] focus:ring-2 focus:ring-[#183b50]/10"
                    />

                    <button
                        type="submit"

                        disabled={!searchQuery.trim()}

                        className="rounded-lg bg-[#183b50] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#28495d] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Search
                    </button>

                    <button
                        type="button"

                        onClick={clearSearch}

                        className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-600 transition hover:bg-gray-100"
                    >
                        Clear
                    </button>

                </form>

                {/* SEARCH RESULTS */}

                {searchResults.length > 0 && (
                    <div className="mt-2 max-h-48 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-sm">

                        {searchResults.map((character) => (
                            <button
                                key={character.id}

                                type="button"

                                onClick={() =>
                                    locateCharacter(character.id)
                                }

                                className="flex w-full items-center justify-between border-b border-gray-100 px-4 py-3 text-left text-sm transition last:border-b-0 hover:bg-gray-50"
                            >

                                <span className="font-medium text-[#23313b]">
                                    {character.label}
                                </span>

                                <span className="text-xs text-[#28495d]">
                                    Locate →
                                </span>

                            </button>
                        ))}

                    </div>
                )}

                {/* SEARCH FEEDBACK */}

                {searchMessage && (
                    <p
                        role="status"
                        className="mt-2 text-xs text-gray-600"
                    >
                        {searchMessage}
                    </p>
                )}

            </div>

            {/* ==================================
                GRAPH TOOLBAR
            ================================== */}

            <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 bg-white px-4 py-3">

                <button
                    type="button"
                    onClick={zoomIn}
                    className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
                >
                    + Zoom In
                </button>

                <button
                    type="button"
                    onClick={zoomOut}
                    className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
                >
                    − Zoom Out
                </button>

                <button
                    type="button"
                    onClick={resetView}
                    className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
                >
                    Reset View
                </button>

                <span className="ml-auto text-xs text-gray-500">
                    Scroll to zoom · Drag to pan
                </span>

            </div>

            {/* ==================================
                INTERACTIVE GRAPH CANVAS
            ================================== */}

            <div
                ref={containerRef}

                className="h-[550px] w-full"

                style={{
                    backgroundImage:
                        "radial-gradient(#d1d5db 1px, transparent 1px)",

                    backgroundSize: "24px 24px",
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

            {/* ==================================
                SELECTED CHARACTER STATUS
            ================================== */}

            {selectedCharacterId && selectedCharacterName && (
                <div
                    role="status"

                    className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 bg-[#f8f8f6] px-4 py-3"
                >

                    <div className="text-sm text-gray-700">
                        Selected character:{" "}
                        <strong>
                            {selectedCharacterName}
                        </strong>
                    </div>

                    <div className="text-xs text-gray-500">
                        ID: {selectedCharacterId}
                    </div>

                </div>
            )}

            {/* ==================================
                GRAPH LEGEND
            ================================== */}

            <div className="flex flex-wrap items-center gap-5 border-t border-gray-200 bg-white px-4 py-3 text-xs text-gray-600">

                {(novel === "noli" || novel === "both") && (
                    <div className="flex items-center gap-2">

                        <span className="h-3 w-3 rounded-full bg-[#28495d]" />

                        Noli Me Tangere

                    </div>
                )}

                {(novel === "fili" || novel === "both") && (
                    <div className="flex items-center gap-2">

                        <span className="h-3 w-3 rounded-full bg-[#633c45]" />

                        El Filibusterismo

                    </div>
                )}

                <div className="flex items-center gap-2">

                    <span className="h-3 w-3 rounded-full border-2 border-[#b58a40]" />

                    Highlighted Character

                </div>

            </div>

        </div>
    );
}

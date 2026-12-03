
// ==========================================
// RIZALNET CHARACTER DATABASE
// ==========================================

// Novel identifiers
export type NovelId = "noli" | "fili";

export type NovelView = NovelId | "both";

// Character classifications
export type CharacterCategory =
    | "main"
    | "supporting"
    | "minor"
    | "historical"
    | "unnamed-identifiable";

// How the character is represented in the novel
export type AppearanceStatus =
    | "appears"
    | "mentioned"
    | "historical-reference";

// Data verification status
export type VerificationStatus =
    | "draft"
    | "verified";

// ==========================================
// CHARACTER APPEARANCE
// ==========================================

export interface CharacterAppearance {
    novel: NovelId;
    displayName: string;
    category: CharacterCategory;
    presence: AppearanceStatus;
    summary: string;
    chapterReferences: string[];
    verificationStatus: VerificationStatus;
}

// ==========================================
// CHARACTER INFORMATION
// ==========================================

export interface Character {
    id: string;
    canonicalName: string;
    aliases: string[];
    description: string;
    portraitUrl: string | null;
    appearances: CharacterAppearance[];
}

// ==========================================
// CHARACTER RELATIONSHIPS
// ==========================================

export interface CharacterRelationship {
    id: string;
    sourceId: string;
    targetId: string;
    type: string;
    description: string;
    novels: NovelId[];
    chapterReferences: string[];
    verificationStatus: VerificationStatus;
}

// ==========================================
// SAMPLE CHARACTER DATABASE
// ==========================================

export const characters: Character[] = [

    // 1. CRISOSTOMO IBARRA / SIMOUN
    {
        id: "crisostomo-ibarra",
        canonicalName: "Crisostomo Ibarra",
        aliases: ["Simoun"],

        description:
            "A central character whose identity and role change between Noli Me Tangere and El Filibusterismo.",

        portraitUrl: null,

        appearances: [
            {
                novel: "noli",
                displayName: "Crisostomo Ibarra",
                category: "main",
                presence: "appears",

                summary:
                    "A young Filipino who returns to the Philippines after studying in Europe and seeks to establish a school.",

                chapterReferences: [],
                verificationStatus: "draft",
            },

            {
                novel: "fili",
                displayName: "Simoun",
                category: "main",
                presence: "appears",

                summary:
                    "Ibarra returns under the identity of Simoun and pursues a revolutionary plan for revenge.",

                chapterReferences: [],
                verificationStatus: "draft",
            },
        ],
    },

    // 2. MARIA CLARA
    {
        id: "maria-clara",
        canonicalName: "Maria Clara",
        aliases: [],

        description:
            "A significant character in Noli Me Tangere and the beloved of Crisostomo Ibarra.",

        portraitUrl: null,

        appearances: [
            {
                novel: "noli",
                displayName: "Maria Clara",
                category: "main",
                presence: "appears",

                summary:
                    "The daughter of Kapitan Tiago and the beloved of Crisostomo Ibarra.",

                chapterReferences: [],
                verificationStatus: "draft",
            },
        ],
    },

    // 3. ELIAS
    {
        id: "elias",
        canonicalName: "Elias",
        aliases: [],

        description:
            "A boatman who becomes an important ally of Crisostomo Ibarra.",

        portraitUrl: null,

        appearances: [
            {
                novel: "noli",
                displayName: "Elias",
                category: "supporting",
                presence: "appears",

                summary:
                    "A boatman who helps Ibarra and becomes involved in his struggles.",

                chapterReferences: [],
                verificationStatus: "draft",
            },
        ],
    },

    // 4. BASILIO
    {
        id: "basilio",
        canonicalName: "Basilio",
        aliases: [],

        description:
            "One of Sisa's sons who survives the events of Noli Me Tangere and reappears in El Filibusterismo.",

        portraitUrl: null,

        appearances: [
            {
                novel: "noli",
                displayName: "Basilio",
                category: "supporting",
                presence: "appears",

                summary:
                    "The eldest son of Sisa, who experiences the hardships suffered by his family.",

                chapterReferences: [],
                verificationStatus: "draft",
            },

            {
                novel: "fili",
                displayName: "Basilio",
                category: "main",
                presence: "appears",

                summary:
                    "An older Basilio who studies medicine and becomes involved in the events surrounding Simoun.",

                chapterReferences: [],
                verificationStatus: "draft",
            },
        ],
    },

    // 5. JULI
    {
        id: "juli",
        canonicalName: "Juli",
        aliases: ["Juliana"],

        description:
            "A character in El Filibusterismo and the beloved of Basilio.",

        portraitUrl: null,

        appearances: [
            {
                novel: "fili",
                displayName: "Juli",
                category: "supporting",
                presence: "appears",

                summary:
                    "The daughter of Kabesang Tales and the beloved of Basilio.",

                chapterReferences: [],
                verificationStatus: "draft",
            },
        ],
    },
];

// ==========================================
// SAMPLE RELATIONSHIP DATABASE
// ==========================================

export const relationships: CharacterRelationship[] = [

    {
        id: "ibarra-maria",
        sourceId: "crisostomo-ibarra",
        targetId: "maria-clara",

        type: "Romantic Relationship",

        description:
            "Crisostomo Ibarra and Maria Clara are romantically involved and expected to marry.",

        novels: ["noli"],
        chapterReferences: [],
        verificationStatus: "draft",
    },

    {
        id: "ibarra-elias",
        sourceId: "crisostomo-ibarra",
        targetId: "elias",

        type: "Alliance",

        description:
            "Elias assists Ibarra and develops an alliance with him.",

        novels: ["noli"],
        chapterReferences: [],
        verificationStatus: "draft",
    },

    {
        id: "simoun-basilio",
        sourceId: "crisostomo-ibarra",
        targetId: "basilio",

        type: "Recruitment Attempt",

        description:
            "As Simoun, Ibarra attempts to involve Basilio in his revolutionary plan.",

        novels: ["fili"],
        chapterReferences: [],
        verificationStatus: "draft",
    },

    {
        id: "basilio-juli",
        sourceId: "basilio",
        targetId: "juli",

        type: "Romantic Relationship",

        description:
            "Basilio and Juli are romantically involved.",

        novels: ["fili"],
        chapterReferences: [],
        verificationStatus: "draft",
    },
];

// ==========================================
// SEARCH HELPER
// ==========================================

export function getCharacterSearchText(
    character: Character
): string {
    return [
        character.canonicalName,
        ...character.aliases,
        ...character.appearances.map(
            (appearance) => appearance.displayName
        ),
    ]
        .join(" ")
        .toLowerCase();
}

// ==========================================
// CHARACTER APPEARANCE HELPER
// ==========================================

export function getCharacterAppearance(
    character: Character,
    novel: NovelId
): CharacterAppearance | undefined {
    return character.appearances.find(
        (appearance) => appearance.novel === novel
    );
}

/** RizalNet — El Filibusterismo research inventory, first pass.
 * Chapter numbers refer to Charles Derbyshire's 1912 translation.
 * firstAppearance is an initial chapter reference (may be a mention, not an onstage appearance).
 * Returning IDs intentionally match noliCharacterInventory.ts.
 * Candidate notes and graphEligible flags require review before integration.
 * This is not a complete chapter-by-chapter audit. No edges are defined here.
 */
import type { CharacterRecord } from "./noliCharacterInventory";

export const FILI_SOURCES = {
  primaryText: "https://www.gutenberg.org/ebooks/10676",
  chapterText: "https://en.wikisource.org/wiki/The_Reign_of_Greed",
  characterIndex: "https://dimasalin.ph/el-filibusterismo/mga-tauhan/",
} as const;

export const filiCharacters: CharacterRecord[] = [
  {
    "id": "ibarra",
    "name": "Simoun",
    "role": "Jeweler and conspirator",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "Ibarra returns under a new identity and seeks revenge against the colonial establishment."
    },
    "aliases": [
      "Crisóstomo Ibarra",
      "Cardenal Moreno"
    ],
    "category": "main",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "I",
    "notes": "Existing Noli inventory ID; merge by ID when integrating both datasets."
  },
  {
    "id": "maria",
    "name": "María Clara",
    "role": "Ibarra's former fiancée",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "Her confinement in Santa Clara and eventual death are crucial to Simoun's motives."
    },
    "aliases": [
      "Maria Clara"
    ],
    "category": "supporting",
    "sourceStatus": "offstage_mention",
    "graphEligible": true,
    "firstAppearance": "VII",
    "notes": "Existing Noli inventory ID; merge by ID when integrating both datasets."
  },
  {
    "id": "basilio",
    "name": "Basilio",
    "role": "Medical student",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "Sisa's surviving son studies medicine with Capitán Tiago's support and is engaged to Juli."
    },
    "aliases": [],
    "category": "main",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "II",
    "notes": "Existing Noli inventory ID; merge by ID when integrating both datasets."
  },
  {
    "id": "isagani",
    "name": "Isagani",
    "role": "Student and poet",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "Padre Florentino's nephew supports the Spanish academy and later prevents the wedding catastrophe."
    },
    "aliases": [],
    "category": "main",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "II"
  },
  {
    "id": "tales",
    "name": "Kabesang Tales",
    "role": "Farmer and outlaw",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "A land dispute and family losses drive him to become an outlaw."
    },
    "aliases": [
      "Cabesang Tales",
      "Telesforo Juan de Dios",
      "Matanglawin"
    ],
    "category": "main",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "IV"
  },
  {
    "id": "juli",
    "name": "Juli",
    "role": "Daughter of Tales",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "Basilio's sweetheart enters service to raise money for her father's ransom."
    },
    "aliases": [
      "Juliana",
      "Julia"
    ],
    "category": "main",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "IV"
  },
  {
    "id": "florentino",
    "name": "Padre Florentino",
    "role": "Secular priest",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "Isagani's guardian shelters Simoun in his last hours."
    },
    "aliases": [],
    "category": "main",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "II"
  },
  {
    "id": "paulita",
    "name": "Paulita Gómez",
    "role": "Isagani's sweetheart",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "Doña Victorina's wealthy niece eventually marries Juanito Peláez."
    },
    "aliases": [
      "Paulita Gomez"
    ],
    "category": "main",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "I"
  },
  {
    "id": "fili-captain-general",
    "name": "The Captain-General",
    "role": "Colonial governor",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "The highest colonial official takes advice from Simoun."
    },
    "aliases": [
      "Kapitan Heneral",
      "His Excellency"
    ],
    "category": "supporting",
    "sourceStatus": "unnamed_in_published_text",
    "graphEligible": true,
    "firstAppearance": "I",
    "notes": "Keep distinct from the Noli officeholder unless textual evidence establishes identity."
  },
  {
    "id": "custodio",
    "name": "Don Custodio",
    "role": "Government adviser",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "He is assigned to decide the students' Spanish academy proposal."
    },
    "aliases": [
      "Custodio de Salazar y Sánchez de Monteredondo"
    ],
    "category": "supporting",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "I"
  },
  {
    "id": "benzayb",
    "name": "Ben-Zayb",
    "role": "Journalist",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "A self-important journalist who defends colonial authority."
    },
    "aliases": [
      "Ben Zayb",
      "Ibañez",
      "Ibáñez"
    ],
    "category": "supporting",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "I"
  },
  {
    "id": "irene",
    "name": "Padre Irene",
    "role": "Canon and adviser",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "An influential cleric connected to the students' petition and Capitán Tiago."
    },
    "aliases": [],
    "category": "supporting",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "I"
  },
  {
    "id": "camorra",
    "name": "Padre Camorra",
    "role": "Franciscan curate",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "The curate of Tiani abuses his position and threatens Juli."
    },
    "aliases": [],
    "category": "supporting",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "I"
  },
  {
    "id": "salvi",
    "name": "Padre Salví",
    "role": "Franciscan friar",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "The former curate of San Diego returns as an influential cleric."
    },
    "aliases": [
      "Padre Salvi",
      "Fray Bernardo Salví"
    ],
    "category": "supporting",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "I",
    "notes": "Existing Noli inventory ID; merge by ID when integrating both datasets."
  },
  {
    "id": "sibyla",
    "name": "Padre Sibyla",
    "role": "Dominican vice-rector",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "The Dominican from Noli now holds a senior university position."
    },
    "aliases": [
      "Padre Hernando de la Sibyla"
    ],
    "category": "supporting",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "I",
    "notes": "Existing Noli inventory ID; merge by ID when integrating both datasets."
  },
  {
    "id": "fernandez",
    "name": "Padre Fernández",
    "role": "Dominican professor",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "He debates Isagani about education and the obligations of teachers and students."
    },
    "aliases": [
      "Padre Fernandez"
    ],
    "category": "supporting",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "XI"
  },
  {
    "id": "millon",
    "name": "Padre Millon",
    "role": "Physics professor",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "His classroom treatment of Plácido illustrates the deficiencies of colonial education."
    },
    "aliases": [
      "Padre Millón"
    ],
    "category": "supporting",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "XIII"
  },
  {
    "id": "high-official",
    "name": "The High Official",
    "role": "Government official",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "He challenges the Captain-General and defends Basilio's case."
    },
    "aliases": [
      "Mataas na Kawani"
    ],
    "category": "supporting",
    "sourceStatus": "unnamed_in_published_text",
    "graphEligible": true,
    "firstAppearance": "XI"
  },
  {
    "id": "makaraig",
    "name": "Makaraig",
    "role": "Student leader",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "A wealthy student leading efforts to establish an academy of Spanish."
    },
    "aliases": [
      "Macaraig"
    ],
    "category": "supporting",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "II"
  },
  {
    "id": "placido",
    "name": "Plácido Penitente",
    "role": "Disillusioned student",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "Humiliated in class, he becomes increasingly dissatisfied with the university."
    },
    "aliases": [
      "Placido Penitente"
    ],
    "category": "supporting",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "XII"
  },
  {
    "id": "juanito",
    "name": "Juanito Peláez",
    "role": "Student and merchant's son",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "A favored student who eventually marries Paulita."
    },
    "aliases": [
      "Juanito Pelaez"
    ],
    "category": "supporting",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "XII"
  },
  {
    "id": "pecson",
    "name": "Pecson",
    "role": "Skeptical student",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "He doubts the prospects of the students' reform project."
    },
    "aliases": [
      "Pekson"
    ],
    "category": "supporting",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "XIV"
  },
  {
    "id": "sandoval",
    "name": "Sandoval",
    "role": "Spanish student and government employee",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "He argues in favor of the students' campaign."
    },
    "aliases": [],
    "category": "supporting",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "XIV"
  },
  {
    "id": "tadeo",
    "name": "Tadeo",
    "role": "Student",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "A student who habitually hopes classes will be canceled."
    },
    "aliases": [],
    "category": "supporting",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "XII"
  },
  {
    "id": "tiago",
    "name": "Capitán Tiago",
    "role": "Basilio's patron",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "His health deteriorates and his dependency on opium shapes his final years."
    },
    "aliases": [
      "Don Santiago de los Santos",
      "Kapitan Tiago"
    ],
    "category": "supporting",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "II",
    "notes": "Existing Noli inventory ID; merge by ID when integrating both datasets."
  },
  {
    "id": "victorina",
    "name": "Doña Victorina",
    "role": "Paulita's aunt",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "She searches for her husband, who has fled from her."
    },
    "aliases": [
      "Victorina de los Reyes de Espadaña"
    ],
    "category": "supporting",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "I",
    "notes": "Existing Noli inventory ID; merge by ID when integrating both datasets."
  },
  {
    "id": "tiburcio",
    "name": "Don Tiburcio de Espadaña",
    "role": "Estranged husband",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "He hides from his wife with Padre Florentino."
    },
    "aliases": [
      "Don Tiburcio"
    ],
    "category": "supporting",
    "sourceStatus": "offstage_mention",
    "graphEligible": true,
    "firstAppearance": "I",
    "notes": "Existing Noli inventory ID; merge by ID when integrating both datasets."
  },
  {
    "id": "selo",
    "name": "Tandang Selo",
    "role": "Father of Tales",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "Juli's grandfather suffers as the family is dispossessed."
    },
    "aliases": [
      "Old Selo"
    ],
    "category": "supporting",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "IV",
    "notes": "The text recalls his earlier encounter with Basilio; possible Noli mountain-household identity requires reconciliation."
  },
  {
    "id": "pasta",
    "name": "Señor Pasta",
    "role": "Lawyer",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "Isagani approaches him for support, but he counsels caution."
    },
    "aliases": [
      "Ginoong Pasta"
    ],
    "category": "supporting",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "XIV"
  },
  {
    "id": "quiroga",
    "name": "Quiroga",
    "role": "Chinese merchant",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "He seeks a consular appointment and is pressured by Simoun into helping his plans."
    },
    "aliases": [],
    "category": "supporting",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "X"
  },
  {
    "id": "leeds",
    "name": "Mr. Leeds",
    "role": "American entertainer",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "His mysterious talking-head exhibition unnerves Padre Salví."
    },
    "aliases": [
      "Mister Leeds"
    ],
    "category": "supporting",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "XVI"
  },
  {
    "id": "penchang",
    "name": "Hermana Penchang",
    "role": "Devout employer of Juli",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "She takes Juli into service and imposes religious obligations on her."
    },
    "aliases": [
      "Sister Penchang",
      "Hermana Pencháng"
    ],
    "category": "supporting",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "IX"
  },
  {
    "id": "timoteo",
    "name": "Don Timoteo Peláez",
    "role": "Merchant",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "Juanito's father hosts the wedding celebration."
    },
    "aliases": [
      "Don Timoteo Pelaez"
    ],
    "category": "supporting",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "XVI"
  },
  {
    "id": "capitan-basilio",
    "name": "Capitán Basilio",
    "role": "Wealthy town notable",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "He speaks with the students aboard the steamer and later appears among the jewelry buyers."
    },
    "aliases": [
      "Kapitan Basilio",
      "Captain Basilio"
    ],
    "category": "supporting",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "II",
    "notes": "Existing Noli inventory ID; merge by ID when integrating both datasets."
  },
  {
    "id": "hermana-bali",
    "name": "Hermana Bali",
    "role": "Neighbor and adviser",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "She advises Juli during the crisis surrounding Basilio's imprisonment."
    },
    "aliases": [
      "Sister Bali"
    ],
    "category": "minor",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "IV"
  },
  {
    "id": "camaroncocido",
    "name": "Camaroncocido",
    "role": "Impoverished Spanish observer",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "He observes the people gathered around the theater."
    },
    "aliases": [],
    "category": "minor",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "XXI"
  },
  {
    "id": "chichoy",
    "name": "Chichoy",
    "role": "Silversmith",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "He discusses rumors and later reports what was discovered at the wedding house."
    },
    "aliases": [],
    "category": "minor",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "XXVIII"
  },
  {
    "id": "tano",
    "name": "Tano",
    "role": "Son of Tales",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "Conscripted into service, he later appears as a member of the Civil Guard."
    },
    "aliases": [
      "Carolino"
    ],
    "category": "supporting",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "IV"
  },
  {
    "id": "lucia-tales",
    "name": "Lucia",
    "role": "Elder daughter of Tales",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "She dies during the family's early agricultural hardships."
    },
    "aliases": [
      "Lucía"
    ],
    "category": "minor",
    "sourceStatus": "offstage_mention",
    "graphEligible": false,
    "firstAppearance": "IV",
    "notes": "Do not merge with Lucia of the Noli mountain household. Candidate record; precise chapter or identification needs direct passage review."
  },
  {
    "id": "sinong",
    "name": "Sinong",
    "role": "Coachman",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "He drives Basilio and is repeatedly harassed by the Civil Guard."
    },
    "aliases": [
      "Cochero Sinong"
    ],
    "category": "minor",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "V"
  },
  {
    "id": "pepay",
    "name": "Pepay",
    "role": "Dancer",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "The students seek her influence with Don Custodio."
    },
    "aliases": [
      "Pepáy"
    ],
    "category": "minor",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "XX"
  },
  {
    "id": "cabesang-andang",
    "name": "Cabesang Andang",
    "role": "Plácido's mother",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "She urges her son to continue his education despite his frustration."
    },
    "aliases": [
      "Kabesang Andang"
    ],
    "category": "minor",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "XIX"
  },
  {
    "id": "tio-kiko",
    "name": "Tío Kiko",
    "role": "Theater-side acquaintance of Camaroncocido",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "He exchanges news with Camaroncocido near the theater."
    },
    "aliases": [
      "Tio Kiko"
    ],
    "category": "minor",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "XXI"
  },
  {
    "id": "mautang",
    "name": "Mautang",
    "role": "Civil Guard",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "A guard accompanying Carolino in the final mountain episode."
    },
    "aliases": [],
    "category": "minor",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "XXXVIII"
  },
  {
    "id": "sinang",
    "name": "Sinang",
    "role": "Returning friend of María Clara",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "She appears among the visitors examining Simoun's jewelry."
    },
    "aliases": [],
    "category": "minor",
    "sourceStatus": "published_text",
    "graphEligible": true,
    "firstAppearance": "X",
    "notes": "Existing Noli inventory ID; merge by ID when integrating both datasets."
  },
  {
    "id": "capitana-tika",
    "name": "Capitana Tika",
    "role": "Wife of Capitán Basilio",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "She appears in the household's visit to the jeweler."
    },
    "aliases": [
      "Capitana Ticâ",
      "Capitana Tica"
    ],
    "category": "minor",
    "sourceStatus": "published_text",
    "graphEligible": false,
    "firstAppearance": "X",
    "notes": "Existing Noli inventory ID; merge by ID when integrating both datasets. Candidate record; precise chapter or identification needs direct passage review."
  },
  {
    "id": "rafael",
    "name": "Don Rafael Ibarra",
    "role": "Father of Ibarra",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "His fate forms part of the background to Simoun's revenge."
    },
    "aliases": [],
    "category": "supporting",
    "sourceStatus": "offstage_mention",
    "graphEligible": false,
    "notes": "Existing Noli inventory ID; merge by ID when integrating both datasets. Candidate record; precise chapter or identification needs direct passage review."
  },
  {
    "id": "sisa",
    "name": "Sisa",
    "role": "Basilio's deceased mother",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "Basilio remembers his mother and visits her grave."
    },
    "aliases": [],
    "category": "supporting",
    "sourceStatus": "offstage_mention",
    "graphEligible": true,
    "firstAppearance": "VI",
    "notes": "Existing Noli inventory ID; merge by ID when integrating both datasets."
  },
  {
    "id": "crispin",
    "name": "Crispín",
    "role": "Basilio's deceased brother",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "His fate belongs to Basilio's remembered family tragedy."
    },
    "aliases": [
      "Crispin"
    ],
    "category": "minor",
    "sourceStatus": "offstage_mention",
    "graphEligible": false,
    "notes": "Existing Noli inventory ID; merge by ID when integrating both datasets. Candidate record; precise chapter or identification needs direct passage review."
  },
  {
    "id": "damaso",
    "name": "Padre Dámaso",
    "role": "Former curate of San Diego",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "His conduct in Noli belongs to the history remembered in the sequel."
    },
    "aliases": [
      "Padre Damaso",
      "Fray Dámaso"
    ],
    "category": "supporting",
    "sourceStatus": "offstage_mention",
    "graphEligible": false,
    "firstAppearance": "VI",
    "notes": "Existing Noli inventory ID; merge by ID when integrating both datasets. Candidate record; precise chapter or identification needs direct passage review."
  },
  {
    "id": "elias",
    "name": "Elías",
    "role": "Deceased ally of Ibarra",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "Basilio recalls the stranger who died near his mother's grave in Noli."
    },
    "aliases": [
      "Elias"
    ],
    "category": "supporting",
    "sourceStatus": "offstage_mention",
    "graphEligible": false,
    "firstAppearance": "VI",
    "notes": "Existing Noli inventory ID; merge by ID when integrating both datasets. Candidate record; precise chapter or identification needs direct passage review."
  }
];

export const filiUnnamedIndividuals: CharacterRecord[] = [
  {
    "id": "fili-steamer-captain",
    "name": "The Steamer Captain",
    "role": "Captain of the Bapor Tabo",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "He navigates the vessel carrying the main characters."
    },
    "aliases": [],
    "category": "unnamed",
    "sourceStatus": "unnamed_in_published_text",
    "graphEligible": false,
    "firstAppearance": "I"
  },
  {
    "id": "fili-friar-administrator",
    "name": "The Friar Administrator",
    "role": "Estate administrator",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "He claims rent on the land cultivated by Tales."
    },
    "aliases": [],
    "category": "unnamed",
    "sourceStatus": "unnamed_in_published_text",
    "graphEligible": false,
    "firstAppearance": "IV"
  },
  {
    "id": "fili-tales-wife",
    "name": "Wife of Kabesang Tales",
    "role": "Mother of Juli and Tano",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "She dies while the family clears and cultivates its land."
    },
    "aliases": [],
    "category": "unnamed",
    "sourceStatus": "offstage_mention",
    "graphEligible": false,
    "firstAppearance": "IV"
  },
  {
    "id": "fili-governor-m",
    "name": "Governor M——",
    "role": "Provincial governor",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "He attempts to pressure Tales into surrendering his claim."
    },
    "aliases": [],
    "category": "unnamed",
    "sourceStatus": "unnamed_in_published_text",
    "graphEligible": false,
    "firstAppearance": "IV"
  },
  {
    "id": "fili-new-tenant",
    "name": "The New Tenant",
    "role": "Successor on the disputed land",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "He occupies the land taken from Tales."
    },
    "aliases": [],
    "category": "unnamed",
    "sourceStatus": "unnamed_in_published_text",
    "graphEligible": false,
    "firstAppearance": "X"
  },
  {
    "id": "fili-new-tenant-wife",
    "name": "Wife of the New Tenant",
    "role": "Resident on the disputed land",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "She is involved in the aftermath of the land conflict."
    },
    "aliases": [],
    "category": "unnamed",
    "sourceStatus": "unnamed_in_published_text",
    "graphEligible": false,
    "firstAppearance": "X",
    "notes": "Candidate record; precise chapter or identification needs direct passage review."
  },
  {
    "id": "fili-isagani-mother",
    "name": "Isagani's Mother",
    "role": "Parent of Isagani",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "Her identity is discussed in connection with Isagani's upbringing."
    },
    "aliases": [],
    "category": "unnamed",
    "sourceStatus": "offstage_mention",
    "graphEligible": false,
    "firstAppearance": "II",
    "notes": "Candidate record; precise chapter or identification needs direct passage review."
  },
  {
    "id": "fili-florentino-mother",
    "name": "Padre Florentino's Mother",
    "role": "Mother of the priest",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "Her wishes influence his decision to enter the priesthood."
    },
    "aliases": [],
    "category": "unnamed",
    "sourceStatus": "offstage_mention",
    "graphEligible": false,
    "firstAppearance": "II",
    "notes": "Candidate record; precise chapter or identification needs direct passage review."
  },
  {
    "id": "fili-florentino-sweetheart",
    "name": "Padre Florentino's Former Sweetheart",
    "role": "Woman from his youth",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "His youthful attachment is recalled in his background."
    },
    "aliases": [],
    "category": "unnamed",
    "sourceStatus": "offstage_mention",
    "graphEligible": false,
    "firstAppearance": "II",
    "notes": "Candidate record; precise chapter or identification needs direct passage review."
  }
];

export const filiHistoricalLiteraryReferences: CharacterRecord[] = [
  {
    "id": "imuthis",
    "name": "Imuthis",
    "role": "Figure in the talking-head story",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "The character in Mr. Leeds's account of ancient Egypt; not a historical identity established by the novel."
    },
    "aliases": [],
    "category": "historical_literary_reference",
    "sourceStatus": "reference_only",
    "graphEligible": false,
    "firstAppearance": "XVIII"
  },
  {
    "id": "dona-geronima",
    "name": "Doña Gerónima",
    "role": "Figure in a local legend",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "A woman whose story is connected to the Pasig River."
    },
    "aliases": [
      "Doña Geronima"
    ],
    "category": "historical_literary_reference",
    "sourceStatus": "reference_only",
    "graphEligible": false,
    "firstAppearance": "III"
  },
  {
    "id": "fili-geronima-archbishop",
    "name": "The Archbishop in Doña Gerónima's Legend",
    "role": "Legendary archbishop",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "A former sweetheart who becomes an archbishop in the legend."
    },
    "aliases": [],
    "category": "historical_literary_reference",
    "sourceStatus": "reference_only",
    "graphEligible": false,
    "firstAppearance": "III"
  },
  {
    "id": "fili-chinese-legendary-merchant",
    "name": "Chinese Merchant of the Crocodile Legend",
    "role": "Figure in a local legend",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "The merchant in the story of the miraculous deliverance from a crocodile."
    },
    "aliases": [],
    "category": "historical_literary_reference",
    "sourceStatus": "reference_only",
    "graphEligible": false,
    "firstAppearance": "III"
  },
  {
    "id": "saint-nicholas",
    "name": "Saint Nicholas",
    "role": "Saint invoked in a local legend",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "The saint invoked in the crocodile legend."
    },
    "aliases": [
      "San Nicolás"
    ],
    "category": "historical_literary_reference",
    "sourceStatus": "reference_only",
    "graphEligible": false,
    "firstAppearance": "III"
  },
  {
    "id": "bernardo-carpio",
    "name": "Bernardo Carpio",
    "role": "Legendary figure",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "A legendary hero associated with the mountains of San Mateo."
    },
    "aliases": [
      "Bernardo del Carpio"
    ],
    "category": "historical_literary_reference",
    "sourceStatus": "reference_only",
    "graphEligible": false,
    "firstAppearance": "III"
  },
  {
    "id": "abraham",
    "name": "Abraham",
    "role": "Biblical figure",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "Invoked as an example in Ben-Zayb's reflections."
    },
    "aliases": [],
    "category": "historical_literary_reference",
    "sourceStatus": "reference_only",
    "graphEligible": false,
    "firstAppearance": "XXXVI"
  },
  {
    "id": "guzman-el-bueno",
    "name": "Guzmán el Bueno",
    "role": "Historical figure",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "Invoked in Ben-Zayb's reflections on heroism."
    },
    "aliases": [
      "Guzman El Bueno"
    ],
    "category": "historical_literary_reference",
    "sourceStatus": "reference_only",
    "graphEligible": false,
    "firstAppearance": "XXXVI"
  },
  {
    "id": "brutus",
    "name": "Brutus",
    "role": "Classical historical figure",
    "novels": [
      "fili"
    ],
    "bio": {
      "fili": "Invoked in Ben-Zayb's reflections; exact Brutus identity not assumed."
    },
    "aliases": [],
    "category": "historical_literary_reference",
    "sourceStatus": "reference_only",
    "graphEligible": false,
    "firstAppearance": "XXXVI"
  }
];

export const filiInventoryCounts = {
  namedAndRoleIdentifiedCharacters: filiCharacters.length,
  unnamedIndividuals: filiUnnamedIndividuals.length,
  historicalLiteraryReferences: filiHistoricalLiteraryReferences.length,
} as const;

"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { getCharacterPortrait } from "./characterPortraits";
import CharacterDetails from "./CharacterDetails";
import { buildCharacterGraphElements } from "./characterGraphData";

type Novel = "noli" | "fili" | "both";
type Person = { id: string; label: string; role: string; color: string; aliases: string[]; bios: Partial<Record<"noli" | "fili", string>> };
type Tie = { id: string; source: string; target: string; label: string };
type Family = { id: string; title: string; people: Person[]; ties: Tie[]; rows: Person[][] };

// Editorial arrangement of the existing inventory, not an inference from
// the order of source and target (the relationship records are undirected).
// Values represent relative generations within each connected family.
const generation: Record<string, number> = {
    "don-pedro-eibarramendia": 0, "don-saturnino": 1, rafael: 2, "crisostomo-ibarra": 3,
    damaso: 0, pia: 0, tiago: 0, isabel: 0, "maria-clara": 1,
    sisa: 0, "pedro-sisa": 0, basilio: 1, crispin: 1,
    selo: 0, tales: 1, "fili-tales-wife": 1, juli: 2, tano: 2, lucia: 2, "lucia-tales": 2,
    victorina: 0, tiburcio: 0, paulita: 1,
    alferez: 0, consolacion: 0, filipo: 0, doray: 0,
    "capitan-basilio": 0, "capitana-tika": 0, sinang: 1, victoria: 1,
    "tarsilo-bruno-father": 0, bruno: 1, tarsilo: 1,
    lucas: 0, "yellow-man": 0, tinong: 0, tinchang: 0, "don-primitivo": 0,
    "elias-grandfather": 0, "elias-grandmother": 0, "elias-father": 1, "elias-mother": 1, balat: 1,
    elias: 2, "elias-twin-sister": 2,
    "capitana-tinay": 0, antonio: 1,
    "andong-mother-in-law": 0, andong: 1,
    "fili-florentino-mother": 0, florentino: 1, isagani: 2,
    timoteo: 0, juanito: 1, "cabesang-andang": 0, placido: 1,
};
const familyTitles: [string, string][] = [
    ["crisostomo-ibarra", "The Ibarra family"], ["maria-clara", "María Clara's family"],
    ["basilio", "Sisa's family"], ["elias", "Elías's family"], ["selo", "Tandang Selo's family"],
    ["victorina", "Doña Victorina's family"], ["alferez", "The Alférez and Doña Consolación"],
    ["capitan-basilio", "Sinang's family"], ["filipo", "Don Filipo's family"],
    ["bruno", "Bruno and Tarsilo's family"], ["lucas", "Lucas and his brother"],
    ["tinong", "Capitán Tinong's family"], ["antonio", "Antonio's family"],
    ["isagani", "Isagani and Padre Florentino"], ["juanito", "The Peláez family"],
    ["placido", "Plácido Penitente's family"], ["andong", "Andong's family"],
];

export function buildFamilyGroups(novel: Novel): Family[] {
    const elements = buildCharacterGraphElements(novel);
    const people = new Map<string, Person>();
    const ties: Tie[] = [];
    for (const { data } of elements) {
        if (typeof data.source === "string" && typeof data.target === "string") {
            if (data.relationshipType === "family") ties.push({ id: String(data.id), source: data.source, target: data.target, label: String(data.label) });
        } else if (data.source === undefined) {
            people.set(String(data.id), {
                id: String(data.id), label: String(data.label), role: String(data.role ?? ""), color: String(data.color),
                aliases: Array.isArray(data.aliases) ? data.aliases.filter((a: unknown): a is string => typeof a === "string") : [],
                bios: data.biosByNovel ?? {},
            });
        }
    }
    const adjacency = new Map<string, Set<string>>();
    const validTies = ties.filter(t => people.has(t.source) && people.has(t.target));
    for (const tie of validTies) {
        if (!adjacency.has(tie.source)) adjacency.set(tie.source, new Set());
        if (!adjacency.has(tie.target)) adjacency.set(tie.target, new Set());
        adjacency.get(tie.source)!.add(tie.target);
        adjacency.get(tie.target)!.add(tie.source);
    }
    const visited = new Set<string>();
    const families: Family[] = [];
    for (const root of adjacency.keys()) {
        if (visited.has(root)) continue;
        const queue = [root];
        const ids = new Set<string>();
        visited.add(root);
        for (let i = 0; i < queue.length; i++) {
            const id = queue[i]; ids.add(id);
            for (const neighbor of adjacency.get(id) ?? []) {
                if (!visited.has(neighbor)) { visited.add(neighbor); queue.push(neighbor); }
            }
        }
        const members = [...ids].map(id => people.get(id)!);
        const known = familyTitles.find(([id]) => ids.has(id));
        const levels = new Map<number, Person[]>();
        for (const person of members) {
            const level = generation[person.id] ?? 0;
            const row = levels.get(level) ?? [];
            row.push(person); levels.set(level, row);
        }
        const lo = Math.min(...levels.keys()), hi = Math.max(...levels.keys());
        const rows = Array.from({ length: hi - lo + 1 }, (_, i) => (levels.get(lo + i) ?? []).sort((a, b) => a.label.localeCompare(b.label)));
        families.push({
            id: known?.[0] ?? root, title: known?.[1] ?? `${members[0].label}'s family`, people: members,
            ties: validTies.filter(t => ids.has(t.source) && ids.has(t.target)), rows
        });
    }
    const order = (id: string) => { const n = familyTitles.findIndex(([key]) => key === id); return n < 0 ? familyTitles.length : n; };
    return families.sort((a, b) => order(a.id) - order(b.id));
}

const CARD_W = 192, CARD_H = 192, COL_GAP = 32, ROW_GAP = 88, PAD = 40;
const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const button = "rounded-md border border-[#c8b58e] bg-[#fffaf0] px-3 py-2 text-sm text-[#503a29] hover:border-[#31655e]";

// Shared manifest: later portrait batches work without changing this component.
function FamilyPortrait({ person, novel, large = false }: { person: Person; novel: Novel; large?: boolean }) {
    const portrait = getCharacterPortrait(person.id, novel);
    const [failedUrl, setFailedUrl] = useState<string | undefined>(undefined);
    const initials = person.label.split(/\s+/).slice(0, 2).map(s => s[0]).join("");
    const size = large ? 120 : 88;
    return (
        <span className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 font-serif font-semibold text-white" style={{ width: size, height: size, borderColor: person.color, backgroundColor: person.color, fontSize: large ? 28 : 18 }}>
            {portrait && failedUrl !== portrait ? (
                <Image src={portrait} alt={`Artistic portrait of ${person.label}`} width={size} height={size} unoptimized className="h-full w-full object-cover" onError={() => setFailedUrl(portrait)} />
            ) : <span aria-hidden="true">{initials}</span>}
        </span>
    );
}

function FamilyDiagram({ family, novel, selected, onSelect }: { family: Family; novel: Novel; selected: string | null; onSelect: (p: Person) => void }) {
    const width = Math.max(340, Math.max(...family.rows.map(r => r.length)) * (CARD_W + COL_GAP) - COL_GAP + PAD * 2);
    const height = family.rows.length * (CARD_H + ROW_GAP) - ROW_GAP + PAD * 2;
    const relatedIds = new Set(family.ties.flatMap(t => selected === t.source ? [t.target] : selected === t.target ? [t.source] : []));
    const positions = new Map<string, { x: number; y: number }>();
    family.rows.forEach((row, i) => {
        const rowW = row.length * (CARD_W + COL_GAP) - COL_GAP;
        row.forEach((p, j) => positions.set(p.id, { x: (width - rowW) / 2 + j * (CARD_W + COL_GAP), y: PAD + i * (CARD_H + ROW_GAP) }));
    });
    return (
        <section className="min-w-0 rounded-xl border border-[#d8c6a0] bg-[#fffaf0] shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-xl border-b border-[#e4d7ba] bg-[#f8efd9] px-5 py-4">
                <h3 className="font-serif text-lg font-semibold text-[#38231d]">{family.title}</h3>
                <span className="rounded-full border border-[#d8c6a0] bg-[#fffaf0] px-3 py-1 text-xs text-[#806b4b]">{family.people.length} characters</span>
            </div>
            <div className="overflow-x-auto overscroll-x-contain rounded-b-xl bg-[#fffdf5] px-2 py-3 focus-visible:outline-2 focus-visible:outline-[#b58a40]" tabIndex={0} aria-label={`Scrollable diagram: ${family.title}`}>
                <div className="relative mx-auto" style={{ width, height, minWidth: width }}>
                    <svg aria-hidden="true" className="pointer-events-none absolute inset-0" width={width} height={height}>
                        {family.ties.map(t => {
                            const a = positions.get(t.source)!, b = positions.get(t.target)!;
                            const same = a.y === b.y;
                            const top = a.y < b.y ? a : b, bottom = a.y < b.y ? b : a;
                            const x1 = top.x + CARD_W / 2, x2 = bottom.x + CARD_W / 2;
                            const y1 = top.y + CARD_H, y2 = bottom.y;
                            const mid = (y1 + y2) / 2;
                            const d = same
                                ? `M ${a.x + CARD_W / 2} ${a.y + CARD_H} V ${a.y + CARD_H + 14} H ${b.x + CARD_W / 2} V ${b.y + CARD_H}`
                                : `M ${x1} ${y1} V ${mid} H ${x2} V ${y2}`;
                            const active = selected === t.source || selected === t.target;
                            return <path key={t.id} d={d} fill="none" stroke={active ? "#b58a40" : "#7d6b9f"} strokeWidth={active ? 3 : 1.8} strokeDasharray={same ? "5 4" : undefined} opacity={selected && family.people.some(p => p.id === selected) && !active ? 0.3 : 0.85} />;
                        })}
                    </svg>
                    {family.people.map(p => {
                        const pos = positions.get(p.id)!;
                        return <button key={p.id} type="button" onClick={() => onSelect(p)} aria-pressed={selected === p.id}
                            className={`absolute flex flex-col items-center justify-center gap-2 rounded-xl border bg-[#fffdf5] px-3 py-3 text-center shadow-sm transition hover:border-[#b58a40] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b58a40] ${selected === p.id ? "border-[#b58a40] ring-2 ring-[#b58a40]/40 shadow-md" : relatedIds.has(p.id) ? "border-[#b58a40]/70" : "border-[#d4c5a8]"}`}
                            style={{ left: pos.x, top: pos.y, width: CARD_W, height: CARD_H }}>
                            <FamilyPortrait person={p} novel={novel} />
                            <span className="line-clamp-2 font-serif text-sm font-semibold leading-5 text-[#38231d]">{p.label}</span>
                            <span className="line-clamp-1 text-[11px] leading-4 text-[#806b4b]" title={p.role}>{p.role}</span>
                        </button>;
                    })}
                </div>
            </div>
        </section>
    );
}

export default function CharacterFamilyTree({ novel }: { novel: Novel }) {
    const families = useMemo(() => buildFamilyGroups(novel), [novel]);
    const [query, setQuery] = useState("");
    const [selectedFamily, setSelectedFamily] = useState("all");
    const [selected, setSelected] = useState<Person | null>(null);
    const term = normalize(query);
    const displayed = families.filter(f => (selectedFamily === "all" || f.id === selectedFamily) && (!term || normalize(f.title).includes(term) || f.people.some(p => [p.label, ...p.aliases].some(s => normalize(s).includes(term)))));
    return (
        <div className="bg-[#f6edcf] text-[#372b20]">
            <div className="border-b border-[#d8c6a0] bg-[#fbf4df] p-4 sm:p-6">
                <h2 className="font-serif text-2xl font-semibold">Family connections</h2>
                <p className="mt-1 text-sm leading-6 text-[#765f43]">Explore separate family groups and select a character to read their recorded relationships. Generations are arranged from older relatives to younger relatives.</p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                    <input type="search" aria-label="Search families or characters" placeholder="Search families or characters..." value={query} onChange={e => { setQuery(e.target.value); setSelectedFamily("all"); setSelected(null); }} className="min-w-0 flex-1 rounded-md border border-[#c8b58e] bg-[#fffdf5] px-3 py-2.5 text-sm sm:min-w-[220px]" />
                    <select aria-label="Choose a family" value={selectedFamily} onChange={e => { setSelectedFamily(e.target.value); setQuery(""); setSelected(null); }} className="max-w-full rounded-md border border-[#c8b58e] bg-[#fffdf5] px-3 py-2.5 text-sm">
                        <option value="all">All families</option>
                        {families.map(f => <option key={f.id} value={f.id}>{f.title}</option>)}
                    </select>
                    <button type="button" className={button} onClick={() => { setQuery(""); setSelectedFamily("all"); setSelected(null); }}>Reset</button>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#806b4b]">
                    <span>{displayed.length} of {families.length} family groups</span>
                    <span className="flex items-center gap-2"><span className="w-6 border-t-2 border-[#7d6b9f]" />Recorded family tie</span>
                    <span className="flex items-center gap-2"><span className="w-6 border-t-2 border-dashed border-[#7d6b9f]" />Same-level tie</span>
                    <span className="flex items-center gap-2"><span className="w-6 border-t-2 border-[#b58a40]" />Selected character's ties</span>
                </div>
                <p className="mt-2 text-xs leading-5 text-[#806b4b]">Select a portrait for the shared character profile and relationship labels. Scroll wide diagrams horizontally on smaller screens. Generational placement and relationship records remain subject to literary review.</p>
            </div>
            <div className="grid items-start gap-5 p-4 sm:p-6 xl:grid-cols-[minmax(0,1fr)_320px]">
                <div className="grid min-w-0 gap-5">
                    {displayed.length ? displayed.map(f => <FamilyDiagram key={f.id} family={f} novel={novel} selected={selected?.id ?? null} onSelect={setSelected} />) : <p className="rounded-lg border border-[#d8c6a0] bg-[#fffaf0] p-6 text-sm">No matching families found.</p>}
                </div>
                <aside className="min-w-0 rounded-xl border border-[#d8c6a0] bg-[#fffaf0] p-5 xl:sticky xl:top-4 xl:max-h-[calc(100dvh-2rem)] xl:overflow-y-auto">
                    <CharacterDetails novel={novel} selectedId={selected?.id ?? null} onClear={() => setSelected(null)}
                        canNavigate={id => displayed.some(f => f.people.some(p => p.id === id))}
                        onNavigate={id => {
                            const person = displayed.flatMap(f => f.people).find(p => p.id === id);
                            if (person) setSelected(person);
                        }} />
                </aside>
            </div>
        </div>
    );
}

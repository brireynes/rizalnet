"use client";

import { useMemo } from "react";
import Image from "next/image";
import { buildCharacterGraphElements } from "./characterGraphData";
import { getCharacterPortrait } from "./characterPortraits";

type Novel = "noli" | "fili" | "both";
const titles = { noli: "Noli Me Tangere", fili: "El Filibusterismo", both: "Both Novels" } as const;

type Profile = {
    id: string; label: string; color: string; role: string; aliases: string[];
    bios: Partial<Record<"noli" | "fili", string>>;
};

/** All modes read the same novel-specific profile, independent of graph filters. */
export function buildProfileIndex(novel: Novel) {
    const elements = buildCharacterGraphElements(novel);
    const people = new Map<string, Profile>();
    const links: { id: string; source: string; target: string; label: string; color: string; type: string }[] = [];
    for (const { data } of elements) {
        if (typeof data.source === "string" && typeof data.target === "string") {
            links.push({ id: String(data.id), source: data.source, target: data.target,
                label: String(data.label ?? "Connected"), color: String(data.color ?? "#b58a40"),
                type: String(data.relationshipType ?? "association") });
        } else if (data.source === undefined) {
            const id = String(data.characterId ?? data.id);
            people.set(id, { id, label: String(data.label), color: String(data.color),
                role: String(data.role ?? ""),
                aliases: Array.isArray(data.aliases) ? data.aliases.filter((a: unknown): a is string => typeof a === "string") : [],
                bios: data.biosByNovel ?? {} });
        }
    }
    return { people, links };
}

type Props = {
    novel: Novel;
    selectedId: string | null;
    onClear: () => void;
    onNavigate?: (id: string) => void;
    canNavigate?: (id: string) => boolean;
};

export default function CharacterDetails({ novel, selectedId, onClear, onNavigate, canNavigate }: Props) {
    const index = useMemo(() => buildProfileIndex(novel), [novel]);
    const person = selectedId ? index.people.get(selectedId) : undefined;
    const portrait = person ? getCharacterPortrait(person.id, novel) : undefined;
    const connections = person ? index.links.filter(l => l.source === person.id || l.target === person.id) : [];
    return (
        <div className="min-w-0">
            <div className="mb-5 border-b border-[#ddcba7] pb-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a8058]">RizalNet · Character index</p>
                <h2 className="mt-2 font-serif text-xl text-[#38231d]">Character details</h2>
                <p className="mt-1 text-xs text-[#806b4b]">{titles[novel]}</p>
            </div>
            {person ? <div key={person.id} className="space-y-4" aria-live="polite">
                {portrait ? <figure className="mx-auto max-w-[220px]">
                    <Image src={portrait} alt={`Illustrated portrait of ${person.label}`} width={256} height={256} unoptimized
                        className="aspect-square w-full rounded-lg border-2 object-cover shadow-sm" style={{ borderColor: person.color }} />
                    <figcaption className="mt-2 text-center text-[10px] text-[#806b4b]">AI-generated artistic interpretation</figcaption>
                </figure> : <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#b58a40] font-serif text-2xl text-[#fff8e8]" style={{backgroundColor: person.color}}>{person.label.charAt(0)}</div>}
                <h3 className="font-serif text-2xl font-semibold leading-snug text-[#38231d]">{person.label}</h3>
                {person.role && <p className="text-sm leading-6 text-[#806b4b]">{person.role}</p>}
                {person.aliases.length > 0 && <p className="text-xs leading-5 text-[#806b4b]">Also known as: {person.aliases.join(", ")}</p>}
                {(["noli", "fili"] as const).map(n => person.bios[n] && <section key={n}>
                    <h4 className="font-serif font-semibold">{titles[n]}</h4>
                    <p className="mt-1 text-sm leading-6">{person.bios[n]}</p>
                </section>)}
                {!person.bios.noli && !person.bios.fili && <p className="text-sm text-[#806b4b]">Biography not yet available.</p>}
                <h4 className="border-t border-[#ddcba7] pt-4 text-sm font-semibold">Recorded connections ({connections.length})</h4>
                <p className="text-xs leading-5 text-[#806b4b]">Includes recorded connections in the selected novel, even when a character is hidden by the current graph filter.</p>
                <div className="space-y-2">
                    {connections.map(l => {
                        const other = index.people.get(l.source === person.id ? l.target : l.source);
                        if (!other) return null;
                        const navigable = !!onNavigate && (canNavigate?.(other.id) ?? true);
                        const content = <><span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: l.color }} />
                            <span className="min-w-0"><span className="block text-sm font-medium">{other.label}</span><span className="block text-xs text-[#806b4b]">{l.label}</span></span></>;
                        const style = "flex w-full items-start gap-2 rounded-md border border-[#e3d4b6] bg-[#fffdf5] p-3 text-left";
                        return navigable ? <button key={l.id} type="button" className={`${style} hover:border-[#b58a40]`} onClick={() => onNavigate?.(other.id)}>{content}</button>
                            : <div key={l.id} className={style}>{content}</div>;
                    })}
                    {!connections.length && <p className="text-sm text-[#806b4b]">No recorded graph connections in this novel selection.</p>}
                </div>
                <p className="text-xs leading-5 text-[#806b4b]">Research records and relationships remain subject to literary verification.</p>
                <button type="button" onClick={onClear} className="w-full rounded-lg border border-[#cdbb96] px-3 py-2.5 text-xs font-medium text-[#604a32] hover:border-[#31655e]">Clear character selection</button>
            </div> : <div className="flex min-h-[230px] flex-col items-center justify-center text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-[#d8c6a0] bg-[#f5ebd3] text-3xl text-[#9a8058]">❦</div>
                <h3 className="font-serif text-base text-[#604a32]">Select a character</h3>
                <p className="mt-2 max-w-[220px] text-xs leading-5 text-[#806b4b]">Choose a character or search by name to explore their biography and connections.</p>
            </div>}
        </div>
    );
}

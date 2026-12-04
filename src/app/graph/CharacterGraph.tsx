"use client";

import { Component, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";

type Novel = "noli" | "fili" | "both";
// Load each visualization only when the user opens that mode.
function GraphLoading({ name }: { name: string }) {
    return (
        <div role="status" className="flex min-h-[520px] flex-col items-center justify-center gap-4 bg-[#f6edcf] font-serif text-[#806b4b]">
            <span aria-hidden="true" className="h-8 w-8 animate-spin rounded-full border-2 border-[#d8c6a0] border-t-[#31655e] motion-reduce:animate-none" />
            <p>Opening {name}...</p>
        </div>
    );
}

const Network3D = dynamic(() => import("./CharacterGraph3D"), {
    ssr: false,
    loading: () => <GraphLoading name="the 3D network" />,
});
const CharacterGraph2D = dynamic(() => import("./CharacterGraph2D"), {
    ssr: false,
    loading: () => <GraphLoading name="the 2D network" />,
});
const CharacterFamilyTree = dynamic(() => import("./CharacterFamilyTree"), {
    ssr: false,
    loading: () => <GraphLoading name="the family tree" />,
});

class GraphBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
    state = { failed: false };
    static getDerivedStateFromError() { return { failed: true }; }
    render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export default function CharacterGraph({ novel }: { novel: Novel }) {
    const [mode, setMode] = useState<"3d" | "2d" | "family">("3d");
    return (
        <div className="flex min-w-0 w-full flex-col text-[#372b20]">
            <div className="flex flex-wrap items-center gap-3 border-b border-[#d8c6a0] bg-[#efe5cd] px-4 py-4 sm:px-5">
                <span className="font-serif text-sm font-semibold">Visualization</span>
                {([['3d', '3D Network'], ['2d', '2D Network'], ['family', 'Family Tree']] as const).map(([value, label]) => (
                    <button key={value} type="button" aria-pressed={mode === value} onClick={() => setMode(value)}
                        className={`rounded-md border px-4 py-2 text-sm transition ${mode === value ? "border-[#38231d] bg-[#38231d] text-[#fff8e8]" : "border-[#c8b58e] bg-[#fff8e8] text-[#503a29] hover:border-[#31655e]"}`}>
                        {label}
                    </button>
                ))}
            </div>
            {mode === "3d" ? <GraphBoundary key={novel} fallback={<div className="min-h-[300px] bg-[#fbf4df] p-8"><p className="mb-4 text-sm">The 3D renderer could not start. Try the 2D network instead.</p><button type="button" className="rounded-md bg-[#38231d] px-4 py-2 text-sm text-white" onClick={() => setMode("2d")}>Open 2D network</button></div>}><Network3D novel={novel} /></GraphBoundary> : mode === "family" ? <CharacterFamilyTree key={novel} novel={novel} /> : <CharacterGraph2D novel={novel} />}
        </div>
    );
}

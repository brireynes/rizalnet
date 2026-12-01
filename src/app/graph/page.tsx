
import { Suspense } from "react";
import Link from "next/link";
import CharacterGraph from "./CharacterGraph";
type Novel = "noli" | "fili" | "both";

const novelTitles: Record<Novel, string> = {
    noli: "Noli Me Tangere",
    fili: "El Filibusterismo",
    both: "Both Novels",
};


type GraphPageProps = {
    searchParams: Promise<{ novel?: string }>;
};

export default function GraphPage({
    searchParams,
}: GraphPageProps) {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-[#f8f8f6]">
                    <p className="text-sm font-medium text-gray-600">
                        Loading character network...
                    </p>
                </div>
            }
        >
            <GraphContent searchParams={searchParams} />
        </Suspense>
    );
}

async function GraphContent({
    searchParams,
}: GraphPageProps) {
    const params = await searchParams;


    const selectedNovel: Novel =
        params.novel === "noli" || params.novel === "fili"
            ? params.novel
            : "both";

    return (
        <main className="flex min-h-screen flex-col bg-[#f8f8f6] text-[#23313b]">

            {/* Navigation */}
            <header className="border-b border-gray-200 bg-white">
                <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#183b50] text-xl font-bold text-white">
                            R
                        </div>

                        <span className="text-2xl font-bold tracking-tight">
                            RizalNet
                        </span>
                    </Link>

                    <Link
                        href="/"
                        className="text-sm font-medium text-gray-600 hover:text-[#183b50]"
                    >
                        Back to Home
                    </Link>
                </nav>
            </header>

            {/* Graph page content */}
            <section className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">

                {/* Page title */}
                <div className="mb-6">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#9b754e]">
                        Character Network
                    </p>

                    <h1 className="font-serif text-3xl font-bold">
                        {novelTitles[selectedNovel]}
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Explore characters and discover their connections.
                    </p>
                </div>

                {/* Novel selection */}
                <div className="mb-5 flex flex-wrap gap-2">
                    {(Object.keys(novelTitles) as Novel[]).map((novel) => (
                        <Link
                            key={novel}
                            href={`/graph?novel=${novel}`}
                            aria-current={selectedNovel === novel ? "page" : undefined}
                            className={`rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors ${selectedNovel === novel
                                    ? "border-[#183b50] bg-[#183b50] text-white"
                                    : "border-gray-200 bg-white text-gray-600 hover:bg-gray-100"
                                }`}
                        >
                            {novelTitles[novel]}
                        </Link>
                    ))}
                </div>

                {/* Graph container */}
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                    {/* Graph toolbar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-4">
                        <h2 className="text-sm font-semibold">
                            Character Network Graph
                        </h2>
                    </div>

                    {/* Interactive graph canvas */}
                    <CharacterGraph
                        key={selectedNovel}
                        novel={selectedNovel}
                    />

                    {/* Graph status */}
                    <div className="border-t border-gray-200 px-4 py-3 text-xs text-gray-500">
                        Currently viewing: {novelTitles[selectedNovel]}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-gray-200 bg-white px-6 py-5 text-center text-xs text-gray-500">
                RizalNet — A Computer Science Project
            </footer>
        </main>
    );
}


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
                <main className="flex min-h-dvh items-center justify-center bg-[#efe5cd] text-[#372b20]">
                    <p className="font-serif text-sm text-[#806b4b]">
                        Opening the character encyclopedia...
                    </p>
                </main>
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
        <main className="min-h-dvh w-full bg-[#efe5cd] text-[#372b20]">

            {/* MAIN NAVIGATION */}
            <header className="relative z-20 border-b border-[#806047] bg-[#38231d] text-[#f6edcf] shadow-md">
                <nav className="mx-auto flex w-full max-w-[1800px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">

                    {/* BRAND */}
                    <Link
                        href="/"
                        className="group flex items-center gap-3"
                    >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#b58a40] font-serif text-xl text-[#dfc28b] transition group-hover:bg-[#b58a40]/15">
                            R
                        </span>

                        <span>
                            <span className="block font-serif text-lg font-semibold tracking-wide">
                                RizalNet
                            </span>

                            <span className="hidden text-[9px] uppercase tracking-[0.2em] text-[#cbb58a] sm:block">
                                An Interactive Literary Atlas
                            </span>
                        </span>
                    </Link>

                    {/* BACK BUTTON */}
                    <Link
                        href="/"
                        className="rounded-md border border-[#9d8059] px-4 py-2 text-xs font-medium text-[#f6edcf] transition hover:border-[#d8bd83] hover:bg-white/5 sm:text-sm"
                    >
                        ← Back to the book
                    </Link>
                </nav>
            </header>

            {/* MAIN PAGE CONTENT */}
            <section className="mx-auto flex w-full max-w-[1800px] flex-col px-3 py-5 sm:px-5 sm:py-6 lg:px-8 lg:py-8">

                {/* PAGE TITLE AND NOVEL SELECTOR */}
                <div className="mb-5 flex flex-col gap-5 rounded-xl border border-[#d5c39f] bg-[#f5ecd7] p-4 shadow-sm sm:p-6 lg:flex-row lg:items-end lg:justify-between lg:gap-8">

                    {/* PAGE DESCRIPTION */}
                    <div className="min-w-0">
                        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#94764c]">
                            The World of José Rizal
                            <span className="mx-2">·</span>
                            Character Encyclopedia
                        </p>

                        <h1 className="font-serif text-2xl font-semibold leading-tight text-[#38231d] sm:text-3xl lg:text-4xl">
                            {novelTitles[selectedNovel]}
                        </h1>

                        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#765f43]">
                            Explore the characters, discover their
                            connections, and trace the relationships
                            within José Rizal's literary works.
                        </p>
                    </div>

                    {/* NOVEL SELECTOR */}
                    <nav
                        aria-label="Choose a novel"
                        className="flex shrink-0 flex-wrap gap-2"
                    >
                        {(Object.keys(novelTitles) as Novel[]).map(
                            (novel) => {
                                const active =
                                    selectedNovel === novel;

                                return (
                                    <Link
                                        key={novel}
                                        href={`/graph?novel=${novel}`}
                                        aria-current={
                                            active ? "page" : undefined
                                        }
                                        className={`rounded-lg border px-4 py-2.5 text-xs font-medium transition duration-200 sm:text-sm ${active
                                                ? "border-[#38231d] bg-[#38231d] text-[#f6edcf] shadow-sm"
                                                : "border-[#cdbb96] bg-[#fffaf0] text-[#604a32] hover:border-[#94764c] hover:bg-white"
                                            }`}
                                    >
                                        {novelTitles[novel]}
                                    </Link>
                                );
                            }
                        )}
                    </nav>
                </div>

                {/* CHARACTER GRAPH WORKSPACE */}
                <div className="flex min-h-[720px] w-full flex-col sm:min-h-[760px]">

                    <CharacterGraph
                        key={selectedNovel}
                        novel={selectedNovel}
                    />

                </div>

                {/* FOOTER */}
                <footer className="mt-6 border-t border-[#d5c39f] py-5 text-center">
                    <p className="font-serif text-xs text-[#806b4b]">
                        RizalNet · An Interactive Exploration of
                        Noli Me Tangere and El Filibusterismo
                    </p>
                </footer>

            </section>
        </main>
    );
}

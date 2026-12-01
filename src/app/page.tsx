
import Link from "next/link";

const novels = [
  {
    id: "noli",
    title: "Noli Me Tangere",
    year: "1887",
    color: "#28495d",
    description: "Explore the characters and their relationships.",
  },
  {
    id: "fili",
    title: "El Filibusterismo",
    year: "1891",
    color: "#633c45",
    description: "Explore the characters and their relationships.",
  },
];

function NovelGraphic({ novel }: { novel: string }) {
  return (
    <svg
      viewBox="0 0 160 95"
      className="h-28 w-44"
      fill="none"
      stroke="#eadbc0"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      {novel === "noli" ? (
        <g>
          <path d="M20 82H140" />
          <path d="M40 82V41L65 21L90 41V82" />
          <path d="M34 41H96" />
          <path d="M65 21V5M58 12H72" />
          <path d="M55 82V60Q65 45 75 60V82" />
          <path d="M97 82V53H130V82" />
          <path d="M94 53L114 37L133 53" />
          <circle cx="65" cy="42" r="6" />
        </g>
      ) : (
        <g>
          <path d="M55 82H105L99 75H61Z" />
          <path d="M65 75L73 62H87L95 75" />
          <path d="M74 62V49H86V62" />
          <path d="M68 49Q80 17 92 49Z" />
          <path d="M80 24C68 13 77 6 80 3" />
          <path d="M80 24C91 13 85 6 83 4" />
          <path d="M65 49H95" />
          <circle cx="80" cy="43" r="30" opacity=".2" />
          <circle cx="80" cy="43" r="40" opacity=".15" />
        </g>
      )}
    </svg>
  );
}

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col bg-[#f8f8f6] text-[#23313b]">

      {/* Navigation bar */}
      <header className="border-b border-gray-200 bg-white">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link
            href="/"
            className="flex items-center gap-3"
          >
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
            Home
          </Link>
        </nav>
      </header>

      {/* Main content */}
      <section className="mx-auto w-full max-w-6xl flex-1 px-6 py-14">

        {/* Introduction */}
        <div className="mb-12 max-w-2xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#9b754e]">
            Literature Through Connections
          </p>

          <h1 className="mb-4 font-serif text-4xl font-bold sm:text-5xl">
            Explore Rizal&apos;s Novels
          </h1>

          <p className="leading-relaxed text-gray-600">
            Discover the characters, stories, and connections
            behind José Rizal&apos;s two renowned novels through
            interactive character network graphs.
          </p>
        </div>

        {/* Novel selection */}
        <h2 className="mb-2 text-xl font-semibold">
          Select a novel
        </h2>

        <p className="mb-6 text-sm text-gray-500">
          Choose a novel to explore its character network.
        </p>

        {/* Novel cards */}
        <div className="grid max-w-2xl grid-cols-1 gap-5 sm:grid-cols-2">
          {novels.map((novel) => (
            <Link
              key={novel.id}
              href={`/graph?novel=${novel.id}`}
              className="group overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              {/* Graphical banner */}
              <div
                className="relative flex h-32 items-center justify-center"
                style={{ backgroundColor: novel.color }}
              >
                <NovelGraphic novel={novel.id} />

                <span className="absolute left-4 top-3 text-xs tracking-widest text-white/80">
                  {novel.year}
                </span>
              </div>

              {/* Card information */}
              <div className="p-5">
                <h3 className="font-serif text-xl font-bold">
                  {novel.title}
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  {novel.description}
                </p>

                <div
                  className="mt-5 flex items-center justify-between text-sm font-semibold"
                  style={{ color: novel.color }}
                >
                  Explore Novel

                  <span className="transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white px-6 py-5 text-center text-xs text-gray-500">
        RizalNet — A Computer Science Project
      </footer>

    </main>
  );
}

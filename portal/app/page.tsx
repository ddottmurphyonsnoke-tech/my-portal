"use client";
import { useState } from "react";

const GAMES = [
  { id: 1, title: "2048", category: "Puzzle", desc: "Slide and merge tiles to reach 2048", url: "https://play2048.co" },
  { id: 2, title: "Hextris", category: "Arcade", desc: "Fast-paced hexagonal puzzle game", url: "https://hextris.io" },
  { id: 3, title: "Little Alchemy 2", category: "Strategy", desc: "Combine elements to discover new items", url: "https://littlealchemy2.com" },
  { id: 4, title: "Slow Roads", category: "Driving", desc: "Endless relaxing procedural driving", url: "https://slowroads.io" },
  { id: 5, title: "Cookie Clicker", category: "Idle", desc: "Bake endless cookies and buy upgrades", url: "https://dashnet.org" },
  { id: 6, title: "Sandspiel", category: "Sandbox", desc: "Interactive falling-sand physics toy", url: "https://sandspiel.club" },
];

export default function Home() {
  const [tab, setTab] = useState("games");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [activeGame, setActiveGame] = useState<(typeof GAMES)[0] | null>(null);
  const [disguised, setDisguised] = useState(false);

  const toggleDisguise = () => {
    if (!disguised) {
      document.title = "Google Docs";
      setDisguised(true);
    } else {
      document.title = "Xenoxide";
      setDisguised(false);
    }
  };

  const filteredGames = GAMES.filter((g) => {
    const matchesSearch = g.title.toLowerCase().includes(search.toLowerCase());
    const matchesCat = category === "All" || g.category === category;
    return matchesSearch && matchesCat;
  });

  return (
    <main className="min-h-screen bg-[#0a0a0f] text-zinc-100 font-sans">
      {/* Top Navbar */}
      <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800/80 bg-[#0a0a0f]/90 px-6 py-4 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/10 border border-cyan-500/40 text-cyan-400 font-bold">
            X
          </div>
          <span className="text-xl font-bold tracking-tight text-white">Xenoxide</span>
        </div>

        <nav className="flex items-center gap-2">
          <button
            onClick={() => { setTab("games"); setActiveGame(null); }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              tab === "games" ? "bg-cyan-500 text-black font-semibold" : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
            }`}
          >
            Games
          </button>
          <button
            onClick={() => setTab("chat")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              tab === "chat" ? "bg-cyan-500 text-black font-semibold" : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
            }`}
          >
            Chat
          </button>
          <button
            onClick={toggleDisguise}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-zinc-900 border border-zinc-700 text-zinc-200 hover:border-cyan-500 transition"
          >
            {disguised ? "Restore Tab" : "Disguise Tab"}
          </button>
        </nav>
      </header>

      <div className="mx-auto max-w-6xl p-6">
        {/* Games Library */}
        {tab === "games" && !activeGame && (
          <div>
            {/* Search & Filter Bar */}
            <div className="mb-6 flex flex-col sm:flex-row gap-3 justify-between">
              <input
                type="text"
                placeholder="Search games..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full sm:w-80 rounded-xl border border-zinc-800 bg-zinc-900/90 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-cyan-500 focus:outline-none"
              />
              <div className="flex gap-2 overflow-x-auto pb-1">
                {["All", "Puzzle", "Arcade", "Strategy", "Driving", "Idle", "Sandbox"].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                      category === cat ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/50" : "bg-zinc-900 text-zinc-400 hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Game Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {filteredGames.map((game) => (
                <button
                  key={game.id}
                  onClick={() => setActiveGame(game)}
                  className="group flex flex-col justify-between rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-5 text-left transition hover:-translate-y-1 hover:border-cyan-500/60 hover:bg-zinc-900"
                >
                  <div>
                    <span className="inline-block rounded-md bg-cyan-500/10 px-2.5 py-0.5 text-xs font-medium text-cyan-400 mb-3">
                      {game.category}
                    </span>
                    <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition">{game.title}</h3>
                    <p className="mt-1 text-sm text-zinc-400">{game.desc}</p>
                  </div>
                  <div className="mt-4 text-xs font-semibold text-cyan-400">Play now →</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Active Game Player */}
        {activeGame && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between bg-zinc-900 px-4 py-3 rounded-xl border border-zinc-800">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveGame(null)}
                  className="rounded-lg bg-zinc-800 px-3 py-1.5 text-sm font-medium hover:bg-zinc-700"
                >
                  ← Back
                </button>
                <span className="font-bold text-white">{activeGame.title}</span>
              </div>
              <button
                onClick={() => document.getElementById("game-frame")?.requestFullscreen()}
                className="rounded-lg bg-cyan-500 px-3 py-1.5 text-sm font-semibold text-black hover:bg-cyan-400"
              >
                Fullscreen
              </button>
            </div>
            <iframe
              id="game-frame"
              src={activeGame.url}
              className="h-[78vh] w-full rounded-2xl border border-zinc-800 bg-black"
              allowFullScreen
            />
          </div>
        )}

        {/* Chat Placeholder */}
        {tab === "chat" && (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-8 text-center">
            <h2 className="text-xl font-bold text-white">Xenoxide Live Chat</h2>
            <p className="mt-2 text-sm text-zinc-400">Ready for Option B (Supabase Accounts & Real-Time Messaging).</p>
          </div>
        )}
      </div>
    </main>
  );
}

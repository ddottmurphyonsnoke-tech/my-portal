"use client";
import { useState, useEffect, useRef } from "react";
import { createClient } from "@supabase/supabase-js";

// PASTE YOUR TWO SUPABASE KEYS BELOW:
const SUPABASE_URL = "https://agent-6b17d6771b233a942c79070f--xenoxide.netlify.app/";
const SUPABASE_ANON_KEY = ""sb_publishable_KHAJOarR2ylDo1d-1QmY2w_N2aRnX6c";
import { useState, useEffect, useRef } from "react";
import { createClient } from "@supabase/supabase-js";

// PASTE YOUR TWO SUPABASE KEYS BELOW:
const SUPABASE_URL = "YOUR_PROJECT_URL_HERE";
const SUPABASE_ANON_KEY = "YOUR_ANON_PUBLIC_KEY_HERE";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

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

  // Auth & Chat State
  const [user, setUser] = useState<any>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [authMsg, setAuthMsg] = useState("");
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    // Load initial chat messages
    supabase
      .from("messages")
      .select("*")
      .order("created_at", { ascending: true })
      .limit(50)
      .then(({ data }) => { if (data) setMessages(data); });

    // Listen for live new messages
    const channel = supabase
      .channel("public:messages")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, (payload) => {
        setMessages((prev) => [...prev, payload.new]);
      })
      .subscribe();

    return () => {
      listener.subscription.unsubscribe();
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMsg("");
    const { error } = isSignUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthMsg(error.message);
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;
    const username = user.email.split("@")[0];
    const text = newMessage;
    setNewMessage("");
    await supabase.from("messages").insert([{ username, content: text }]);
  };

  const toggleDisguise = () => {
    document.title = disguised ? "Xenoxide" : "Google Docs";
    setDisguised(!disguised);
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
          {user && (
            <button
              onClick={() => supabase.auth.signOut()}
              className="px-3 py-2 rounded-lg text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20"
            >
              Sign Out
            </button>
          )}
        </nav>
      </header>

      <div className="mx-auto max-w-6xl p-6">
        {/* Games Library */}
        {tab === "games" && !activeGame && (
          <div>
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

        {/* Live Chat & Login */}
        {tab === "chat" && (
          <div className="mx-auto max-w-2xl">
            {!user ? (
              <form onSubmit={handleAuth} className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-6 space-y-4">
                <h2 className="text-xl font-bold text-white">{isSignUp ? "Create Xenoxide Account" : "Sign In to Chat"}</h2>
                <input
                  type="email"
                  required
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none"
                />
                <input
                  type="password"
                  required
                  placeholder="Password (min 6 characters)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none"
                />
                {authMsg && <p className="text-xs text-red-400">{authMsg}</p>}
                <button type="submit" className="w-full rounded-xl bg-cyan-500 py-2.5 text-sm font-bold text-black hover:bg-cyan-400">
                  {isSignUp ? "Sign Up" : "Sign In"}
                </button>
                <button
                  type="button"
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="w-full text-center text-xs text-zinc-400 hover:text-cyan-400"
                >
                  {isSignUp ? "Already have an account? Sign In" : "Need an account? Create one"}
                </button>
              </form>
            ) : (
              <div className="flex flex-col h-[72vh] rounded-2xl border border-zinc-800 bg-zinc-900/70 overflow-hidden">
                <div className="border-b border-zinc-800 px-4 py-3 flex justify-between items-center">
                  <span className="font-bold text-white">Global Chat</span>
                  <span className="text-xs text-cyan-400">Signed in as {user.email.split("@")[0]}</span>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {messages.map((m) => (
                    <div key={m.id} className="rounded-xl bg-zinc-950/80 border border-zinc-800/80 px-3.5 py-2">
                      <span className="text-xs font-bold text-cyan-400">{m.username}</span>
                      <p className="text-sm text-zinc-200 mt-0.5">{m.content}</p>
                    </div>
                  ))}
                  <div ref={chatBottomRef} />
                </div>
                <form onSubmit={sendMessage} className="border-t border-zinc-800 p-3 flex gap-2">
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    className="flex-1 rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
                  />
                  <button type="submit" className="rounded-xl bg-cyan-500 px-5 py-2 text-sm font-bold text-black hover:bg-cyan-400">
                    Send
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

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

  // Auth & Chat State
  const [user, setUser] = useState<any>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [authMsg, setAuthMsg] = useState("");
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    // Load initial chat messages
    supabase
      .from("messages")
      .select("*")
      .order("created_at", { ascending: true })
      .limit(50)
      .then(({ data }) => { if (data) setMessages(data); });

    // Listen for live new messages
    const channel = supabase
      .channel("public:messages")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, (payload) => {
        setMessages((prev) => [...prev, payload.new]);
      })
      .subscribe();

    return () => {
      listener.subscription.unsubscribe();
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMsg("");
    const { error } = isSignUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthMsg(error.message);
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;
    const username = user.email.split("@")[0];
    const text = newMessage;
    setNewMessage("");
    await supabase.from("messages").insert([{ username, content: text }]);
  };

  const toggleDisguise = () => {
    document.title = disguised ? "Xenoxide" : "Google Docs";
    setDisguised(!disguised);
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
          {user && (
            <button
              onClick={() => supabase.auth.signOut()}
              className="px-3 py-2 rounded-lg text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20"
            >
              Sign Out
            </button>
          )}
        </nav>
      </header>

      <div className="mx-auto max-w-6xl p-6">
        {/* Games Library */}
        {tab === "games" && !activeGame && (
          <div>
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

        {/* Live Chat & Login */}
        {tab === "chat" && (
          <div className="mx-auto max-w-2xl">
            {!user ? (
              <form onSubmit={handleAuth} className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-6 space-y-4">
                <h2 className="text-xl font-bold text-white">{isSignUp ? "Create Xenoxide Account" : "Sign In to Chat"}</h2>
                <input
                  type="email"
                  required
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none"
                />
                <input
                  type="password"
                  required
                  placeholder="Password (min 6 characters)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none"
                />
                {authMsg && <p className="text-xs text-red-400">{authMsg}</p>}
                <button type="submit" className="w-full rounded-xl bg-cyan-500 py-2.5 text-sm font-bold text-black hover:bg-cyan-400">
                  {isSignUp ? "Sign Up" : "Sign In"}
                </button>
                <button
                  type="button"
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="w-full text-center text-xs text-zinc-400 hover:text-cyan-400"
                >
                  {isSignUp ? "Already have an account? Sign In" : "Need an account? Create one"}
                </button>
              </form>
            ) : (
              <div className="flex flex-col h-[72vh] rounded-2xl border border-zinc-800 bg-zinc-900/70 overflow-hidden">
                <div className="border-b border-zinc-800 px-4 py-3 flex justify-between items-center">
                  <span className="font-bold text-white">Global Chat</span>
                  <span className="text-xs text-cyan-400">Signed in as {user.email.split("@")[0]}</span>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {messages.map((m) => (
                    <div key={m.id} className="rounded-xl bg-zinc-950/80 border border-zinc-800/80 px-3.5 py-2">
                      <span className="text-xs font-bold text-cyan-400">{m.username}</span>
                      <p className="text-sm text-zinc-200 mt-0.5">{m.content}</p>
                    </div>
                  ))}
                  <div ref={chatBottomRef} />
                </div>
                <form onSubmit={sendMessage} className="border-t border-zinc-800 p-3 flex gap-2">
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    className="flex-1 rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
                  />
                  <button type="submit" className="rounded-xl bg-cyan-500 px-5 py-2 text-sm font-bold text-black hover:bg-cyan-400">
                    Send
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

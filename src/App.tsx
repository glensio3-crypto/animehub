import { useEffect, useMemo, useState } from "react";
import {
  Bookmark,
  Clapperboard,
  Compass,
  Film,
  Search,
  Settings2,
  Play,
  RefreshCw,
  X,
  ChevronLeft,
  ChevronRight,
  Tv,
} from "lucide-react";
import type { Anime, Episode } from "./types";
import { syncCatalog } from "./services/catalog";
import Sources from "./components/Sources";

type Tab = "home" | "discover" | "watchlist" | "sources";

export default function App() {
  const [catalog, setCatalog] = useState<Anime[]>([]);
  const [tab, setTab] = useState<Tab>("home");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Anime | null>(null);

  // State carousel anime unggulan
  const [featuredIndex, setFeaturedIndex] = useState(0);

  const [synopsisExpanded, setSynopsisExpanded] = useState(false);
  const [playing, setPlaying] = useState<{
    anime: Anime;
    episode: Episode;
  } | null>(null);

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("anime-hub.favorites") || "[]");
    } catch {
      return [];
    }
  });

  const [recentIds, setRecentIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("anime-hub.recent") || "[]");
    } catch {
      return [];
    }
  });

  const [syncing, setSyncing] = useState(true);
  const [syncLabel, setSyncLabel] = useState("Menghubungkan…");

  async function refresh() {
    setSyncing(true);

    try {
      const result = await syncCatalog();
      setCatalog(result.catalog);

      if (result.source === "anilist") {
        setSyncLabel("Katalog AniList tersinkron");
      } else if (result.source === "cache") {
        setSyncLabel("Menggunakan cache lokal");
      } else {
        setSyncLabel("Katalog demo · offline");
      }
    } finally {
      setSyncing(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  // Ganti anime unggulan setiap 7 detik di halaman Beranda.
  useEffect(() => {
    if (tab !== "home" || query || catalog.length < 2) return;

    const timer = window.setInterval(() => {
      setFeaturedIndex((current) => (current + 1) % catalog.length);
    }, 7000);

    return () => window.clearInterval(timer);
  }, [catalog.length, tab, query]);

  const featuredAnime = catalog.length
    ? catalog[featuredIndex % catalog.length]
    : null;

  function changeFeatured(direction: number) {
    if (catalog.length < 2) return;

    setFeaturedIndex(
      (current) => (current + direction + catalog.length) % catalog.length
    );
  }

  function openAnime(anime: Anime) {
    setSynopsisExpanded(false);
    setSelected(anime);

    setRecentIds((old) => {
      const next = [
        anime.id,
        ...old.filter((id) => id !== anime.id),
      ].slice(0, 8);

      localStorage.setItem("anime-hub.recent", JSON.stringify(next));
      return next;
    });
  }

  function cleanSynopsis(value = "") {
    let text = value;

    const entities: Record<string, string> = {
      "&lt;": "<",
      "&gt;": ">",
      "&amp;": "&",
      "&nbsp;": " ",
      "&quot;": '"',
      "&#39;": "'",
    };

    for (let i = 0; i < 4; i++) {
      text = text.replace(
        /&lt;|&gt;|&amp;|&nbsp;|&quot;|&#39;/gi,
        (entity) => entities[entity.toLowerCase()] ?? entity
      );
    }

    return text
      .replace(/\\+(?=<\/?br\b)/gi, "")
      .replace(/\\+(?=>)/g, "")
      .replace(/<\s*br\s*\/?\s*>/gi, "\n\n")
      .replace(/<\/p\s*>/gi, "\n\n")
      .replace(/<p(?:\s[^>]*)?>/gi, "")
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/gi, " ")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n[ \t]+/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  function toggleFavorite(id: string) {
    setFavorites((old) => {
      const next = old.includes(id)
        ? old.filter((x) => x !== id)
        : [...old, id];

      localStorage.setItem("anime-hub.favorites", JSON.stringify(next));
      return next;
    });
  }

  const visible = useMemo(() => {
    const base =
      tab === "watchlist"
        ? catalog.filter((a) => favorites.includes(a.id))
        : catalog;

    const q = query.trim().toLowerCase();

    return base.filter((a) =>
      !q
        ? true
        : `${a.title} ${a.titleNative ?? ""} ${a.genres.join(" ")}`
            .toLowerCase()
            .includes(q)
    );
  }, [catalog, favorites, query, tab]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">
            <Clapperboard size={20} />
          </span>
          <span>
            ANIME<span className="brand-accent">HUB</span>
          </span>
        </div>

        <div className="nav-label">MENU</div>

        <button
          className={`nav-item ${tab === "home" ? "active" : ""}`}
          onClick={() => setTab("home")}
        >
          <Film size={18} /> Beranda
        </button>

        <button
          className={`nav-item ${tab === "discover" ? "active" : ""}`}
          onClick={() => setTab("discover")}
        >
          <Compass size={18} /> Jelajahi
        </button>

        <button
          className={`nav-item ${tab === "watchlist" ? "active" : ""}`}
          onClick={() => setTab("watchlist")}
        >
          <Bookmark size={18} /> Watchlist
          <span className="nav-count">{favorites.length}</span>
        </button>

        <button
          className={`nav-item ${tab === "sources" ? "active" : ""}`}
          onClick={() => setTab("sources")}
        >
          <Tv size={18} /> Sumber
        </button>

        <div className="sidebar-bottom">
          <div className="sync-indicator">
            <span className={`dot ${syncing ? "pulse" : ""}`} />
            <span>{syncLabel}</span>
          </div>

          <button className="nav-item muted">
            <Settings2 size={18} /> Pengaturan
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="mobile-brand">
            ANIME<span className="brand-accent">HUB</span>
          </div>

          <div className="search-box">
            <Search size={18} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari anime atau genre…"
            />

            {query && (
              <button onClick={() => setQuery("")}>
                <X size={16} />
              </button>
            )}
          </div>

          <button
            className="icon-button"
            onClick={() => void refresh()}
            title="Sinkronkan katalog"
          >
            <RefreshCw
              size={18}
              className={syncing ? "spin" : ""}
            />
          </button>
        </header>

        {tab === "home" && !query && featuredAnime && (
          <section
            className="hero"
            style={{
              position: "relative",
              backgroundImage: `linear-gradient(90deg, #0b0b12 0%, rgba(11,11,18,.88) 42%, rgba(11,11,18,.1) 100%), url(${featuredAnime.poster})`,
              transition: "background-image .35s ease",
            }}
          >
            <div className="hero-content">
              <div className="eyebrow">
                <span className="eyebrow-line" /> PILIHAN ANIME HUB
              </div>

              <h1>{featuredAnime.title}</h1>

              <div className="hero-meta">
                <span>
                  {featuredAnime.year || "Tahun tidak diketahui"}
                </span>
                <span className="meta-dot" />
                <span>{featuredAnime.status}</span>
                <span className="meta-dot" />
                <span>{featuredAnime.genres.join(" · ")}</span>
              </div>

              <button
                className="primary-button"
                onClick={() => openAnime(featuredAnime)}
              >
                <Play size={17} fill="currentColor" /> Lihat Detail
              </button>
            </div>

            {catalog.length > 1 && (
              <div
                style={{
                  position: "absolute",
                  right: "24px",
                  bottom: "20px",
                  display: "flex",
                  alignItems: "center",
                  gap: "9px",
                  zIndex: 2,
                }}
              >
                <button
                  type="button"
                  aria-label="Anime sebelumnya"
                  onClick={() => changeFeatured(-1)}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 999,
                    border: "1px solid rgba(255,255,255,.25)",
                    background: "rgba(10,10,18,.72)",
                    color: "white",
                    display: "grid",
                    placeItems: "center",
                    cursor: "pointer",
                  }}
                >
                  <ChevronLeft size={18} />
                </button>

                <span
                  style={{
                    color: "white",
                    fontSize: 12,
                    minWidth: 42,
                    textAlign: "center",
                  }}
                >
                  {featuredIndex + 1} / {catalog.length}
                </span>

                <button
                  type="button"
                  aria-label="Anime berikutnya"
                  onClick={() => changeFeatured(1)}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 999,
                    border: "1px solid rgba(255,255,255,.25)",
                    background: "rgba(10,10,18,.72)",
                    color: "white",
                    display: "grid",
                    placeItems: "center",
                    cursor: "pointer",
                  }}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </section>
        )}

        {tab === "home" && !query && recentIds.length > 0 && (
          <section className="recent-section">
            <div className="section-heading">
              <div>
                <div className="eyebrow">LANJUTKAN EKSPLORASI</div>
                <h2>Terakhir Dilihat</h2>
              </div>
              <span className="result-count">
                {Math.min(recentIds.length, 8)} TERBARU
              </span>
            </div>

            <div className="recent-list">
              {recentIds
                .map((id) => catalog.find((anime) => anime.id === id))
                .filter((anime): anime is Anime => Boolean(anime))
                .map((anime) => (
                  <button
                    className="recent-item"
                    key={anime.id}
                    onClick={() => openAnime(anime)}
                  >
                    <img src={anime.poster} alt="" />
                    <span>{anime.title}</span>
                  </button>
                ))}
            </div>
          </section>
        )}

        {tab === "sources" ? (
          <Sources catalog={catalog} onOpen={openAnime} />
        ) : (
          <section className="catalog-section">
            <div className="section-heading">
              <div>
                <div className="eyebrow">
                  {tab === "watchlist"
                    ? "KOLEKSI PRIBADI"
                    : tab === "discover"
                      ? "TEMUKAN TONTONAN"
                      : "MULAI MENONTON"}
                </div>

                <h2>
                  {tab === "watchlist"
                    ? "Watchlist"
                    : tab === "discover"
                      ? "Jelajahi Anime"
                      : "Katalog Anime"}
                </h2>
              </div>

              <span className="result-count">
                {visible.length} JUDUL
              </span>
            </div>

            {visible.length === 0 ? (
              <div className="empty-state">
                <Clapperboard size={34} />
                <h3>Belum ada anime ditemukan</h3>
                <p>
                  Coba kata kunci lain atau tambahkan anime ke watchlist.
                </p>
              </div>
            ) : (
              <div className="anime-grid">
                {visible.map((anime) => (
                  <article
                    className="anime-card"
                    key={anime.id}
                    onClick={() => openAnime(anime)}
                  >
                    <div className="poster-wrap">
                      <img src={anime.poster} alt={anime.title} />

                      <div className="poster-overlay">
                        <span className="play-circle">
                          <Play size={20} fill="currentColor" />
                        </span>
                      </div>

                      <span className="status-pill">{anime.status}</span>

                      <button
                        className={`favorite-button ${
                          favorites.includes(anime.id) ? "saved" : ""
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(anime.id);
                        }}
                        title="Watchlist"
                      >
                        <Bookmark
                          size={16}
                          fill={
                            favorites.includes(anime.id)
                              ? "currentColor"
                              : "none"
                          }
                        />
                      </button>
                    </div>

                    <div className="card-info">
                      <h3>{anime.title}</h3>

                      <div className="card-meta">
                        {anime.year || "Tahun tidak diketahui"}
                        <span>·</span>
                        {anime.episodeCount ?? anime.episodes.length} episode
                      </div>

                      <div className="genre-row">
                        {anime.genres.slice(0, 2).map((g) => (
                          <span key={g}>{g}</span>
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        <footer>
          ANIME HUB <span>•</span> Tahap 4 — metadata, watchlist & riwayat lokal
        </footer>
      </main>

      <nav className="mobile-nav" aria-label="Menu utama">
        <button
          className={tab === "home" ? "active" : ""}
          onClick={() => setTab("home")}
        >
          <Film size={20} />
          Beranda
        </button>

        <button
          className={tab === "discover" ? "active" : ""}
          onClick={() => setTab("discover")}
        >
          <Compass size={20} />
          Jelajahi
        </button>

        <button
          className={tab === "watchlist" ? "active" : ""}
          onClick={() => setTab("watchlist")}
        >
          <Bookmark size={20} />
          Watchlist ({favorites.length})
        </button>

        <button
          className={tab === "sources" ? "active" : ""}
          onClick={() => setTab("sources")}
        >
          <Tv size={20} />
          Sumber
        </button>
      </nav>

      {selected && (
        <div
          className="modal-backdrop detail-backdrop-layer"
          onClick={() => setSelected(null)}
        >
          <div
            className="detail-modal cinematic-detail"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close-button detail-close"
              onClick={() => setSelected(null)}
              aria-label="Tutup detail"
            >
              <X />
            </button>

            <div
              className="detail-hero"
              style={{
                backgroundImage: `linear-gradient(90deg, #0b0b12 0%, rgba(11,11,18,.72) 48%, rgba(11,11,18,.28) 100%), linear-gradient(0deg, #11111b 0%, transparent 62%), url(${selected.poster})`,
              }}
            >
              <div className="detail-hero-copy">
                <div className="eyebrow">
                  <span className="eyebrow-line" />
                  DETAIL ANIME
                  <span className="detail-source">{selected.source}</span>
                </div>

                <h2>{selected.title}</h2>

                {selected.titleNative && (
                  <div className="native-title">
                    {selected.titleNative}
                  </div>
                )}

                <div className="detail-meta">
                  <span>
                    {selected.year || "Tahun tidak diketahui"}
                  </span>
                  <span className="meta-dot" />
                  <span
                    className={`detail-status ${
                      selected.status === "Ongoing" ? "ongoing" : ""
                    }`}
                  >
                    {selected.status}
                  </span>
                  <span className="meta-dot" />
                  <span>
                    {selected.episodeCount == null
                      ? "Jumlah episode belum diketahui"
                      : `${selected.episodeCount} episode`}
                  </span>
                </div>

                <div className="detail-genres">
                  {selected.genres.map((genre) => (
                    <span key={genre}>{genre}</span>
                  ))}
                </div>

                <div className="detail-actions">
                  <button
                    className="primary-button"
                    onClick={() => toggleFavorite(selected.id)}
                  >
                    <Bookmark
                      size={16}
                      fill={
                        favorites.includes(selected.id)
                          ? "currentColor"
                          : "none"
                      }
                    />
                    {favorites.includes(selected.id)
                      ? "Tersimpan di Watchlist"
                      : "Tambah ke Watchlist"}
                  </button>
                </div>
              </div>

              <div className="detail-poster-frame">
                <img
                  src={selected.poster}
                  alt={`Poster ${selected.title}`}
                />
              </div>
            </div>

            <section className="detail-synopsis">
              <div className="detail-section-label">CERITA ANIME</div>

              <h3>Sinopsis</h3>

              <p
                className={`synopsis-text ${
                  synopsisExpanded ? "expanded" : ""
                }`}
              >
                {cleanSynopsis(selected.synopsis)}
              </p>

              {cleanSynopsis(selected.synopsis).length > 180 && (
                <button
                  className="text-toggle"
                  onClick={() =>
                    setSynopsisExpanded((value) => !value)
                  }
                >
                  {synopsisExpanded
                    ? "Sembunyikan"
                    : "Baca selengkapnya"}
                </button>
              )}
            </section>

            <div className="detail-content-grid">
              <aside
                className="detail-facts"
                style={{ gridColumn: "1 / -1" }}
              >
                <div className="detail-section-label">INFORMASI</div>

                <div className="fact-row">
                  <span>Format</span>
                  <strong>Anime</strong>
                </div>

                <div className="fact-row">
                  <span>Tahun rilis</span>
                  <strong>{selected.year || "—"}</strong>
                </div>

                <div className="fact-row">
                  <span>Status</span>
                  <strong>{selected.status}</strong>
                </div>

                <div className="fact-row">
                  <span>Genre</span>
                  <strong>{selected.genres.join(", ") || "—"}</strong>
                </div>

                <div className="fact-row">
                  <span>Total episode</span>
                  <strong>
                    {selected.episodeCount ?? "Belum diketahui"}
                  </strong>
                </div>

                <div className="fact-row">
                  <span>Sumber data</span>
                  <strong>{selected.source}</strong>
                </div>
              </aside>
            </div>

            <section className="detail-episodes">
              <div className="episode-heading-row">
                <div>
                  <div className="detail-section-label">
                    MULAI MENONTON
                  </div>
                  <h3>Daftar Episode</h3>
                </div>

                <span>{selected.episodes.length} tersedia</span>
              </div>

              {selected.episodes.length > 0 ? (
                selected.episodes.map((ep) => (
                  <button
                    className="episode-row"
                    key={ep.id}
                    onClick={() =>
                      setPlaying({ anime: selected, episode: ep })
                    }
                  >
                    <span className="episode-number">
                      {String(ep.number).padStart(2, "0")}
                    </span>

                    <span>
                      <strong>Episode {ep.number}</strong>
                      <small>{ep.title}</small>
                    </span>

                    <Play size={17} />
                  </button>
                ))
              ) : (
                <div className="episode-empty-panel">
                  <div className="episode-empty-icon">
                    <Clapperboard size={22} />
                  </div>

                  <div>
                    <strong>Daftar episode belum tersedia</strong>
                    <p>
                      AniList menyediakan metadata dan jumlah episode,
                      bukan daftar episode lengkap atau tautan video.
                      Daftar episode dapat ditambahkan nanti melalui
                      sumber yang memiliki izin pemutaran.
                    </p>
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {playing && (
        <div
          className="modal-backdrop player-backdrop"
          onClick={() => setPlaying(null)}
        >
          <div
            className="player-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="player-head">
              <div>
                <strong>{playing.anime.title}</strong>
                <span>
                  Episode {playing.episode.number} ·{" "}
                  {playing.episode.title}
                </span>
              </div>

              <button
                className="close-button inline-close"
                onClick={() => setPlaying(null)}
              >
                <X />
              </button>
            </div>

            {playing.episode.streamUrl ? (
              <video
                controls
                autoPlay
                src={playing.episode.streamUrl}
              />
            ) : (
              <div className="player-placeholder">
                <Play size={42} />
                <h3>Player siap diintegrasikan</h3>
                <p>Episode ini belum memiliki URL video.</p>
                <small>
                  Gunakan stream yang kamu miliki atau yang secara resmi
                  mengizinkan pemutaran.
                </small>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
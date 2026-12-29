import { useState } from "react";
import { Search } from "lucide-react";
import type { Anime } from "../types";

type Provider = { id: string; name: string; connected: boolean; note: string };

const NOT_CONNECTED = "Belum ada izin atau integrasi resmi";

const PROVIDERS: Provider[] = [
  { id: "anilist", name: "AniList", connected: true, note: "Metadata katalog (bukan video)" },
  { id: "anoboy", name: "Anoboy", connected: false, note: NOT_CONNECTED },
  { id: "samehadaku", name: "Samehadaku", connected: false, note: NOT_CONNECTED },
  { id: "oploverz", name: "Oploverz", connected: false, note: NOT_CONNECTED },
  { id: "kusonime", name: "Kusonime", connected: false, note: NOT_CONNECTED },
  { id: "otakudesu", name: "Otakudesu", connected: false, note: NOT_CONNECTED },
];

export default function Sources({ catalog, onOpen }: { catalog: Anime[]; onOpen: (anime: Anime) => void }) {
  const [title, setTitle] = useState("");
  const q = title.trim().toLowerCase();
  const results = q
    ? catalog.filter((a) => `${a.title} ${a.titleNative ?? ""}`.toLowerCase().includes(q))
    : [];

  return (
    <section className="catalog-section">
      <div className="section-heading">
        <div><div className="eyebrow">MULTI-SOURCE</div><h2>Sumber</h2></div>
        <span className="result-count">{PROVIDERS.filter((p) => p.connected).length} / {PROVIDERS.length} TERSAMBUNG</span>
      </div>
      <label className="source-search">
        <Search size={18} />
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Cari judul di sumber tersambung…" />
      </label>
      {q && (
        <div className="source-list">
          {results.map((a) => (
            <button type="button" className="source-card" key={a.id} onClick={() => onOpen(a)}>
              <span><strong>{a.title}</strong><small>{a.source} · {a.episodeCount == null ? "jumlah episode belum diketahui" : `${a.episodeCount} episode`}</small></span>
              <span className="source-action">Detail</span>
            </button>
          ))}
          {results.length === 0 && <p className="source-note">Judul tidak ada di katalog yang sedang dimuat.</p>}
        </div>
      )}
      <p className="source-note">Status adapter tiap sumber:</p>
      <div className="source-list">
        {PROVIDERS.map((p) => (
          <div className="source-card" key={p.id}>
            <span><strong>{p.name}</strong><small>{p.note}</small></span>
            <span className="source-action">{p.connected ? "Tersambung" : "Tidak tersambung"}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

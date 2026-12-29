import type { Anime } from "../types";

// Demo metadata only. Replace with API-backed metadata during Stage 2.
export const demoCatalog: Anime[] = [
  {
    id: "demo-blue-orbit",
    title: "Blue Orbit",
    titleNative: "ブルーオービット",
    synopsis: "Contoh entri katalog untuk menguji tampilan Anime Hub. Ini bukan judul atau episode streaming sungguhan.",
    poster: "https://images.unsplash.com/photo-1578632767115-351ad4e6b575?w=700&q=85",
    year: 2026,
    status: "Ongoing",
    genres: ["Adventure", "Sci-Fi"],
    source: "Demo Catalog",
    episodes: [
      { id: "blue-1", number: 1, title: "Awal Perjalanan" },
      { id: "blue-2", number: 2, title: "Sinyal dari Langit" }
    ]
  },
  {
    id: "demo-moon-garden",
    title: "Moon Garden",
    titleNative: "月の庭",
    synopsis: "Contoh data anime kedua untuk menguji pencarian, detail, bookmark, dan daftar episode.",
    poster: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=700&q=85",
    year: 2025,
    status: "Completed",
    genres: ["Fantasy", "Drama"],
    source: "Demo Catalog",
    episodes: [
      { id: "moon-1", number: 1, title: "Taman yang Hilang" },
      { id: "moon-2", number: 2, title: "Bulan Kedua" },
      { id: "moon-3", number: 3, title: "Musim Terakhir" }
    ]
  },
  {
    id: "demo-neon-days",
    title: "Neon Days",
    titleNative: "ネオンデイズ",
    synopsis: "Data contoh untuk memastikan layout kartu tetap bekerja dengan judul yang berbeda.",
    poster: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=700&q=85",
    year: 2024,
    status: "Completed",
    genres: ["Slice of Life", "Mystery"],
    source: "Demo Catalog",
    episodes: [{ id: "neon-1", number: 1, title: "Kota Setelah Hujan" }]
  }
];
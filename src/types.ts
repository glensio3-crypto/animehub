export type Anime = {
  id: string;
  title: string;
  titleNative?: string;
  synopsis: string;
  poster: string;
  year: number;
  status: "Ongoing" | "Completed";
  genres: string[];
  source: string;
  /** Total episode count reported by the metadata provider, if known. */
  episodeCount?: number;
  /** Actual episode entries are added only by an authorized episode provider. */
  episodes: Episode[];
};

export type Episode = {
  id: string;
  number: number;
  title: string;
  // A URL may be set only for a stream you own or are authorized to use.
  streamUrl?: string;
};

export type CatalogProvider = {
  id: string;
  name: string;
  getCatalog(): Promise<Anime[]>;
};

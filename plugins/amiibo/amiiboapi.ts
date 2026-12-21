import {
  SearchProvider,
  SearchOptions,
  SearchResult,
  ConfirmData
} from '../../core/types';

import { fetchJson } from '../../core/helpers';

import {
  AMIIBO_API_BASE,
  AMIIBO_CACHE_TTL_MS,
  AMIIBO_SEARCH_LIMIT
} from './constants';

interface Amiibo {
  head: string;
  tail: string;
  name: string;
  character: string;
  amiiboSeries: string;
  gameSeries: string;
  type: string;
  image: string;
  imgwebp?: string;
  release: {
    au: string | null;
    eu: string | null;
    jp: string | null;
    na: string | null;
  };
}

let catalogCache: Amiibo[] | null = null;
let catalogCacheTime = 0;
let catalogCachePromise: Promise<Amiibo[]> | null = null;

function amiiboId(amiibo: Amiibo): string {
  return `${amiibo.head}${amiibo.tail}`.toLowerCase();
}

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function releaseYear(amiibo: Amiibo): string {
  const dates = [
    amiibo.release?.eu,
    amiibo.release?.jp,
    amiibo.release?.na,
    amiibo.release?.au
  ].filter((date): date is string => !!date);

  return dates.sort()[0]?.slice(0, 4) || '';
}

function coverImage(amiibo: Amiibo): string {
  return amiibo.imgwebp || amiibo.image || '';
}

async function loadCatalog(): Promise<Amiibo[]> {
  if (
    catalogCache &&
    Date.now() - catalogCacheTime < AMIIBO_CACHE_TTL_MS
  ) {
    return catalogCache;
  }

  if (catalogCachePromise) {
    return catalogCachePromise;
  }

  catalogCachePromise = (async () => {
    try {
      const data = await fetchJson(
        `${AMIIBO_API_BASE}/amiibo/`
      );

      if (!Array.isArray(data?.amiibo) || !data.amiibo.length) {
        throw new Error('Invalid AmiiboAPI catalog');
      }

      catalogCache = data.amiibo;
      catalogCacheTime = Date.now();

      return catalogCache!;
    } catch (err) {
      // Keep the last successful catalog if the API is unavailable.
      if (catalogCache) {
        console.warn(
          '[AmiiboAPI] Refresh failed, using cached catalog'
        );

        return catalogCache;
      }

      throw err;
    }
  })();

  try {
    return await catalogCachePromise;
  } finally {
    catalogCachePromise = null;
  }
}

function searchScore(amiibo: Amiibo, query: string): number {
  const name = normalize(amiibo.name || '');
  const character = normalize(amiibo.character || '');
  const series = normalize(amiibo.amiiboSeries || '');
  const gameSeries = normalize(amiibo.gameSeries || '');

  if (amiiboId(amiibo) === query) return 120;
  if (name === query) return 100;
  if (character === query) return 90;
  if (name.startsWith(query)) return 80;
  if (character.startsWith(query)) return 70;
  if (name.includes(query)) return 60;
  if (character.includes(query)) return 50;
  if (series.includes(query)) return 40;
  if (gameSeries.includes(query)) return 30;

  return 0;
}

async function findAmiibo(query: string): Promise<Amiibo[]> {
  const normalized = normalize(query);

  if (!normalized) return [];

  const catalog = await loadCatalog();

  return catalog
    .map(amiibo => ({
      amiibo,
      score: searchScore(amiibo, normalized)
    }))
    .filter(result => result.score > 0)
    .sort((a, b) =>
      b.score - a.score ||
      a.amiibo.name.localeCompare(b.amiibo.name) ||
      amiiboId(a.amiibo).localeCompare(amiiboId(b.amiibo))
    )
    .slice(0, AMIIBO_SEARCH_LIMIT)
    .map(result => result.amiibo);
}

export class AmiiboProvider implements SearchProvider {
  name = 'AmiiboAPI';

  async search(
    query: string,
    _options: SearchOptions
  ): Promise<SearchResult[]> {
    const results = await findAmiibo(query);

    return results.map(amiibo => ({
      id: amiiboId(amiibo),
      title: amiibo.name,
      creator: amiibo.character,
      character: amiibo.character,
      amiibo_series: amiibo.amiiboSeries,
      game_series: amiibo.gameSeries,
      amiibo_id: amiiboId(amiibo),
      format: amiibo.type.toLowerCase(),
      year: releaseYear(amiibo),
      cover_image: coverImage(amiibo)
    } as SearchResult));
  }

  async getDetails(
    id: string,
    _options: any
  ): Promise<ConfirmData> {
    const catalog = await loadCatalog();

    const amiibo = catalog.find(
      item => amiiboId(item) === id.toLowerCase()
    );

    if (!amiibo) {
      throw new Error(`Amiibo not found: ${id}`);
    }

    return {
      title: amiibo.name,
      creator: amiibo.character,
      character: amiibo.character,
      amiibo_series: amiibo.amiiboSeries,
      game_series: amiibo.gameSeries,
      amiibo_id: amiiboId(amiibo),
      format: amiibo.type.toLowerCase(),
      year: releaseYear(amiibo),
      release_eu: amiibo.release?.eu || '',
      release_jp: amiibo.release?.jp || '',
      release_na: amiibo.release?.na || '',
      release_au: amiibo.release?.au || '',
      cover_image: coverImage(amiibo),
      description: ''
    };
  }

  async searchImages(query: string): Promise<string[]> {
    const results = await findAmiibo(query);

    return [...new Set(
      results
        .map(coverImage)
        .filter(Boolean)
    )];
  }
}

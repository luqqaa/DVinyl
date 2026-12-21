import { PluginDefinition } from '../../core/types';
import { sourceFromProvider } from '../../core/sources';
import { db } from '../../core/db';
import { and, ci, eq, idOf, ne, blank } from '../../core/db/query';

import { AmiiboProvider } from './amiiboapi';
import { AMIIBO_FORMATS, AMIIBO_CONDITIONS } from './constants';

const provider = new AmiiboProvider();

const amiiboSource = sourceFromProvider(provider, {
  id: 'amiiboapi',
  searchImages: (query: string) => provider.searchImages(query)
});

const conditions = [
  { value: 'unknown', label: 'common.unknown' },
  ...AMIIBO_CONDITIONS
];

export const amiiboPlugin: PluginDefinition = {
  id: 'amiibo',
  kind: 'Amiibo',
  label: 'media.amiibo',
  i18nKey: 'amiibo',
  icon: 'amiibo',
  stylesheets: ['/styles/amiibo.css'],
  routePrefix: '/amiibo',
  collectionType: 'amiibo',
  order: 75,

  externalIdField: 'amiibo_id',

  creatorField: 'character',
  creatorSearchFields: ['character'],
  extraSearchFields: [
    'amiibo_id',
    'amiibo_series',
    'game_series'
  ],

  summaryField: {
    label: 'confirm_amiibo.field_series',
    field: 'amiibo_series'
  },

  sources: [amiiboSource],

  noBarcodeScan: true,
  aspectRatioClass: 'aspect-square',

  duplicateCheckFields: ['format', 'condition'],

  defaultCardFields: ['character', 'amiibo_series'],
  defaultFilters: ['amiibo_series', 'game_series', 'condition'],

  sortOptions: [
    {
      key: 'amiibo_series',
      label: 'confirm_amiibo.field_series',
      fields: ['amiibo_series']
    },
    {
      key: 'game_series',
      label: 'confirm_amiibo.field_game_series',
      fields: ['game_series']
    }
  ],

  storedFields: {
    amiibo_id: { type: 'text', default: '' },
    character: { type: 'text', default: '' },
    amiibo_series: { type: 'text', default: '' },
    game_series: { type: 'text', default: '' },

    format: {
      type: 'text',
      values: AMIIBO_FORMATS.map(f => f.value),
      default: 'figure'
    },

    condition: {
      type: 'text',
      values: conditions.map(c => c.value),
      default: 'unknown'
    },

    release_eu: { type: 'date' },
    release_jp: { type: 'date' },
    release_na: { type: 'date' },
    release_au: { type: 'date' },

    description: { type: 'text', default: '' },

    user_rating: {
      type: 'number',
      min: 0,
      max: 5,
      default: 0
    }
  },

  formats: AMIIBO_FORMATS,

  formFields: [
    {
      name: 'title',
      label: 'confirm_amiibo.field_title',
      type: 'text',
      required: true,
      showIn: ['edit', 'confirm', 'detail', 'manual'],
      group: 'main'
    },
    {
      name: 'character',
      label: 'confirm_amiibo.field_character',
      type: 'text',
      showIn: ['edit', 'confirm', 'detail', 'manual'],
      group: 'main'
    },
    {
      name: 'amiibo_series',
      label: 'confirm_amiibo.field_series',
      type: 'text',
      showIn: ['edit', 'confirm', 'detail', 'manual'],
      group: 'main'
    },
    {
      name: 'game_series',
      label: 'confirm_amiibo.field_game_series',
      type: 'text',
      showIn: ['edit', 'confirm', 'detail', 'manual'],
      group: 'metadata'
    },
    {
      name: 'format',
      label: 'confirm_amiibo.field_type',
      type: 'select',
      options: AMIIBO_FORMATS.map(({ value, label }) => ({
        value,
        label
      })),
      showIn: ['edit', 'confirm', 'manual'],
      group: 'main'
    },
    {
      name: 'condition',
      label: 'confirm_amiibo.field_condition',
      type: 'select',
      options: conditions,
      showIn: ['edit', 'confirm', 'detail', 'manual'],
      group: 'main'
    },
    {
      name: 'amiibo_id',
      label: 'confirm_amiibo.field_id',
      type: 'text',
      showIn: ['edit', 'confirm', 'detail', 'manual'],
      group: 'metadata'
    },
    {
      name: 'year',
      label: 'confirm_amiibo.field_year',
      type: 'text',
      showIn: ['edit', 'confirm', 'detail', 'manual'],
      group: 'metadata'
    },
    {
      name: 'release_eu',
      label: 'confirm_amiibo.release_eu',
      type: 'date',
      showIn: ['edit', 'confirm', 'detail', 'manual'],
      group: 'metadata'
    },
    {
      name: 'release_jp',
      label: 'confirm_amiibo.release_jp',
      type: 'date',
      showIn: ['edit', 'confirm', 'detail', 'manual'],
      group: 'metadata'
    },
    {
      name: 'release_na',
      label: 'confirm_amiibo.release_na',
      type: 'date',
      showIn: ['edit', 'confirm', 'detail', 'manual'],
      group: 'metadata'
    },
    {
      name: 'release_au',
      label: 'confirm_amiibo.release_au',
      type: 'date',
      showIn: ['edit', 'confirm', 'detail', 'manual'],
      group: 'metadata'
    },
    {
      name: 'barcode',
      label: 'confirm_amiibo.field_barcode',
      type: 'text',
      placeholder: 'EAN...',
      showIn: ['edit', 'confirm', 'detail', 'manual'],
      group: 'metadata'
    },
    {
      name: 'quantity',
      label: 'confirm_amiibo.field_quantity',
      type: 'number',
      showIn: ['edit', 'confirm', 'manual'],
      group: 'main'
    },
    {
      name: 'user_rating',
      label: 'confirm_amiibo.field_rating',
      type: 'number',
      showIn: ['edit', 'confirm', 'manual'],
      group: 'metadata'
    },
    {
      name: 'location',
      label: 'common.location',
      type: 'text',
      showIn: ['edit', 'confirm', 'manual'],
      group: 'metadata'
    },
    {
      name: 'comments',
      label: 'confirm_amiibo.field_comments',
      type: 'textarea',
      showIn: ['edit', 'confirm', 'manual'],
      group: 'metadata'
    }
  ],

  fastAddOptions: [
    {
      value: 'amiibo',
      label: 'media.amiibo',
      icon: 'fa-amiibo',
      color: 'peer-checked:bg-red-600',
      url: '/add-amiibo'
    }
  ],

  navbarShortcuts: [
    {
      id: 'amiibo',
      label: 'media.amiibo',
      url: '/collection?type=amiibo'
    },
    ...AMIIBO_FORMATS.map(f => ({
      id: `amiibo_${f.value}`,
      label: f.label,
      url: `/collection?type=amiibo&format=${f.value}`
    }))
  ],

  statsWidgets: [
    {
      id: 'amiibo_total',
      label: 'stats.amiibo_total_label',
      icon: 'fa-amiibo',
      color: 'bg-neutral-100 dark:bg-neutral-900/30',
      kind: 'count',
      link: {}
    },
    ...AMIIBO_FORMATS.map(f => ({
      id: `amiibo_${f.value}`,
      label: f.label,
      icon: 'fa-chess-pawn',
      color: f.color,
      kind: 'count' as const,
      link: { format: f.value }
    })),
    {
      id: 'amiibo_sealed',
      label: 'stats.amiibo_sealed_label',
      icon: 'fa-box',
      color: 'bg-emerald-100 dark:bg-emerald-900/30',
      text: 'text-emerald-600',
      kind: 'count',
      link: { where: { condition: 'sealed' } }
    },
    {
      id: 'amiibo_top_series',
      label: 'stats.amiibo_top_series_label',
      icon: 'fa-layer-group',
      color: 'bg-indigo-100 dark:bg-indigo-900/30',
      kind: 'top',
      link: { field: 'amiibo_series' }
    }
  ],

  getStats(items: any[]): Record<string, any> {
    const quantity = (item: any) => Number(item.quantity || 1);

    const stats: Record<string, any> = {
      amiibo_total: items.reduce(
        (sum, item) => sum + quantity(item), 0
      ),
      amiibo_sealed: items
        .filter(item => item.condition === 'sealed')
        .reduce((sum, item) => sum + quantity(item), 0)
    };

    for (const format of AMIIBO_FORMATS) {
      stats[`amiibo_${format.value}`] = items
        .filter(item => item.format === format.value)
        .reduce((sum, item) => sum + quantity(item), 0);
    }

    const series = new Map<string, number>();

    for (const item of items) {
      if (!item.amiibo_series) continue;

      series.set(
        item.amiibo_series,
        (series.get(item.amiibo_series) || 0) + quantity(item)
      );
    }

    const top = [...series.entries()]
      .sort((a, b) => b[1] - a[1])[0];

    stats.amiibo_top_series = {
      name: top?.[0] || 'N/A',
      count: top?.[1] || 0
    };

    return stats;
  },

  formatForView(item: any): any {
    if (!item) return null;

    const obj = item.toObject ? item.toObject() : item;

    return {
      ...obj,
      character: obj.character || '',
      amiibo_series: obj.amiibo_series || '',
      game_series: obj.game_series || '',
      format: obj.format || 'figure',
      condition: obj.condition || 'unknown',
      quantity: obj.quantity || 1,
      user_rating: obj.user_rating || 0
    };
  },

  async findDuplicate(
    collectionId: any,
    data: Record<string, any>
  ): Promise<any | null> {
    const amiiboId = String(data.amiibo_id || '')
      .trim()
      .toLowerCase();

    const owned = and(
      eq('collection', idOf(collectionId)),
      eq('in_wishlist', false),
      eq('kind', 'Amiibo'),
      eq('format', data.format || 'figure'),
      eq('condition', data.condition || 'unknown')
    );

    if (amiiboId) {
      return db.items.findOne(
        and(owned, eq('amiibo_id', amiiboId)),
        { defaults: true }
      );
    }

    const title = String(data.title || '').trim();
    const series = String(data.amiibo_series || '').trim();

    if (!title || !series) return null;

    return db.items.findOne(
      and(
        owned,
        blank('amiibo_id'),
        ci('title', title),
        ci('amiibo_series', series)
      ),
      { defaults: true }
    );
  },

  async getVariants(item: any): Promise<any[]> {
    if (!item?.amiibo_id) return [];

    return db.items.find(and(
      eq('collection', idOf(item.collection)),
      eq('in_wishlist', false),
      eq('kind', 'Amiibo'),
      ne('_id', idOf(item._id)),
      eq('amiibo_id', item.amiibo_id)
    ));
  },

  getManualDefaults(): Record<string, any> {
    return {
      title: '',
      character: '',
      amiibo_series: '',
      game_series: '',
      amiibo_id: '',
      format: 'figure',
      condition: 'unknown',
      barcode: '',
      quantity: 1,
      user_rating: 0,
      comments: '',
      location: ''
    };
  },

  normalizeForSave(data: Record<string, any>): void {
    if (typeof data.amiibo_id === 'string') {
      data.amiibo_id = data.amiibo_id.trim().toLowerCase();
    }
  },

  mergeRefresh(item: any, details: any): Record<string, any> {
    return {
      character: details.character || item.character,
      amiibo_series: details.amiibo_series || item.amiibo_series,
      game_series: details.game_series || item.game_series,
      year: details.year || item.year,
      release_eu: details.release_eu || item.release_eu,
      release_jp: details.release_jp || item.release_jp,
      release_na: details.release_na || item.release_na,
      release_au: details.release_au || item.release_au,
      cover_image: details.cover_image || item.cover_image
    };
  }
};

export default amiiboPlugin;

export const AMIIBO_API_BASE =
  'https://www.amiiboapi.org/api';

export const AMIIBO_CACHE_TTL_MS =
  24 * 60 * 60 * 1000;

export const AMIIBO_SEARCH_LIMIT = 50;

export const AMIIBO_FORMATS = [
  {
    value: 'figure',
    label: 'confirm_amiibo.type_figure',
    color: 'bg-red-600/90'
  },
  {
    value: 'card',
    label: 'confirm_amiibo.type_card',
    color: 'bg-blue-600/90'
  },
  {
    value: 'yarn',
    label: 'confirm_amiibo.type_yarn',
    color: 'bg-green-600/90'
  },
  {
    value: 'band',
    label: 'confirm_amiibo.type_band',
    color: 'bg-orange-600/90'
  },
  {
    value: 'block',
    label: 'confirm_amiibo.type_block',
    color: 'bg-purple-600/90'
  }
];

export const AMIIBO_CONDITIONS = [
  {
    value: 'sealed',
    label: 'confirm_amiibo.cond_sealed'
  },
  {
    value: 'opened',
    label: 'confirm_amiibo.cond_opened'
  },
  {
    value: 'loose',
    label: 'confirm_amiibo.cond_loose'
  },
  {
    value: 'damaged',
    label: 'confirm_amiibo.cond_damaged'
  }
];

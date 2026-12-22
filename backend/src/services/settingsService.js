const db = require('../db/knex');

// Keys the public site is allowed to read. Anything not listed here stays
// admin-only, so a future sensitive setting cannot leak by accident.
const PUBLIC_KEYS = new Set([
  'site_name',
  'site_tagline',
  'footer_text',
  'contact_email',
  'contact_phone',
  'contact_address',
]);

const SETTING_DEFS = {
  site_name: { label: 'Site name', max: 120 },
  site_tagline: { label: 'Tagline', max: 300 },
  footer_text: { label: 'Footer text', max: 500 },
  contact_email: { label: 'Contact email', max: 255 },
  contact_phone: { label: 'Contact phone', max: 60 },
  contact_address: { label: 'Contact address', max: 300 },
};

function normalizeSettingValue(key, value) {
  const def = SETTING_DEFS[key];
  if (!def) {
    return { error: `Unknown setting "${key}"` };
  }
  if (value === null || value === undefined || String(value).trim() === '') {
    return { value: null };
  }
  const text = String(value).trim();
  if (text.length > def.max) {
    return { error: `${def.label} must be at most ${def.max} characters` };
  }
  return { value: text };
}

async function getAllSettings() {
  const rows = await db('settings').select('key', 'value', 'updated_at');
  const map = {};
  for (const row of rows) {
    map[row.key] = row.value;
  }
  return map;
}

async function getPublicSettings() {
  const all = await getAllSettings();
  const out = {};
  for (const key of PUBLIC_KEYS) {
    if (all[key] !== undefined && all[key] !== null) {
      out[key] = all[key];
    }
  }
  return out;
}

async function updateSettings(input = {}) {
  const entries = Object.entries(input || {});
  const updates = [];

  for (const [key, raw] of entries) {
    const { value, error } = normalizeSettingValue(key, raw);
    if (error) {
      const err = new Error(error);
      err.status = 400;
      err.code = 'INVALID_SETTING';
      throw err;
    }
    updates.push({ key, value });
  }

  for (const { key, value } of updates) {
    if (value === null) {
      await db('settings').where({ key }).delete();
    } else {
      await db('settings')
        .insert({ key, value })
        .onConflict('key')
        .merge({ value });
    }
  }

  return getAllSettings();
}

module.exports = {
  SETTING_DEFS,
  PUBLIC_KEYS,
  getAllSettings,
  getPublicSettings,
  updateSettings,
};

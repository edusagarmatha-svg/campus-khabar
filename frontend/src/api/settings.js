import { apiJson } from './client';

export async function getPublicSettings() {
  const data = await apiJson('/settings/public');
  return data.data || {};
}

export async function getSettings() {
  const data = await apiJson('/settings');
  return data.data || {};
}

export async function updateSettings(payload) {
  const data = await apiJson('/settings', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return data.data || {};
}

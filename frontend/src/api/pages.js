import { apiJson } from './client';

export async function listPublicPages(params = {}) {
  const data = await apiJson(`/pages?${new URLSearchParams(params).toString()}`);
  return data.data || [];
}

export async function getPublicPage(slug) {
  const data = await apiJson(`/pages/${encodeURIComponent(slug)}`);
  return data.data;
}

export async function listManagedPages() {
  const data = await apiJson('/pages/manage/list');
  return data.data || [];
}

export async function getManagedPage(id) {
  const data = await apiJson(`/pages/manage/${id}`);
  return data.data;
}

export async function createPage(payload) {
  const data = await apiJson('/pages', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.data;
}

export async function updatePage(id, payload) {
  const data = await apiJson(`/pages/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return data.data;
}

export async function deletePage(id) {
  await apiJson(`/pages/${id}`, { method: 'DELETE' });
}

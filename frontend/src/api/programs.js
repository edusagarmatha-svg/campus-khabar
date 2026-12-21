import { apiJson } from './client';

export async function listPublicPrograms() {
  const data = await apiJson('/programs');
  const programs = data.data || [];
  const fallbackSyllabi = programs.reduce(
    (sum, p) => sum + (Number(p.syllabus_count) || 0),
    0,
  );
  return {
    programs,
    total: Number.isFinite(data.total) ? data.total : programs.length,
    syllabusTotal: Number.isFinite(data.syllabus_total)
      ? data.syllabus_total
      : fallbackSyllabi,
    preview: Boolean(data.preview?.limited),
    locked: Boolean(data.preview?.locked),
    previewLimit: data.preview?.limit || programs.length,
  };
}

export async function getPublicProgram(slug) {
  const data = await apiJson(`/programs/${slug}`);
  return data.data;
}

export async function listPrograms({ all = false } = {}) {
  const qs = all ? '?all=true' : '';
  const data = await apiJson(`/programs/manage/list${qs}`);
  return data.data || [];
}

export async function getProgram(id) {
  const data = await apiJson(`/programs/manage/${id}`);
  return data.data;
}

export async function createProgram(payload) {
  const data = await apiJson('/programs', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.data;
}

export async function updateProgram(id, payload) {
  const data = await apiJson(`/programs/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return data.data;
}

export async function deleteProgram(id) {
  await apiJson(`/programs/${id}`, { method: 'DELETE' });
}

export async function listSyllabi(programId) {
  const data = await apiJson(`/programs/manage/${programId}/syllabi`);
  return data.data || [];
}

export async function createSyllabus(programId, payload) {
  const data = await apiJson(`/programs/manage/${programId}/syllabi`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.data;
}

export async function updateSyllabus(id, payload) {
  const data = await apiJson(`/programs/syllabi/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return data.data;
}

export async function deleteSyllabus(id) {
  await apiJson(`/programs/syllabi/${id}`, { method: 'DELETE' });
}

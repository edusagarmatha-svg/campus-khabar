const db = require('../db/knex');
const { httpError } = require('../utils/errors');
const { slugify, isValidSlug } = require('../utils/slug');

const PROGRAM_NAME_MAX = 255;
const PROGRAM_SLUG_MAX = 160;
const PROGRAM_CODE_MAX = 32;
const PROGRAM_LEVEL_MAX = 32;
const PROGRAM_TYPE_MAX = 64;
const PROGRAM_FACULTY_MAX = 120;
const SEMESTER_LABEL_MAX = 64;
const SYLLABUS_TITLE_MAX = 255;

const DURATION_TYPES = ['semester', 'annual'];
const PROGRAM_STATUSES = ['active', 'phased_out'];

function normalizeDate(value) {
  if (value === undefined) return undefined;
  if (value === null || String(value).trim() === '') return null;
  const s = String(value).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(Date.parse(`${s}T00:00:00Z`))) {
    throw httpError(400, 'INVALID_DATE', 'Dates must be in YYYY-MM-DD format');
  }
  return s;
}

function normalizeProgramInput(input = {}) {
  const out = {};

  if (input.name !== undefined) {
    const name = String(input.name).trim();
    if (name.length < 1 || name.length > PROGRAM_NAME_MAX) {
      throw httpError(400, 'INVALID_PROGRAM_NAME', `Program name must be 1-${PROGRAM_NAME_MAX} characters`);
    }
    out.name = name;
  }

  if (input.slug !== undefined && input.slug !== null && String(input.slug).trim() !== '') {
    const slug = slugify(input.slug);
    if (!isValidSlug(slug)) {
      throw httpError(400, 'INVALID_PROGRAM_SLUG', 'Program slug is invalid');
    }
    out.slug = slug.slice(0, PROGRAM_SLUG_MAX);
  }

  if (input.code !== undefined) {
    if (input.code === null || String(input.code).trim() === '') {
      out.code = null;
    } else {
      const code = String(input.code).trim();
      if (code.length > PROGRAM_CODE_MAX) {
        throw httpError(400, 'INVALID_PROGRAM_CODE', `Program code must be at most ${PROGRAM_CODE_MAX} characters`);
      }
      out.code = code;
    }
  }

  if (input.level !== undefined) {
    if (input.level === null || String(input.level).trim() === '') {
      out.level = null;
    } else {
      const level = String(input.level).trim();
      if (level.length > PROGRAM_LEVEL_MAX) {
        throw httpError(400, 'INVALID_PROGRAM_LEVEL', `Program level must be at most ${PROGRAM_LEVEL_MAX} characters`);
      }
      out.level = level;
    }
  }

  if (input.faculty !== undefined) {
    if (input.faculty === null || String(input.faculty).trim() === '') {
      out.faculty = null;
    } else {
      const faculty = String(input.faculty).trim();
      if (faculty.length > PROGRAM_FACULTY_MAX) {
        throw httpError(400, 'INVALID_PROGRAM_FACULTY', `Program faculty must be at most ${PROGRAM_FACULTY_MAX} characters`);
      }
      out.faculty = faculty;
    }
  }

  if (input.program_type !== undefined) {
    if (input.program_type === null || String(input.program_type).trim() === '') {
      out.program_type = null;
    } else {
      const programType = String(input.program_type).trim();
      if (programType.length > PROGRAM_TYPE_MAX) {
        throw httpError(400, 'INVALID_PROGRAM_TYPE', `Program type must be at most ${PROGRAM_TYPE_MAX} characters`);
      }
      out.program_type = programType;
    }
  }

  if (input.duration_type !== undefined) {
    if (input.duration_type === null || String(input.duration_type).trim() === '') {
      out.duration_type = null;
    } else {
      const durationType = String(input.duration_type).trim().toLowerCase();
      if (!DURATION_TYPES.includes(durationType)) {
        throw httpError(400, 'INVALID_DURATION_TYPE', 'duration_type must be semester or annual');
      }
      out.duration_type = durationType;
    }
  }

  if (input.duration_years !== undefined) {
    if (input.duration_years === null || input.duration_years === '') {
      out.duration_years = null;
    } else {
      const years = Number(input.duration_years);
      if (!Number.isInteger(years) || years < 1 || years > 20) {
        throw httpError(400, 'INVALID_DURATION_YEARS', 'duration_years must be an integer between 1 and 20');
      }
      out.duration_years = years;
    }
  }

  if (input.start_date !== undefined) {
    out.start_date = normalizeDate(input.start_date);
  }

  if (input.end_date !== undefined) {
    out.end_date = normalizeDate(input.end_date);
  }

  if (input.status !== undefined) {
    const status = String(input.status).trim().toLowerCase();
    if (!PROGRAM_STATUSES.includes(status)) {
      throw httpError(400, 'INVALID_PROGRAM_STATUS', 'status must be active or phased_out');
    }
    out.status = status;
  }

  if (input.sort_order !== undefined) {
    const sortOrder = Number(input.sort_order);
    if (!Number.isInteger(sortOrder)) {
      throw httpError(400, 'INVALID_SORT_ORDER', 'sort_order must be an integer');
    }
    out.sort_order = sortOrder;
  }

  return out;
}

async function ensureUniqueProgramSlug(baseSlug, excludeId = null) {
  let candidate = baseSlug;
  let suffix = 2;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    let query = db('programs').where({ slug: candidate });
    if (excludeId !== null) {
      query = query.whereNot({ id: excludeId });
    }
    const existing = await query.first();
    if (!existing) {
      return candidate;
    }
    candidate = `${baseSlug}-${suffix}`.slice(0, PROGRAM_SLUG_MAX);
    suffix += 1;
    if (suffix > 1000) {
      throw httpError(409, 'SLUG_UNAVAILABLE', 'Unable to generate a unique program slug');
    }
  }
}

function toPublicProgram(row, { syllabusCount } = {}) {
  if (!row) return null;
  const program = { ...row, status: row.status || 'active' };
  if (syllabusCount !== undefined) {
    program.syllabus_count = syllabusCount;
  }
  return program;
}

async function attachSyllabusCounts(rows) {
  if (!rows.length) return [];
  const counts = await db('syllabi')
    .select('program_id')
    .whereIn('program_id', rows.map((r) => r.id))
    .count({ total: '*' })
    .groupBy('program_id');
  const map = new Map(counts.map((c) => [Number(c.program_id), Number(c.total) || 0]));
  return rows.map((row) => toPublicProgram(row, { syllabusCount: map.get(Number(row.id)) || 0 }));
}

async function listPrograms({ activeOnly = false } = {}) {
  let query = db('programs');
  if (activeOnly) {
    query = query.where({ status: 'active' });
  }
  const rows = await query.orderBy('sort_order', 'asc').orderBy('name', 'asc');
  return attachSyllabusCounts(rows);
}

async function getProgramById(id) {
  const row = await db('programs').where({ id }).first();
  if (!row) {
    throw httpError(404, 'PROGRAM_NOT_FOUND', 'Program not found');
  }
  return row;
}

async function getProgramBySlug(slug) {
  const row = await db('programs').where({ slug }).first();
  if (!row) {
    throw httpError(404, 'PROGRAM_NOT_FOUND', 'Program not found');
  }
  if (row.status !== 'active') {
    throw httpError(404, 'PROGRAM_NOT_FOUND', 'Program not found');
  }
  return row;
}

async function createProgram(input) {
  const normalized = normalizeProgramInput(input || {});
  if (!normalized.name) {
    throw httpError(400, 'INVALID_PROGRAM_NAME', 'Program name is required');
  }

  const baseSlug = normalized.slug || slugify(normalized.name);
  if (!isValidSlug(baseSlug)) {
    throw httpError(400, 'INVALID_PROGRAM_SLUG', 'Program slug is invalid');
  }
  const slug = await ensureUniqueProgramSlug(baseSlug);

  const payload = {
    name: normalized.name,
    slug,
    faculty: normalized.faculty === undefined ? null : normalized.faculty,
    code: normalized.code === undefined ? null : normalized.code,
    level: normalized.level === undefined ? null : normalized.level,
    program_type: normalized.program_type === undefined ? null : normalized.program_type,
    duration_type: normalized.duration_type === undefined ? null : normalized.duration_type,
    duration_years: normalized.duration_years === undefined ? null : normalized.duration_years,
    start_date: normalized.start_date === undefined ? null : normalized.start_date,
    end_date: normalized.end_date === undefined ? null : normalized.end_date,
    status: normalized.status === undefined ? 'active' : normalized.status,
    sort_order: normalized.sort_order === undefined ? 0 : normalized.sort_order,
  };

  try {
    const [id] = await db('programs').insert(payload);
    return toPublicProgram(await getProgramById(id), { syllabusCount: 0 });
  } catch (error) {
    if (error && (error.code === 'ER_DUP_ENTRY' || error.errno === 1062)) {
      throw httpError(409, 'PROGRAM_CONFLICT', 'Program name or slug already exists');
    }
    throw error;
  }
}

function mergeProgramForUpdate(existing, normalized) {
  const merged = {
    name: normalized.name !== undefined ? normalized.name : existing.name,
    slug: normalized.slug !== undefined ? normalized.slug : existing.slug,
    faculty: normalized.faculty !== undefined ? normalized.faculty : existing.faculty,
    code: normalized.code !== undefined ? normalized.code : existing.code,
    level: normalized.level !== undefined ? normalized.level : existing.level,
    program_type: normalized.program_type !== undefined ? normalized.program_type : existing.program_type,
    duration_type: normalized.duration_type !== undefined ? normalized.duration_type : existing.duration_type,
    duration_years: normalized.duration_years !== undefined ? normalized.duration_years : existing.duration_years,
    start_date: normalized.start_date !== undefined ? normalized.start_date : existing.start_date,
    end_date: normalized.end_date !== undefined ? normalized.end_date : existing.end_date,
    status: normalized.status !== undefined ? normalized.status : existing.status,
    sort_order: normalized.sort_order !== undefined ? normalized.sort_order : existing.sort_order,
  };

  if (merged.start_date && merged.end_date && merged.end_date < merged.start_date) {
    throw httpError(400, 'INVALID_PROGRAM_DATES', 'end_date must be on or after start_date');
  }

  return merged;
}

async function updateProgram(id, input) {
  const existing = await getProgramById(id);
  const normalized = normalizeProgramInput(input || {});

  // Slug handling: explicit wins; otherwise regenerate only if name changed.
  if (normalized.slug === undefined && normalized.name !== undefined && normalized.name !== existing.name) {
    const baseSlug = slugify(normalized.name);
    if (!isValidSlug(baseSlug)) {
      throw httpError(400, 'INVALID_PROGRAM_SLUG', 'Program slug is invalid');
    }
    normalized.slug = baseSlug;
  }

  const merged = mergeProgramForUpdate(existing, normalized);
  if (normalized.slug !== undefined) {
    merged.slug = await ensureUniqueProgramSlug(normalized.slug, id);
  } else if (merged.slug !== existing.slug) {
    merged.slug = await ensureUniqueProgramSlug(merged.slug, id);
  }

  const changed = Object.keys(normalized).length > 0 || merged.slug !== existing.slug;
  if (!changed) {
    const [countRow] = await attachSyllabusCounts([existing]);
    return countRow;
  }

  try {
    await db('programs').where({ id }).update(merged);
  } catch (error) {
    if (error && (error.code === 'ER_DUP_ENTRY' || error.errno === 1062)) {
      throw httpError(409, 'PROGRAM_CONFLICT', 'Program name or slug already exists');
    }
    throw error;
  }

  const [updated] = await attachSyllabusCounts([await getProgramById(id)]);
  return updated;
}

async function deleteProgram(id) {
  await getProgramById(id);

  const syllabusCount = await db('syllabi').where({ program_id: id }).count({ total: '*' }).first();
  if (Number(syllabusCount.total) > 0) {
    throw httpError(409, 'PROGRAM_HAS_SYLLABI', 'Program has syllabi and cannot be deleted');
  }

  const deleted = await db('programs').where({ id }).delete();
  if (deleted === 0) {
    throw httpError(404, 'PROGRAM_NOT_FOUND', 'Program not found');
  }
}

function normalizeSyllabusInput(input = {}) {
  const out = {};

  if (input.semester_label !== undefined) {
    const label = String(input.semester_label).trim();
    if (label.length < 1 || label.length > SEMESTER_LABEL_MAX) {
      throw httpError(400, 'INVALID_SEMESTER_LABEL', `Semester label must be 1-${SEMESTER_LABEL_MAX} characters`);
    }
    out.semester_label = label;
  }

  if (input.title !== undefined) {
    if (input.title === null || String(input.title).trim() === '') {
      out.title = null;
    } else {
      const title = String(input.title).trim();
      if (title.length > SYLLABUS_TITLE_MAX) {
        throw httpError(400, 'INVALID_SYLLABUS_TITLE', `Syllabus title must be at most ${SYLLABUS_TITLE_MAX} characters`);
      }
      out.title = title;
    }
  }

  if (input.media_id !== undefined) {
    if (input.media_id === null || input.media_id === '') {
      out.media_id = null;
    } else {
      const mediaId = Number(input.media_id);
      if (!Number.isInteger(mediaId) || mediaId <= 0) {
        throw httpError(400, 'INVALID_MEDIA_ID', 'media_id must be a positive integer');
      }
      out.media_id = mediaId;
    }
  }

  if (input.sort_order !== undefined) {
    const sortOrder = Number(input.sort_order);
    if (!Number.isInteger(sortOrder)) {
      throw httpError(400, 'INVALID_SORT_ORDER', 'sort_order must be an integer');
    }
    out.sort_order = sortOrder;
  }

  return out;
}

function toPublicSyllabus(row) {
  if (!row) return null;
  return {
    id: row.id,
    program_id: row.program_id,
    semester_label: row.semester_label,
    title: row.title,
    media_id: row.media_id,
    media: row.media || null,
    sort_order: row.sort_order,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

const SYLLABUS_MEDIA_COLUMNS = [
  'media.id as media_id_ref',
  'media.media_type',
  'media.file_url',
  'media.file_name',
  'media.mime_type',
  'media.file_size',
];

function attachMediaJoin(query) {
  return query
    .leftJoin('media', 'media.id', 'syllabi.media_id')
    .select('syllabi.*')
    .select(db.raw(SYLLABUS_MEDIA_COLUMNS.join(', ')));
}

function shapeSyllabusRow(row) {
  if (!row) return null;
  const media = row.media_id_ref
    ? {
        id: row.media_id_ref,
        media_type: row.media_type,
        file_url: row.file_url,
        file_name: row.file_name,
        mime_type: row.mime_type,
        file_size: row.file_size,
      }
    : null;
  return toPublicSyllabus({
    id: row.id,
    program_id: row.program_id,
    semester_label: row.semester_label,
    title: row.title,
    media_id: row.media_id,
    media,
    sort_order: row.sort_order,
    created_at: row.created_at,
    updated_at: row.updated_at,
  });
}

async function listSyllabi(programId) {
  await getProgramById(programId);
  const rows = await attachMediaJoin(db('syllabi').where('syllabi.program_id', programId))
    .orderBy('syllabi.sort_order', 'asc')
    .orderBy('syllabi.semester_label', 'asc')
    .orderBy('syllabi.id', 'asc');
  return rows.map(shapeSyllabusRow);
}

async function getSyllabusById(id) {
  const row = await attachMediaJoin(db('syllabi').where('syllabi.id', id)).first();
  if (!row) {
    throw httpError(404, 'SYLLABUS_NOT_FOUND', 'Syllabus not found');
  }
  return shapeSyllabusRow(row);
}

async function createSyllabus(programId, input) {
  await getProgramById(programId);
  const normalized = normalizeSyllabusInput(input || {});
  if (!normalized.semester_label) {
    throw httpError(400, 'INVALID_SEMESTER_LABEL', 'semester_label is required');
  }

  const payload = {
    program_id: Number(programId),
    semester_label: normalized.semester_label,
    title: normalized.title === undefined ? null : normalized.title,
    media_id: normalized.media_id === undefined ? null : normalized.media_id,
    sort_order: normalized.sort_order === undefined ? 0 : normalized.sort_order,
  };

  const [id] = await db('syllabi').insert(payload);
  return getSyllabusById(id);
}

async function updateSyllabus(id, input) {
  const existing = await getSyllabusById(id);
  const normalized = normalizeSyllabusInput(input || {});

  const updates = {};
  if (normalized.semester_label !== undefined) updates.semester_label = normalized.semester_label;
  if (normalized.title !== undefined) updates.title = normalized.title;
  if (normalized.media_id !== undefined) updates.media_id = normalized.media_id;
  if (normalized.sort_order !== undefined) updates.sort_order = normalized.sort_order;

  if (Object.keys(updates).length === 0) {
    return existing;
  }

  await db('syllabi').where({ id }).update(updates);
  return getSyllabusById(id);
}

async function deleteSyllabus(id) {
  await getSyllabusById(id);
  const deleted = await db('syllabi').where({ id }).delete();
  if (deleted === 0) {
    throw httpError(404, 'SYLLABUS_NOT_FOUND', 'Syllabus not found');
  }
}

module.exports = {
  DURATION_TYPES,
  PROGRAM_STATUSES,
  toPublicProgram,
  normalizeProgramInput,
  normalizeSyllabusInput,
  listPrograms,
  getProgramById,
  getProgramBySlug,
  createProgram,
  updateProgram,
  deleteProgram,
  listSyllabi,
  getSyllabusById,
  createSyllabus,
  updateSyllabus,
  deleteSyllabus,
};

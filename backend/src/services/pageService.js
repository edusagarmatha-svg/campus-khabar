const db = require('../db/knex');
const { httpError } = require('../utils/errors');
const { slugify, isValidSlug } = require('../utils/slug');

const PAGE_TITLE_MAX = 255;
const PAGE_EXCERPT_MAX = 500;
const PAGE_SLUG_MAX = 255;
const PAGE_STATUSES = ['draft', 'published'];

function normalizePageInput(input = {}) {
  const out = {};

  if (input.title !== undefined) {
    const title = String(input.title).trim();
    if (title.length < 1 || title.length > PAGE_TITLE_MAX) {
      throw httpError(400, 'INVALID_PAGE_TITLE', `Page title must be 1-${PAGE_TITLE_MAX} characters`);
    }
    out.title = title;
  }

  if (input.slug !== undefined && input.slug !== null && String(input.slug).trim() !== '') {
    const slug = slugify(input.slug);
    if (!isValidSlug(slug)) {
      throw httpError(400, 'INVALID_PAGE_SLUG', 'Page slug is invalid');
    }
    out.slug = slug.slice(0, PAGE_SLUG_MAX);
  }

  if (input.excerpt !== undefined) {
    if (input.excerpt === null || String(input.excerpt).trim() === '') {
      out.excerpt = null;
    } else {
      const excerpt = String(input.excerpt).trim();
      if (excerpt.length > PAGE_EXCERPT_MAX) {
        throw httpError(400, 'INVALID_PAGE_EXCERPT', `Excerpt must be at most ${PAGE_EXCERPT_MAX} characters`);
      }
      out.excerpt = excerpt;
    }
  }

  if (input.content !== undefined) {
    if (input.content === null || input.content === undefined) {
      throw httpError(400, 'INVALID_PAGE_CONTENT', 'Page content is required');
    }
    out.content = input.content;
  }

  if (input.status !== undefined) {
    if (!PAGE_STATUSES.includes(input.status)) {
      throw httpError(400, 'INVALID_PAGE_STATUS', 'Status must be draft or published');
    }
    out.status = input.status;
  }

  if (input.show_in_footer !== undefined) {
    out.show_in_footer = Boolean(input.show_in_footer);
  }

  if (input.sort_order !== undefined) {
    const sortOrder = Number(input.sort_order);
    if (!Number.isInteger(sortOrder)) {
      throw httpError(400, 'INVALID_SORT_ORDER', 'sort_order must be an integer');
    }
    out.sort_order = sortOrder;
  }

  if (input.published_at !== undefined) {
    if (input.published_at === null || input.published_at === '') {
      out.published_at = null;
    } else {
      const date = new Date(input.published_at);
      if (Number.isNaN(date.getTime())) {
        throw httpError(400, 'INVALID_PUBLISHED_AT', 'published_at must be a valid datetime');
      }
      out.published_at = date;
    }
  }

  return out;
}

async function ensureUniquePageSlug(baseSlug, excludeId = null) {
  let candidate = baseSlug;
  let suffix = 2;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    let query = db('pages').where({ slug: candidate });
    if (excludeId !== null) {
      query = query.whereNot({ id: excludeId });
    }
    const existing = await query.first();
    if (!existing) {
      return candidate;
    }
    candidate = `${baseSlug}-${suffix}`.slice(0, PAGE_SLUG_MAX);
    suffix += 1;
    if (suffix > 1000) {
      throw httpError(409, 'SLUG_UNAVAILABLE', 'Unable to generate a unique page slug');
    }
  }
}

function toPublicPage(row) {
  if (!row) return null;
  return { ...row };
}

function isPageVisible(row) {
  if (!row || row.status !== 'published') return false;
  if (row.published_at && new Date(row.published_at) > new Date()) return false;
  return true;
}

async function listPages({ includeAll = false } = {}) {
  let query = db('pages');
  if (!includeAll) {
    query = query.where({ status: 'published' });
  }
  const rows = await query.orderBy('sort_order', 'asc').orderBy('title', 'asc');
  return rows.map(toPublicPage);
}

async function listFooterPages() {
  const rows = await db('pages')
    .where({ status: 'published', show_in_footer: true })
    .orderBy('sort_order', 'asc')
    .orderBy('title', 'asc');
  return rows
    .filter(isPageVisible)
    .map((row) => ({ id: row.id, title: row.title, slug: row.slug }));
}

async function getPageById(id) {
  const pageId = Number(id);
  if (!Number.isInteger(pageId) || pageId <= 0) {
    throw httpError(400, 'INVALID_PAGE_ID', 'Invalid page id');
  }
  const row = await db('pages').where({ id: pageId }).first();
  if (!row) {
    throw httpError(404, 'PAGE_NOT_FOUND', 'Page not found');
  }
  return toPublicPage(row);
}

async function getPageBySlug(slug, { includeUnpublished = false } = {}) {
  const row = await db('pages').where({ slug: String(slug) }).first();
  if (!row) {
    throw httpError(404, 'PAGE_NOT_FOUND', 'Page not found');
  }
  if (!includeUnpublished && !isPageVisible(row)) {
    throw httpError(404, 'PAGE_NOT_FOUND', 'Page not found');
  }
  return toPublicPage(row);
}

async function createPage(user, input) {
  const normalized = normalizePageInput(input || {});
  if (!normalized.title) {
    throw httpError(400, 'INVALID_PAGE_TITLE', 'Page title is required');
  }
  if (normalized.content === undefined) {
    throw httpError(400, 'INVALID_PAGE_CONTENT', 'Page content is required');
  }

  const baseSlug = normalized.slug || slugify(normalized.title);
  if (!isValidSlug(baseSlug)) {
    throw httpError(400, 'INVALID_PAGE_SLUG', 'Page slug is invalid');
  }
  const slug = await ensureUniquePageSlug(baseSlug);

  const status = normalized.status || 'draft';
  const payload = {
    title: normalized.title,
    slug,
    excerpt: normalized.excerpt === undefined ? null : normalized.excerpt,
    content: normalized.content,
    status,
    show_in_footer: normalized.show_in_footer === undefined ? false : normalized.show_in_footer,
    sort_order: normalized.sort_order === undefined ? 0 : normalized.sort_order,
    published_at:
      normalized.published_at !== undefined
        ? normalized.published_at
        : status === 'published'
          ? new Date()
          : null,
    created_by: user ? user.id : null,
    updated_by: user ? user.id : null,
  };

  try {
    const [id] = await db('pages').insert(payload);
    return getPageById(id);
  } catch (error) {
    if (error && (error.code === 'ER_DUP_ENTRY' || error.errno === 1062)) {
      throw httpError(409, 'PAGE_CONFLICT', 'A page with this slug already exists');
    }
    throw error;
  }
}

async function updatePage(user, id, input) {
  const existing = await getPageById(id);
  const normalized = normalizePageInput(input || {});

  const updates = {};
  if (normalized.title !== undefined) updates.title = normalized.title;
  if (normalized.excerpt !== undefined) updates.excerpt = normalized.excerpt;
  if (normalized.content !== undefined) updates.content = normalized.content;
  if (normalized.status !== undefined) updates.status = normalized.status;
  if (normalized.show_in_footer !== undefined) updates.show_in_footer = normalized.show_in_footer;
  if (normalized.sort_order !== undefined) updates.sort_order = normalized.sort_order;
  if (normalized.published_at !== undefined) updates.published_at = normalized.published_at;

  if (normalized.slug !== undefined) {
    updates.slug = await ensureUniquePageSlug(normalized.slug, id);
  } else if (normalized.title !== undefined && normalized.title !== existing.title) {
    const baseSlug = slugify(normalized.title);
    if (isValidSlug(baseSlug)) {
      updates.slug = await ensureUniquePageSlug(baseSlug, id);
    }
  }

  // First publish stamps published_at unless one was supplied.
  const nextStatus = normalized.status !== undefined ? normalized.status : existing.status;
  if (nextStatus === 'published' && !existing.published_at && normalized.published_at === undefined) {
    updates.published_at = new Date();
  }
  if (normalized.status === 'draft') {
    updates.published_at = null;
  }

  if (Object.keys(updates).length === 0) {
    return existing;
  }

  updates.updated_by = user ? user.id : null;

  try {
    await db('pages').where({ id: existing.id }).update(updates);
  } catch (error) {
    if (error && (error.code === 'ER_DUP_ENTRY' || error.errno === 1062)) {
      throw httpError(409, 'PAGE_CONFLICT', 'A page with this slug already exists');
    }
    throw error;
  }

  return getPageById(id);
}

async function deletePage(id) {
  const existing = await getPageById(id);
  const deleted = await db('pages').where({ id: existing.id }).delete();
  if (deleted === 0) {
    throw httpError(404, 'PAGE_NOT_FOUND', 'Page not found');
  }
}

module.exports = {
  listPages,
  listFooterPages,
  getPageById,
  getPageBySlug,
  createPage,
  updatePage,
  deletePage,
};

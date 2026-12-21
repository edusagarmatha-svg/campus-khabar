#!/usr/bin/env node
/**
 * One-off import: pull the semester-wise syllabus PDFs published on
 * tudoms.org (the Faculty of Management's previous site) into this
 * deployment's programs/syllabi tables and media volume.
 *
 * Usage (from backend/):
 *
 *   node src/scripts/import-tudoms-syllabi.js --dry-run   # report only
 *   node src/scripts/import-tudoms-syllabi.js             # perform it
 *
 * The script is idempotent: a syllabus row that already exists for the same
 * program and semester label is skipped, so it is safe to re-run after a
 * partial failure. Programs whose names do not match a row in `programs` are
 * reported and skipped rather than created — program records belong to the
 * admin panel.
 */
const db = require('../db/knex');
const env = require('../config/env');
const storageService = require('../services/storageService');

const DRY_RUN = process.argv.includes('--dry-run');
const DOWNLOAD_TIMEOUT_MS = 120_000;
const SOURCE_HOST = 'https://tudoms.org';

// Scraped from https://tudoms.org/syllabuses (program_id -> semester rows).
const SYLLABUS_DATA = [
  {
    program: 'Bachelor of Business Administration',
    items: [
      ['1st Semester', '/uploads/images/syllabus/0_1552369900.pdf'],
      ['2nd Semester', '/uploads/images/syllabus/0_1552370000.pdf'],
      ['3rd Semester', '/uploads/images/syllabus/0_1552370066.pdf'],
      ['4th Semester', '/uploads/images/syllabus/0_1552370157.pdf'],
      ['5th Semester', '/uploads/images/syllabus/0_1552371111.pdf'],
      ['6th Semester', '/uploads/images/syllabus/0_1552371440.pdf'],
      ['7th Semester', '/uploads/images/syllabus/0_1552371508.pdf'],
      ['8th Semester', '/uploads/images/syllabus/0_1552371654.pdf'],
    ],
  },
  {
    program: 'Bachelor of Information Technology Management',
    items: [
      ['1st Semester', '/uploads/images/syllabus/0_1552372583.pdf'],
      ['2nd Semester', '/uploads/images/syllabus/0_1552372637.pdf'],
      ['3rd Semester', '/uploads/images/syllabus/0_1552372679.pdf'],
      ['4th Semester', '/uploads/images/syllabus/0_1552372733.pdf'],
      ['5th Semester', '/uploads/images/syllabus/0_1552372821.pdf'],
      ['6th Semester', '/uploads/images/syllabus/0_1552372883.pdf'],
      ['7th Semester', '/uploads/images/syllabus/0_1552372998.pdf'],
      ['8th Semester', '/uploads/images/syllabus/0_1552373061.pdf'],
    ],
  },
  {
    program: 'Bachelor of Business Management',
    items: [
      ['1st Semester', '/uploads/images/syllabus/0_1552371774.pdf'],
      ['2nd Semester', '/uploads/images/syllabus/0_1552371855.pdf'],
      ['4th Semester', '/uploads/images/syllabus/0_1552371981.pdf'],
      ['5th Semester', '/uploads/images/syllabus/0_1552372055.pdf'],
      ['6th Semester', '/uploads/images/syllabus/0_1552372109.pdf'],
      ['7th Semester', '/uploads/images/syllabus/0_1552372199.pdf'],
      ['8th Semester', '/uploads/images/syllabus/0_1552372269.pdf'],
    ],
  },
  {
    program: 'Bachelor of Travel and Tourism Management',
    items: [
      ['1st Semester', '/uploads/images/syllabus/0_1552373768.pdf'],
      ['2nd Semester', '/uploads/images/syllabus/0_1552373826.pdf'],
      ['3rd Semester', '/uploads/images/syllabus/0_1552373874.pdf'],
      ['4th Semester', '/uploads/images/syllabus/0_1552373929.pdf'],
      ['5th Semester', '/uploads/images/syllabus/0_1552373972.pdf'],
      ['6th Semester', '/uploads/images/syllabus/0_1552374021.pdf'],
      ['8th Semester', '/uploads/images/syllabus/0_1552374106.pdf'],
    ],
  },
  {
    program: 'Bachelor of Hotel Management',
    items: [
      ['1st Semester', '/uploads/images/syllabus/0_1552373140.pdf'],
      ['2nd Semester', '/uploads/images/syllabus/0_1552373179.pdf'],
      ['3rd Semester', '/uploads/images/syllabus/0_1552373232.pdf'],
      ['4th Semester', '/uploads/images/syllabus/0_1552373278.pdf'],
      ['5th Semester', '/uploads/images/syllabus/0_1552373339.pdf'],
      ['8th Semester', '/uploads/images/syllabus/0_1552373400.pdf'],
    ],
  },
  {
    program: 'Master of Business Management',
    items: [
      ['1st Semester', '/uploads/images/syllabus/0_1552374335.pdf'],
      ['2nd Semester', '/uploads/images/syllabus/0_1552374378.pdf'],
      ['3rd Semester', '/uploads/images/syllabus/0_1552374444.pdf'],
      ['4th Semester', '/uploads/images/syllabus/0_1552374488.pdf'],
    ],
  },
  {
    program: 'Master of Finance and Control',
    items: [
      ['1st Semester', '/uploads/images/syllabus/0_1552375128.pdf'],
      ['2nd Semester', '/uploads/images/syllabus/0_1552375156.pdf'],
      ['3rd Semester', '/uploads/images/syllabus/0_1552375207.pdf'],
      ['4th Semester', '/uploads/images/syllabus/0_1552375257.pdf'],
    ],
  },
  {
    program: 'Master of Business Studies',
    items: [
      ['1st Semester', '/uploads/images/syllabus/0_1552374773.pdf'],
      ['2nd Semester', '/uploads/images/syllabus/0_1552374810.pdf'],
      ['3rd Semester', '/uploads/images/syllabus/0_1552374857.pdf'],
      ['4th Semester', '/uploads/images/syllabus/0_1552374920.pdf'],
    ],
  },
];

function log(message) {
  console.log(`[syllabi-import] ${message}`);
}

async function download(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), DOWNLOAD_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: { 'User-Agent': 'campus-khabar-syllabus-import/1.0' },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} ${response.statusText}`);
    }

    const buffer = Buffer.from(await response.arrayBuffer());

    if (buffer.length === 0) {
      throw new Error('empty response body');
    }

    return buffer;
  } finally {
    clearTimeout(timeout);
  }
}

async function findProgram(name) {
  return db('programs').whereRaw('LOWER(name) = ?', [name.toLowerCase()]).first();
}

async function importItem(program, semesterLabel, urlPath, sortOrder) {
  const existing = await db('syllabi')
    .where({ program_id: program.id, semester_label: semesterLabel })
    .first();

  if (existing) {
    // A row whose file never reached the volume (for example an import run
    // outside the service, where the volume is not mounted) is stale: drop
    // it and its media row so the PDF is fetched again.
    const media = existing.media_id
      ? await db('media').where({ id: existing.media_id }).first()
      : null;

    const filePresent =
      media &&
      media.storage_provider === storageService.STORAGE_PROVIDER &&
      (await storageService.exists(media.storage_key));

    if (filePresent || (media && media.storage_provider !== storageService.STORAGE_PROVIDER)) {
      return 'skipped';
    }

    await db('syllabi').where({ id: existing.id }).delete();

    if (existing.media_id) {
      // The media row can be shared by other syllabi rows; only remove it
      // once nothing references it anymore.
      const refs = await db('syllabi').where({ media_id: existing.media_id }).count({ total: '*' }).first();
      if (Number(refs.total) === 0) {
        try {
          await db('media').where({ id: existing.media_id }).delete();
        } catch {
          // Referenced elsewhere (e.g. a post); the row stays, which is safe.
        }
      }
      log(`  ${semesterLabel}: replaced stale row (file missing on volume)`);
    } else {
      log(`  ${semesterLabel}: replaced empty row`);
    }
  }

  const url = urlPath.startsWith('http') ? urlPath : `${SOURCE_HOST}${urlPath}`;
  const buffer = await download(url);
  const fileName = urlPath.split('/').pop();

  if (DRY_RUN) {
    log(`  ${semesterLabel}: would import ${fileName} (${buffer.length} bytes)`);
    return 'imported';
  }

  const stored = await storageService.saveBuffer('document', buffer);

  try {
    const [mediaId] = await db('media').insert({
      media_type: 'document',
      source_type: 'upload',
      storage_provider: stored.storageProvider,
      storage_key: stored.storageKey,
      file_url: stored.fileUrl,
      file_name: fileName,
      mime_type: stored.mimeType,
      file_size: stored.bytes,
      alt_text: `${program.name} — ${semesterLabel} syllabus`,
      width: stored.width,
      height: stored.height,
      duration_seconds: stored.durationSeconds,
      uploaded_by: null,
    });

    await db('syllabi').insert({
      program_id: program.id,
      semester_label: semesterLabel,
      title: `${semesterLabel} Syllabus`,
      media_id: mediaId,
      sort_order: sortOrder,
    });
  } catch (error) {
    // Never leave a file on the volume that no row points at.
    await storageService.deleteByKey(stored.storageKey);
    throw error;
  }

  return 'imported';
}

async function main() {
  log(`environment: ${env.nodeEnv}`);
  log(`database: ${env.db.database} on ${env.db.host}:${env.db.port}`);
  log(`storage volume: ${env.storage.root}`);
  if (DRY_RUN) log('DRY RUN: nothing will be written');

  let imported = 0;
  let skipped = 0;
  const failed = [];
  const unmatched = [];

  for (const entry of SYLLABUS_DATA) {
    const program = await findProgram(entry.program);

    if (!program) {
      unmatched.push(entry.program);
      log(`program not found, skipped: ${entry.program}`);
      continue;
    }

    log(`${entry.program} (id ${program.id}): ${entry.items.length} item(s)`);

    for (const [index, [semesterLabel, urlPath]] of entry.items.entries()) {
      try {
        const result = await importItem(program, semesterLabel, urlPath, index);
        if (result === 'imported') imported += 1;
        else skipped += 1;
      } catch (error) {
        failed.push({ program: entry.program, semester: semesterLabel, url: urlPath, reason: error.message });
        console.error(`[syllabi-import] ${entry.program} / ${semesterLabel} FAILED: ${error.message}`);
      }
    }
  }

  return { imported, skipped, failed, unmatched };
}

async function run() {
  const stats = await main();

  log(`done: ${stats.imported} imported, ${stats.skipped} already present, ${stats.failed.length} failed`);

  if (stats.unmatched.length > 0) {
    log(`unmatched programs (add them in admin first, then re-run): ${stats.unmatched.join('; ')}`);
  }

  if (stats.failed.length > 0) {
    for (const failure of stats.failed) {
      console.error(`[syllabi-import] unresolved: ${failure.program} / ${failure.semester} ${failure.url} (${failure.reason})`);
    }
    log('re-run the script to retry the failures; imported rows are skipped');
  }

  return stats;
}

if (require.main === module) {
  run()
    .then(({ failed, unmatched }) => db.destroy().then(() => process.exit(failed.length > 0 || unmatched.length > 0 ? 1 : 0)))
    .catch(async (error) => {
      console.error(`[syllabi-import] aborted: ${error.message}`);
      await db.destroy().catch(() => {});
      process.exit(1);
    });
}

module.exports = { run };

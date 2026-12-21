const PROGRAM_CATALOG = require('../src/data/programCatalog');

// Fills in the programme details (code, types, duration, dates and status)
// from the Faculty of Management catalogue for rows seeded with names only.
exports.up = async function up(knex) {
  for (const program of PROGRAM_CATALOG) {
    await knex('programs')
      .where({ slug: program.slug })
      .update({
        code: program.code,
        program_type: program.program_type,
        duration_type: program.duration_type,
        duration_years: program.duration_years,
        start_date: program.start_date,
        end_date: program.end_date,
        status: program.status,
      });
  }
};

exports.down = async function down() {
  // Backfill only; nothing to undo.
};

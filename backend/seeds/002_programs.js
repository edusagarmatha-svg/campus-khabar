const PROGRAM_CATALOG = require('../src/data/programCatalog');

exports.seed = async function seed(knex) {
  const rows = PROGRAM_CATALOG.map((program, index) => ({
    name: program.name,
    slug: program.slug,
    faculty: 'Faculty of Management',
    level: program.level,
    code: program.code,
    program_type: program.program_type,
    duration_type: program.duration_type,
    duration_years: program.duration_years,
    start_date: program.start_date,
    end_date: program.end_date,
    status: program.status,
    sort_order: (index + 1) * 10,
  }));

  await knex('programs').insert(rows).onConflict('slug').ignore();
};

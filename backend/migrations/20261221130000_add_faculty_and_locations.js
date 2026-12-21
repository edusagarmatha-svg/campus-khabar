exports.up = async function up(knex) {
  // 1. Programmes get a faculty. Every seeded programme came from the Faculty
  //    of Management's syllabus system (tudoms.org), so backfill that value;
  //    admins can change it or add other faculties per programme.
  await knex.schema.alterTable('programs', (table) => {
    table.string('faculty', 120).nullable().after('name');
    table.index(['faculty'], 'idx_programs_faculty');
  });
  await knex('programs').whereNull('faculty').update({ faculty: 'Faculty of Management' });

  // 2. Posts get district and place so readers can filter news, articles,
  //    notices and announcements by location.
  await knex.schema.alterTable('posts', (table) => {
    table.string('district', 100).nullable().after('summary');
    table.string('place', 150).nullable().after('district');
    table.index(['district', 'place'], 'idx_posts_location');
  });

  // 3. Proposed revisions carry the same location fields as the post.
  await knex.schema.alterTable('post_revisions', (table) => {
    table.string('district', 100).nullable().after('summary');
    table.string('place', 150).nullable().after('district');
  });
};

exports.down = async function down(knex) {
  await knex.schema.alterTable('post_revisions', (table) => {
    table.dropColumn('district');
    table.dropColumn('place');
  });
  await knex.schema.alterTable('posts', (table) => {
    table.dropIndex(['district', 'place'], 'idx_posts_location');
    table.dropColumn('district');
    table.dropColumn('place');
  });
  await knex.schema.alterTable('programs', (table) => {
    table.dropIndex(['faculty'], 'idx_programs_faculty');
    table.dropColumn('faculty');
  });
};

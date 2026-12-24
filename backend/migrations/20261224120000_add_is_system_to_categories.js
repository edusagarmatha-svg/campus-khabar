const SECTION_SLUGS = ['news', 'articles', 'notices', 'announcements'];

exports.up = async function up(knex) {
  await knex.schema.alterTable('categories', (table) => {
    table.boolean('is_system').notNullable().defaultTo(false);
  });

  // The four seed categories duplicate the post-type sections; they are not
  // real categories. Flag them so the UI can hide them while existing posts
  // keep their category_id references.
  await knex('categories').whereIn('slug', SECTION_SLUGS).update({ is_system: true });
};

exports.down = async function down(knex) {
  await knex.schema.alterTable('categories', (table) => {
    table.dropColumn('is_system');
  });
};

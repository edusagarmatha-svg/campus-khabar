exports.up = async function up(knex) {
  await knex.schema.alterTable('categories', (table) => {
    table.string('post_type', 16).nullable();
  });

  // Backfill the four seed categories with their matching post type.
  await knex('categories').where({ slug: 'news' }).update({ post_type: 'news' });
  await knex('categories').where({ slug: 'articles' }).update({ post_type: 'article' });
  await knex('categories').where({ slug: 'notices' }).update({ post_type: 'notice' });
  await knex('categories').where({ slug: 'announcements' }).update({ post_type: 'announcement' });

  await knex.raw(
    "ALTER TABLE `categories` ADD CONSTRAINT `chk_categories_post_type` " +
      "CHECK (`post_type` IS NULL OR `post_type` IN ('news', 'article', 'notice', 'announcement'))",
  );
};

exports.down = async function down(knex) {
  await knex.raw('ALTER TABLE `categories` DROP CHECK `chk_categories_post_type`');
  await knex.schema.alterTable('categories', (table) => {
    table.dropColumn('post_type');
  });
};

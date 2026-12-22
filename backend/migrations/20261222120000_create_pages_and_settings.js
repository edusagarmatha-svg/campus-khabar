exports.up = async function up(knex) {
  // Static content pages (Privacy Policy, Terms, About, Contact...). Edited in
  // the admin Pages section and rendered publicly at /pages/:slug.
  await knex.schema.createTable('pages', (table) => {
    table.bigIncrements('id');
    table.string('title', 255).notNullable();
    table.string('slug', 255).notNullable().unique();
    table.string('excerpt', 500).nullable();
    table.json('content').notNullable();
    table.string('status', 16).notNullable().defaultTo('draft');
    table.boolean('show_in_footer').notNullable().defaultTo(false);
    table.integer('sort_order').notNullable().defaultTo(0);
    table.datetime('published_at', { precision: 3 }).nullable();
    table
      .bigInteger('created_by')
      .unsigned()
      .nullable()
      .references('id')
      .inTable('users')
      .onDelete('SET NULL');
    table
      .bigInteger('updated_by')
      .unsigned()
      .nullable()
      .references('id')
      .inTable('users')
      .onDelete('SET NULL');
    table
      .datetime('created_at', { precision: 3 })
      .notNullable()
      .defaultTo(knex.raw('CURRENT_TIMESTAMP(3)'));
    table
      .datetime('updated_at', { precision: 3 })
      .notNullable()
      .defaultTo(knex.raw('CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)'));

    table.index(['status', 'slug'], 'idx_pages_status_slug');
  });

  // Site-wide settings edited in admin (site name, tagline, footer text,
  // contact details). Values are stored as JSON so lists stay possible.
  await knex.schema.createTable('settings', (table) => {
    table.string('key', 64).primary();
    table.json('value').nullable();
    table
      .datetime('updated_at', { precision: 3 })
      .notNullable()
      .defaultTo(knex.raw('CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)'));
  });
};

exports.down = async function down(knex) {
  await knex.schema.dropTable('settings');
  await knex.schema.dropTable('pages');
};

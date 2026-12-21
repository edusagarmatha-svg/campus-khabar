exports.up = async function up(knex) {
  await knex.schema.createTable('programs', (table) => {
    table.bigIncrements('id');
    table.string('name', 255).notNullable();
    table.string('slug', 160).notNullable().unique();
    table.string('code', 32).nullable();
    table.string('level', 32).nullable();
    table.string('program_type', 64).nullable();
    table.string('duration_type', 16).nullable();
    table.smallint('duration_years').unsigned().nullable();
    table.date('start_date').nullable();
    table.date('end_date').nullable();
    table.string('status', 16).notNullable().defaultTo('active');
    table.integer('sort_order').notNullable().defaultTo(0);
    table
      .datetime('created_at', { precision: 3 })
      .notNullable()
      .defaultTo(knex.raw('CURRENT_TIMESTAMP(3)'));
    table
      .datetime('updated_at', { precision: 3 })
      .notNullable()
      .defaultTo(knex.raw('CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)'));

    table.index(['status', 'sort_order'], 'idx_programs_status_order');
    table.index(['level'], 'idx_programs_level');
  });

  await knex.raw(
    "ALTER TABLE `programs` ADD CONSTRAINT `chk_programs_duration_type` " +
      "CHECK (`duration_type` IS NULL OR `duration_type` IN ('semester', 'annual'))",
  );
  await knex.raw(
    "ALTER TABLE `programs` ADD CONSTRAINT `chk_programs_status` " +
      "CHECK (`status` IN ('active', 'phased_out'))",
  );
  await knex.raw(
    "ALTER TABLE `programs` ADD CONSTRAINT `chk_programs_dates` CHECK " +
      "(`start_date` IS NULL OR `end_date` IS NULL OR `end_date` >= `start_date`)",
  );

  await knex.schema.createTable('syllabi', (table) => {
    table.bigIncrements('id');
    table
      .bigInteger('program_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('programs')
      .onDelete('CASCADE');
    table.string('semester_label', 64).notNullable();
    table.string('title', 255).nullable();
    table
      .bigInteger('media_id')
      .unsigned()
      .nullable()
      .references('id')
      .inTable('media')
      .onDelete('RESTRICT');
    table.integer('sort_order').notNullable().defaultTo(0);
    table
      .datetime('created_at', { precision: 3 })
      .notNullable()
      .defaultTo(knex.raw('CURRENT_TIMESTAMP(3)'));
    table
      .datetime('updated_at', { precision: 3 })
      .notNullable()
      .defaultTo(knex.raw('CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)'));

    table.index(['program_id', 'sort_order'], 'idx_syllabi_program_order');
    table.index(['media_id'], 'idx_syllabi_media');
  });
};

exports.down = async function down(knex) {
  await knex.schema.dropTable('syllabi');
  await knex.schema.dropTable('programs');
};

// Google sign-in support: store the Google account id on the user and allow
// accounts created with Google to have no local password.
exports.up = async function up(knex) {
  await knex.schema.alterTable('users', (table) => {
    table.string('google_id', 64).nullable().after('email');
    table.unique(['google_id'], 'uniq_users_google_id');
  });

  await knex.schema.alterTable('users', (table) => {
    table.string('password_hash', 255).nullable().alter();
  });
};

// Rows created through Google have no password, so the column stays nullable
// on rollback to avoid destroying accounts.
exports.down = async function down(knex) {
  await knex.schema.alterTable('users', (table) => {
    table.dropUnique(['google_id'], 'uniq_users_google_id');
    table.dropColumn('google_id');
  });
};

exports.seed = async function seed(knex) {
  const categories = [
    {
      name: 'News',
      slug: 'news',
      description: 'Campus news and updates.',
      sort_order: 10,
      is_system: true,
    },
    {
      name: 'Articles',
      slug: 'articles',
      description: 'In-depth stories and opinion.',
      sort_order: 20,
      is_system: true,
    },
    {
      name: 'Notices',
      slug: 'notices',
      description: 'Official notices for students and staff.',
      sort_order: 30,
      is_system: true,
    },
    {
      name: 'Announcements',
      slug: 'announcements',
      description: 'Time-sensitive campus announcements.',
      sort_order: 40,
      is_system: true,
    },
  ];

  await knex('categories').insert(categories).onConflict('slug').ignore();
};

const LEVELS = [
  [/^post graduate diploma/i, 'PGD'],
  [/^master of philosophy/i, 'MPhil'],
  [/^doctor of philosophy/i, 'PhD'],
  [/^master/i, 'Master'],
  [/^bachelor/i, 'Bachelor'],
];

function guessLevel(name) {
  for (const [pattern, level] of LEVELS) {
    if (pattern.test(name)) return level;
  }
  return null;
}

function slugify(value) {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

// Program catalog mirrored from the Faculty of Management's existing
// syllabi system (tudoms.org). Only names are authoritative; level is
// derived from the name and all other fields stay empty for admin review.
const PROGRAM_NAMES = [
  'Bachelor of Business Administration',
  'Bachelor of Information Technology Management',
  'Bachelor of Business Management',
  'Bachelor of Travel and Tourism Management',
  'Bachelor of Hotel Management',
  'Master of Travel and Tourism Management',
  'Master of Hospitality Management',
  'Master of Business Management',
  'Master of Finance and Control',
  'Master of Philosophy (M. Phil.) in Management',
  'Master of Business Studies',
  'Master of Business Administration',
  'Master of Public Administration',
  'Bachelor in Business Studies',
  'Bachelor in Mountain Tourism Management',
  'Bachelor in Mountaineering Studies',
  'Post Graduate Diploma in Police Sciences',
  'Bachelor in Public Administration',
  'Bachelor of Business Administration - Finance',
  'Masters of Adventure Tourism Studies',
  'Master of Business Administration - Finance',
  'Master of Business Administration in Marketing',
  'Master of Business Administration in Corporate Leadership',
  'Master of Police Sciences',
  'Master of Information Technology Management',
  'Bachelor of Information Management',
  'Bachelor of Business Administration in Finance and Accounting',
  'Bachelor of Business Management-Applied',
  'Bachelor of Management Studies',
  'Bachelor of Financial Administration',
  'Post Graduate Diploma in Sustainable Business Management',
  'Master of Business Administration in Global Leadership and Management',
  'Master of Business Administration in Finance and Control',
  'Master of Business Administration in Information Technology',
  'Master of Business Administration-Banking and Finance',
  'Master of Business Studies-Finance',
  'Master of Business Administration in Entrepreneurship',
  'Master of Business Administration - Financial Management',
  'Master of Philosophy (M. Phil.) in Public Administration',
  'Doctor of Philosophy (Ph.D.) in Management',
  'Doctor of Philosophy (Ph.D.) in Public Administration',
];

exports.seed = async function seed(knex) {
  const rows = PROGRAM_NAMES.map((name, index) => ({
    name,
    slug: slugify(name),
    faculty: 'Faculty of Management',
    level: guessLevel(name),
    status: 'active',
    sort_order: (index + 1) * 10,
  }));

  await knex('programs').insert(rows).onConflict('slug').ignore();
};

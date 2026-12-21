const programService = require('../services/programService');

async function listPublic(req, res) {
  const programs = await programService.listPrograms({ activeOnly: true });
  res.status(200).json({ data: programs });
}

async function listManaged(req, res) {
  const isAdmin = req.user && req.user.role === 'admin';
  const activeOnly = !(isAdmin && req.query.all === 'true');
  const programs = await programService.listPrograms({ activeOnly });
  res.status(200).json({ data: programs });
}

async function getPublicBySlug(req, res) {
  const program = await programService.getProgramBySlug(req.params.slug);
  const syllabi = await programService.listSyllabi(program.id);
  res.status(200).json({
    data: {
      ...programService.toPublicProgram(program),
      syllabi,
    },
  });
}

async function getManagedById(req, res) {
  const program = await programService.getProgramById(req.params.id);
  res.status(200).json({ data: programService.toPublicProgram(program) });
}

async function create(req, res) {
  const program = await programService.createProgram(req.body);
  res.status(201).json({ data: program });
}

async function update(req, res) {
  const program = await programService.updateProgram(req.params.id, req.body);
  res.status(200).json({ data: program });
}

async function remove(req, res) {
  await programService.deleteProgram(req.params.id);
  res.status(204).send();
}

// Syllabi (admin)
async function listSyllabi(req, res) {
  const syllabi = await programService.listSyllabi(req.params.id);
  res.status(200).json({ data: syllabi });
}

async function createSyllabus(req, res) {
  const syllabus = await programService.createSyllabus(req.params.id, req.body);
  res.status(201).json({ data: syllabus });
}

async function updateSyllabus(req, res) {
  const syllabus = await programService.updateSyllabus(req.params.id, req.body);
  res.status(200).json({ data: syllabus });
}

async function removeSyllabus(req, res) {
  await programService.deleteSyllabus(req.params.id);
  res.status(204).send();
}

module.exports = {
  listPublic,
  listManaged,
  getPublicBySlug,
  getManagedById,
  create,
  update,
  remove,
  listSyllabi,
  createSyllabus,
  updateSyllabus,
  removeSyllabus,
};

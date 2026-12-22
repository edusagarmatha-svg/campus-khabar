const pageService = require('../services/pageService');

async function listPublic(req, res) {
  const pages = await pageService.listPages({ includeAll: false });
  res.status(200).json({ data: pages });
}

async function listFooter(req, res) {
  const pages = await pageService.listFooterPages();
  res.status(200).json({ data: pages });
}

async function getBySlug(req, res) {
  const page = await pageService.getPageBySlug(req.params.slug);
  res.status(200).json({ data: page });
}

async function listManaged(req, res) {
  const pages = await pageService.listPages({ includeAll: true });
  res.status(200).json({ data: pages });
}

async function getManagedById(req, res) {
  const page = await pageService.getPageById(req.params.id);
  res.status(200).json({ data: page });
}

async function create(req, res) {
  const page = await pageService.createPage(req.user, req.body);
  res.status(201).json({ data: page });
}

async function update(req, res) {
  const page = await pageService.updatePage(req.user, req.params.id, req.body);
  res.status(200).json({ data: page });
}

async function remove(req, res) {
  await pageService.deletePage(req.params.id);
  res.status(204).send();
}

module.exports = {
  listPublic,
  listFooter,
  getBySlug,
  listManaged,
  getManagedById,
  create,
  update,
  remove,
};

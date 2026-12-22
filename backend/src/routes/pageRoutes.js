const express = require('express');
const { z } = require('zod');

const { validateBody, validateQuery } = require('../middleware/validate');
const { authenticate, optionalAuthenticate, authorize } = require('../middleware/authenticate');
const pageController = require('../controllers/pageController');

const router = express.Router();

const pageStatusSchema = z.enum(['draft', 'published']);

const pageCreateSchema = z.object({
  title: z.string().trim().min(1).max(255),
  slug: z.string().trim().min(1).max(255).optional(),
  excerpt: z.string().trim().max(500).nullable().optional(),
  content: z.any(),
  status: pageStatusSchema.optional(),
  show_in_footer: z.boolean().optional(),
  sort_order: z.coerce.number().int().optional(),
  published_at: z.union([z.null(), z.string()]).optional(),
});

const pageUpdateSchema = pageCreateSchema.partial();

const listQuerySchema = z.object({
  footer: z.enum(['true', 'false']).optional(),
});

// Public reads — guests see only published pages.
router.get('/', optionalAuthenticate, validateQuery(listQuerySchema), (req, res, next) => {
  if (req.query.footer === 'true') return pageController.listFooter(req, res, next);
  return pageController.listPublic(req, res, next);
});
router.get('/:slug', optionalAuthenticate, pageController.getBySlug);

// Staff management — site pages are admin-only content.
router.get('/manage/list', authenticate, authorize('admin'), pageController.listManaged);
router.get('/manage/:id', authenticate, authorize('admin'), pageController.getManagedById);
router.post('/', authenticate, authorize('admin'), validateBody(pageCreateSchema), pageController.create);
router.patch('/:id', authenticate, authorize('admin'), validateBody(pageUpdateSchema), pageController.update);
router.delete('/:id', authenticate, authorize('admin'), pageController.remove);

module.exports = router;

const express = require('express');
const { z } = require('zod');

const { validateBody, validateQuery } = require('../middleware/validate');
const { authenticate, optionalAuthenticate, authorize } = require('../middleware/authenticate');
const programController = require('../controllers/programController');

const router = express.Router();

const durationTypeSchema = z.enum(['semester', 'annual']);
const statusSchema = z.enum(['active', 'phased_out']);

const programSchema = z.object({
  name: z.string().trim().min(1).max(255),
  slug: z.string().trim().min(1).max(160).optional(),
  faculty: z.string().trim().max(120).nullable().optional(),
  code: z.string().trim().max(32).nullable().optional(),
  level: z.string().trim().max(32).nullable().optional(),
  program_type: z.string().trim().max(64).nullable().optional(),
  duration_type: durationTypeSchema.nullable().optional(),
  duration_years: z.number().int().min(1).max(20).nullable().optional(),
  start_date: z.union([z.null(), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).optional(),
  end_date: z.union([z.null(), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).optional(),
  status: statusSchema.optional(),
  sort_order: z.number().int().optional(),
});

const programUpdateSchema = programSchema.partial();

const syllabusSchema = z.object({
  semester_label: z.string().trim().min(1).max(64),
  title: z.string().trim().max(255).nullable().optional(),
  media_id: z.union([z.null(), z.coerce.number().int().positive()]).optional(),
  sort_order: z.number().int().optional(),
});

const syllabusUpdateSchema = syllabusSchema.partial();

const listQuerySchema = z.object({
  all: z.enum(['true', 'false']).optional(),
});

// Public: guests get a short preview; signed-in readers get everything.
router.get('/', optionalAuthenticate, programController.listPublic);
router.get('/:slug', optionalAuthenticate, programController.getPublicBySlug);

// Staff — declared before nothing conflicts because "/:slug" is a single
// segment while the staff paths below are nested under manage/ and syllabi/.
router.get('/manage/list', authenticate, authorize('admin', 'editor'), validateQuery(listQuerySchema), programController.listManaged);
router.get('/manage/:id', authenticate, authorize('admin', 'editor'), programController.getManagedById);
router.post('/', authenticate, authorize('admin'), validateBody(programSchema), programController.create);
router.patch('/:id', authenticate, authorize('admin', 'editor'), validateBody(programUpdateSchema), programController.update);
router.delete('/:id', authenticate, authorize('admin'), programController.remove);

// Syllabi management
router.get('/manage/:id/syllabi', authenticate, authorize('admin', 'editor'), programController.listSyllabi);
router.post('/manage/:id/syllabi', authenticate, authorize('admin', 'editor'), validateBody(syllabusSchema), programController.createSyllabus);
router.patch('/syllabi/:id', authenticate, authorize('admin', 'editor'), validateBody(syllabusUpdateSchema), programController.updateSyllabus);
router.delete('/syllabi/:id', authenticate, authorize('admin', 'editor'), programController.removeSyllabus);

module.exports = router;

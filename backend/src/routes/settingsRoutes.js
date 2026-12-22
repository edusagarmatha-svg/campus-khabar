const express = require('express');
const { z } = require('zod');

const { validateBody } = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/authenticate');
const settingsController = require('../controllers/settingsController');

const router = express.Router();

// Public settings are a fixed whitelist inside the service; admins get the
// full map plus the field definitions used to render the settings form.
router.get('/public', settingsController.getPublic);

router.get('/', authenticate, authorize('admin'), settingsController.getManaged);
router.put(
  '/',
  authenticate,
  authorize('admin'),
  validateBody(z.record(z.string(), z.union([z.string(), z.null()]))),
  settingsController.update,
);

module.exports = router;

const settingsService = require('../services/settingsService');
const { httpError } = require('../utils/errors');

async function getPublic(req, res) {
  const settings = await settingsService.getPublicSettings();
  res.status(200).json({ data: settings });
}

async function getManaged(req, res) {
  const settings = await settingsService.getAllSettings();
  res.status(200).json({ data: settings });
}

async function update(req, res) {
  try {
    const settings = await settingsService.updateSettings(req.body || {});
    res.status(200).json({ data: settings });
  } catch (error) {
    if (error && error.code === 'INVALID_SETTING') {
      throw httpError(400, 'INVALID_SETTING', error.message);
    }
    throw error;
  }
}

module.exports = { getPublic, getManaged, update };

const asyncHandler = require('../utils/asyncHandler');
const { success, created } = require('../utils/apiResponse');
const faqRepository = require('../repositories/faqRepository');

exports.list = asyncHandler(async (req, res) => success(res, await faqRepository.list(req.query)));
exports.create = asyncHandler(async (req, res) => created(res, { id: await faqRepository.create(req.body) }, 'FAQ created'));
exports.update = asyncHandler(async (req, res) => {
  await faqRepository.update(req.params.id, req.body);
  success(res, null, 'FAQ updated');
});
exports.remove = asyncHandler(async (req, res) => {
  await faqRepository.remove(req.params.id);
  success(res, null, 'FAQ deleted');
});

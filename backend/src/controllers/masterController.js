const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const masterRepository = require('../repositories/masterRepository');

exports.roles = asyncHandler(async (req, res) => success(res, await masterRepository.roles()));
exports.categories = asyncHandler(async (req, res) => success(res, await masterRepository.categories()));
exports.subCategories = asyncHandler(async (req, res) => success(res, await masterRepository.subCategories(req.query.categoryId)));
exports.statuses = asyncHandler(async (req, res) => success(res, await masterRepository.statuses()));
exports.priorities = asyncHandler(async (req, res) => success(res, await masterRepository.priorities()));

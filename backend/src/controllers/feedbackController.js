const asyncHandler = require('../utils/asyncHandler');
const { success, created } = require('../utils/apiResponse');
const feedbackRepository = require('../repositories/feedbackRepository');
const ticketService = require('../services/ticketService');

exports.create = asyncHandler(async (req, res) => {
  await ticketService.getTicket(req.body.ticketId, req.user);
  await feedbackRepository.create(req.body);
  created(res, null, 'Feedback submitted');
});

exports.metrics = asyncHandler(async (req, res) => success(res, await feedbackRepository.metrics()));

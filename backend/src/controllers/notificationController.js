const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const notificationService = require('../services/notificationService');

exports.list = asyncHandler(async (req, res) => {
  success(res, await notificationService.listForUser(req.user.employeeId, req.query.unread === 'true'));
});

exports.markRead = asyncHandler(async (req, res) => {
  await notificationService.markRead(req.params.id, req.user.employeeId);
  success(res, null, 'Notification marked read');
});

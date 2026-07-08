const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const dashboardRepository = require('../repositories/dashboardRepository');

exports.myDashboard = asyncHandler(async (req, res) => {
  const filters = {};
  if (req.user.roleName === 'Employee') filters.employeeId = req.user.employeeId;
  if (req.user.roleName === 'HR Executive') filters.assignedTo = req.user.employeeId;
  success(res, await dashboardRepository.metrics(filters));
});

exports.all = asyncHandler(async (req, res) => success(res, await dashboardRepository.metrics()));

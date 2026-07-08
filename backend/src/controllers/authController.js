const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const authService = require('../services/authService');

exports.ssoLogin = asyncHandler(async (req, res) => {
  const result = await authService.ssoLogin(req.body);
  success(res, result, 'Login successful');
});

exports.profileLogin = asyncHandler(async (req, res) => {
  const result = await authService.localProfileLogin(req.body);
  success(res, result, 'Login successful');
});

exports.logout = asyncHandler(async (req, res) => {
  await authService.logout(req.body.refreshToken);
  success(res, null, 'Logout successful');
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.forgotPassword(req.body);
  success(res, result, 'Forgot password request processed');
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const result = await authService.resetPassword(req.body);
  success(res, result, 'Password reset successfully');
});

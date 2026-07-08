const router = require('express').Router();
const controller = require('../controllers/authController');
const validator = require('../validators/authValidator');
const validate = require('../middleware/validate');

router.post('/sso-login', validator.ssoLogin, validate, controller.ssoLogin);
router.post('/profile-login', validator.profileLogin, validate, controller.profileLogin);
router.post('/login', validator.profileLogin, validate, controller.profileLogin);
router.post('/logout', controller.logout);
router.post('/forgot-password', controller.forgotPassword);
router.post('/reset-password', controller.resetPassword);

module.exports = router;

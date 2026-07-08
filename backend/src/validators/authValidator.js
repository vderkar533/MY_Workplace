const { body } = require('express-validator');

exports.ssoLogin = [
  body('email').isEmail(),
  body('password').isString().notEmpty()
];

exports.profileLogin = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isString().notEmpty().withMessage('Password is required')
];

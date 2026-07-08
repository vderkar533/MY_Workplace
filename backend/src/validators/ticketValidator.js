const { body, param } = require('express-validator');

exports.createTicket = [
  body('categoryId').isInt({ min: 1 }),
  body('subCategoryId').isInt({ min: 1 }),
  body('subject').isString().trim().isLength({ min: 3, max: 250 }),
  body('description').optional({ nullable: true }).isString()
];

exports.ticketId = [param('id').isInt({ min: 1 })];

exports.status = [
  param('id').isInt({ min: 1 }),
  body('statusId').isInt({ min: 1 }),
  body('remarks').optional({ nullable: true }).isString()
];

exports.reassign = [
  param('id').isInt({ min: 1 }),
  body('assignedTo').isString().notEmpty(),
  body('remarks').optional({ nullable: true }).isString()
];

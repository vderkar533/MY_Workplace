const router = require('express').Router();
const { body, param } = require('express-validator');
const controller = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.get('/users', authenticate, authorize('HR Manager', 'HR Head', 'Super Admin'), controller.listUsers);
router.get('/employees', authenticate, authorize('HR Executive', 'HR Manager', 'HR Head', 'Super Admin'), controller.listUsers);
router.post('/users', authenticate, authorize('HR Head', 'HR Manager', 'Super Admin'), [
  body('EmployeeID').isString().notEmpty(),
  body('EmployeeName').isString().notEmpty(),
  body('Email').optional({ nullable: true }).isEmail(),
  body('RoleID').isInt({ min: 1 }),
  body('Password').optional().isString()
], validate, controller.createUser);
router.delete('/users/:id', authenticate, authorize('HR Head', 'HR Manager', 'Super Admin'), param('id').isString().notEmpty(), validate, controller.deleteUser);
router.post('/categories', authenticate, authorize('Super Admin'), body('name').isString().notEmpty(), validate, controller.createCategory);
router.patch('/categories/:id', authenticate, authorize('Super Admin'), param('id').isInt(), validate, controller.updateCategory);
router.post('/subcategories', authenticate, authorize('Super Admin'), [
  body('categoryId').isInt({ min: 1 }),
  body('name').isString().notEmpty(),
  body('priorityId').isInt({ min: 1 })
], validate, controller.createSubCategory);
router.put('/workflows', authenticate, authorize('HR Manager', 'HR Head', 'Super Admin'), controller.upsertWorkflow);
router.get('/workflows', authenticate, authorize('HR Manager', 'HR Head', 'Super Admin'), controller.listWorkflows);
router.delete('/workflows/:id', authenticate, authorize('HR Manager', 'HR Head', 'Super Admin'), param('id').isInt(), validate, controller.deleteWorkflow);
router.put('/config', authenticate, authorize('Super Admin'), [body('key').isString().notEmpty(), body('value').isString().notEmpty()], validate, controller.upsertConfig);

module.exports = router;

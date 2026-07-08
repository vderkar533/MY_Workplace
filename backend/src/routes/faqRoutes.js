const router = require('express').Router();
const { body, param } = require('express-validator');
const controller = require('../controllers/faqController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const hrRoles = ['HR Executive', 'HR Manager', 'HR Head', 'Super Admin'];

router.use(authenticate);
router.get('/', controller.list);
router.post('/', authorize(...hrRoles), [
  body('categoryId').isInt({ min: 1 }),
  body('question').isString().notEmpty(),
  body('answer').isString().notEmpty()
], validate, controller.create);
router.patch('/:id', authorize(...hrRoles), param('id').isInt({ min: 1 }), validate, controller.update);
router.delete('/:id', authorize(...hrRoles), param('id').isInt({ min: 1 }), validate, controller.remove);

module.exports = router;

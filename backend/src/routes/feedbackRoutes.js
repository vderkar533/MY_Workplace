const router = require('express').Router();
const { body } = require('express-validator');
const controller = require('../controllers/feedbackController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.use(authenticate);
router.post('/', authorize('Employee'), [
  body('ticketId').isInt({ min: 1 }),
  body('rating').isInt({ min: 1, max: 5 }),
  body('comments').optional({ nullable: true }).isString()
], validate, controller.create);
router.get('/metrics', authorize('HR Manager', 'Super Admin'), controller.metrics);

module.exports = router;

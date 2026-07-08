const router = require('express').Router();
const controller = require('../controllers/notificationController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.get('/', controller.list);
router.patch('/:id/read', controller.markRead);

module.exports = router;

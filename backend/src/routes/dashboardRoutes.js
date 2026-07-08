const router = require('express').Router();
const controller = require('../controllers/dashboardController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.get('/me', controller.myDashboard);
router.get('/all', authorize('HR Manager', 'Super Admin'), controller.all);

module.exports = router;

const router = require('express').Router();
const controller = require('../controllers/reportController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('HR Executive', 'HR Manager', 'HR Head', 'Super Admin'));
router.get('/tickets.xlsx', controller.excel);
router.get('/tickets.pdf', controller.pdf);

module.exports = router;

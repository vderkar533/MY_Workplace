const router = require('express').Router();
const controller = require('../controllers/masterController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.get('/roles', controller.roles);
router.get('/categories', controller.categories);
router.get('/subcategories', controller.subCategories);
router.get('/statuses', controller.statuses);
router.get('/priorities', controller.priorities);

module.exports = router;

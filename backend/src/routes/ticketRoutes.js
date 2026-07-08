const router = require('express').Router();
const controller = require('../controllers/ticketController');
const validator = require('../validators/ticketValidator');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public routes for direct email actions
router.get('/public-close', controller.publicClose);
router.get('/public-rate', controller.publicRate);
router.post('/public-rate-comment', controller.publicRateComment);

router.use(authenticate);
router.post('/', authorize('Employee', 'HR Manager', 'Super Admin'), validator.createTicket, validate, controller.create);
router.get('/', controller.list);
router.get('/:id', validator.ticketId, validate, controller.get);
router.get('/:id/history', validator.ticketId, validate, controller.history);
router.post('/:id/attachments', validator.ticketId, validate, upload.single('file'), controller.upload);
router.patch('/:id/status', authorize('HR Executive', 'HR Manager', 'HR Head', 'Super Admin'), validator.status, validate, controller.updateStatus);
router.patch('/:id/reassign', authorize('HR Manager', 'HR Head', 'Super Admin'), validator.reassign, validate, controller.reassign);
router.patch('/:id/reopen', authorize('Employee'), validator.ticketId, validate, controller.reopen);
router.post('/:id/request-close', authorize('HR Executive', 'HR Manager', 'HR Head', 'Super Admin'), validator.ticketId, validate, controller.requestClose);
router.post('/:id/approve-close', authorize('HR Manager', 'HR Head', 'Super Admin'), validator.ticketId, validate, controller.approveClose);

module.exports = router;

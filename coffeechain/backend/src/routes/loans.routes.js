const router = require('express').Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const ctrl = require('../controllers/loans.controller');
router.post('/disburse', auth, roleGuard('officer'), ctrl.disburse);
router.get('/active', auth, roleGuard('officer'), ctrl.getActive);
module.exports = router;

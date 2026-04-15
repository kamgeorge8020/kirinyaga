const router = require('express').Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const ctrl = require('../controllers/payments.controller');
router.post('/trigger', auth, roleGuard('agent'), ctrl.triggerPayment);
router.get('/farmer-shares', auth, roleGuard('officer','clerk'), ctrl.getFarmerShares);
router.get('/buyer-received', auth, roleGuard('officer'), ctrl.getBuyerPayments);
router.post('/release-all', auth, roleGuard('officer'), ctrl.releaseAll);
module.exports = router;

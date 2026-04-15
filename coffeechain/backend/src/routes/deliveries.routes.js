const router = require('express').Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const ctrl = require('../controllers/deliveries.controller');
router.post('/', auth, roleGuard('clerk'), ctrl.recordDelivery);
router.get('/batch/:batchID', auth, roleGuard('clerk','operator','officer'), ctrl.getByBatch);
router.get('/farmer/:farmerID', auth, roleGuard('clerk','officer','farmer'), ctrl.getByFarmer);
router.post('/:batchID/confirm-receipt', auth, roleGuard('agent'), ctrl.confirmReceipt);
module.exports = router;

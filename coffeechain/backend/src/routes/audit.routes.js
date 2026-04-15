const router = require('express').Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const ctrl = require('../controllers/audit.controller');
router.get('/farmer-trail/:farmerID', auth, roleGuard('farmer','clerk','officer'), ctrl.getFarmerAuditTrail);
router.get('/tax-export', auth, roleGuard('officer'), ctrl.getTaxExport);
router.get('/coop-daily-stats', auth, roleGuard('farmer','clerk'), ctrl.getCoopDailyStats);
module.exports = router;

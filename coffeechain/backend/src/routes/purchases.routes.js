const router = require('express').Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const ctrl = require('../controllers/purchases.controller');
router.get('/available', auth, roleGuard('agent'), ctrl.getAvailable);
router.post('/offer', auth, roleGuard('agent'), ctrl.submitOffer);
router.get('/my', auth, roleGuard('agent'), ctrl.getMyPurchases);
module.exports = router;

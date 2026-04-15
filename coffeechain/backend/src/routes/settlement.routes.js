const router = require('express').Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const ctrl = require('../controllers/settlement.controller');
router.get('/preview', auth, roleGuard('clerk','officer'), ctrl.getPreview);
router.post('/approve', auth, roleGuard('clerk','officer'), ctrl.approve);
module.exports = router;

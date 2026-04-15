const router = require('express').Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const ctrl = require('../controllers/processing.controller');
router.post('/stage', auth, roleGuard('operator'), ctrl.recordStage);
router.get('/history/:batchID', auth, roleGuard('operator','clerk','officer','farmer'), ctrl.getHistory);
module.exports = router;

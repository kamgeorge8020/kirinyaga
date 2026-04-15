const router = require('express').Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const ctrl = require('../controllers/accounts.controller');
router.post('/', auth, roleGuard('officer'), ctrl.registerAccount);
router.get('/', auth, roleGuard('officer'), ctrl.getAll);
module.exports = router;

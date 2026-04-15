const router = require('express').Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const ctrl = require('../controllers/farmers.controller');
router.get('/', auth, roleGuard('clerk','officer'), ctrl.getAll);
router.get('/:farmerID/delivery-history', auth, roleGuard('officer','clerk'), ctrl.getDeliveryHistory);
router.get('/:farmerID', auth, roleGuard('clerk','officer','agent','farmer'), ctrl.getByID);
router.post('/register', auth, roleGuard('clerk'), ctrl.registerFarmer);
module.exports = router;

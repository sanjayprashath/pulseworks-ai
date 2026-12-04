const express = require('express');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { getUsers } = require('../controllers/adminController');

const router = express.Router();

router.use(authenticate, requireAdmin);
router.get('/users', getUsers);

module.exports = router;

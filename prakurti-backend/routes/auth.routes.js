const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/auth.controller.js');
const { protect } = require('../middleware/auth.middleware.js');

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected route example (not required yet, but ready for Phase 7)
router.get('/me', protect, getMe);

module.exports = router;
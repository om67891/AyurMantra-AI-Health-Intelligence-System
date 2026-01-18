const express = require('express');
const router = express.Router();
const {
  createUser,
  getUserByEmail,
  getUserByClientId,
  updateUserById,
  updateUserByClientId
} = require('../controllers/user.controller.js');

// CREATE user
router.post('/', createUser);

// GET user by email
router.get('/email/:email', getUserByEmail);

// GET user by clientId
router.get('/client/:clientId', getUserByClientId);

// NEW: UPDATE user by MongoDB _id
router.put('/:id', updateUserById);

// NEW: UPDATE user by clientId
router.put('/client/:clientId', updateUserByClientId);

module.exports = router;
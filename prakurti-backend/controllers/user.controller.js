const User = require('../models/User.js');
const flattenObject = require('../utils/flattenObject.js');

// Create new user (without authentication)
const createUser = async (req, res) => {
  try {
    const userData = req.body;
    
    // Remove password field if present (for non-auth user creation)
    // This prevents accidental plain text password storage
    if (userData.password) {
      delete userData.password;
    }
    
    // Check if user with email already exists
    if (userData.profile?.email) {
      const existingUser = await User.findOne({ 'profile.email': userData.profile.email });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User with this email already exists'
        });
      }
    }
    
    // Create new user
    const newUser = new User(userData);
    const savedUser = await newUser.save();
    
    res.status(201).json({
      success: true,
      message: 'User created successfully',
      user: savedUser
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating user',
      error: error.message
    });
  }
};

// Get user by email
const getUserByEmail = async (req, res) => {
  try {
    const { email } = req.params;
    
    const user = await User.findOne({ 'profile.email': email.toLowerCase() });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.status(200).json({
      success: true,
      user
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching user',
      error: error.message
    });
  }
};

// Get user by clientId (for localStorage sync)
const getUserByClientId = async (req, res) => {
  try {
    const { clientId } = req.params;
    
    const user = await User.findOne({ clientId });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.status(200).json({
      success: true,
      user
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching user',
      error: error.message
    });
  }
};

// SAFE UPDATE: Update user by MongoDB _id
const updateUserById = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Convert nested object to dot-notation for safe partial updates
    const flattenedData = flattenObject(req.body);
    
    // If no valid fields to update, return early
    if (Object.keys(flattenedData).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid update data provided'
      });
    }
    
    // Remove password field from update data (should only be updated via auth endpoints)
    if (flattenedData.password) {
      delete flattenedData.password;
    }
    
    const updatedUser = await User.findByIdAndUpdate(
      id,
      { $set: flattenedData },
      { new: true, runValidators: true }
    );
    
    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      user: updatedUser
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating user',
      error: error.message
    });
  }
};

// SAFE UPDATE: Update user by clientId (for localStorage sync)
const updateUserByClientId = async (req, res) => {
  try {
    const { clientId } = req.params;
    
    // Convert nested object to dot-notation for safe partial updates
    const flattenedData = flattenObject(req.body);
    
    // If no valid fields to update, return early
    if (Object.keys(flattenedData).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid update data provided'
      });
    }
    
    // Remove password field from update data (should only be updated via auth endpoints)
    if (flattenedData.password) {
      delete flattenedData.password;
    }
    
    const updatedUser = await User.findOneAndUpdate(
      { clientId },
      { $set: flattenedData },
      { new: true, runValidators: true }
    );
    
    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      user: updatedUser
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating user',
      error: error.message
    });
  }
};

module.exports = {
  createUser,
  getUserByEmail,
  getUserByClientId,
  updateUserById,
  updateUserByClientId
};
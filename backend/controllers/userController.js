const bcrypt = require('bcryptjs');
const User = require('../models/userModel');

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll();
    res.json(users);
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private/Admin
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create new user
// @route   POST /api/users
// @access  Private/Admin
const createUser = async (req, res) => {
  try {
    const { employee_id, name, email, password, role, department, position } =
      req.body;

    if (!employee_id || !name || !email || !password || !role) {
      // Added role to required fields
      return res
        .status(400)
        .json({ message: 'Please provide all required fields' });
    }

    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res
        .status(400)
        .json({ message: 'User already exists with this email' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // Create user
    const userId = await User.create({
      employee_id,
      name,
      email,
      password_hash,
      role,
      department,
      position,
    });

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: userId,
        employee_id,
        name,
        email,
        role,
        department,
        position,
      },
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ message: 'Server error during user creation' });
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = async (req, res) => {
  try {
    const { name, email, role, department, position } = req.body;

    // Check if email is already taken by another user
    if (email) {
      const existingUser = await User.findByEmail(email);
      if (existingUser && existingUser.id !== parseInt(req.params.id)) {
        return res.status(400).json({ message: 'Email already taken' });
      }
    }

    const updated = await User.update(req.params.id, {
      name,
      email,
      role,
      department,
      position,
    });

    if (updated) {
      const user = await User.findById(req.params.id);
      res.json({ message: 'User updated successfully', user });
    } else {
      res.status(400).json({ message: 'Failed to update user' });
    }
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const deleted = await User.delete(req.params.id);
    if (deleted) {
      res.json({ message: 'User deleted successfully' });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update user fingerprint
// @route   PUT /api/users/:id/fingerprint
// @access  Private/Admin
const updateFingerprint = async (req, res) => {
  try {
    const { fingerprint_template } = req.body;

    if (!fingerprint_template) {
      return res
        .status(400)
        .json({ message: 'Fingerprint template is required' });
    }

    const updated = await User.updateFingerprint(
      req.params.id,
      fingerprint_template
    );

    if (updated) {
      res.json({ message: 'Fingerprint updated successfully' });
    } else {
      res.status(400).json({ message: 'Failed to update fingerprint' });
    }
  } catch (error) {
    console.error('Update fingerprint error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  updateFingerprint,
};

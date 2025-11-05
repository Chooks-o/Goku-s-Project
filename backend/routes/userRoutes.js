const express = require('express');
const { 
  getAllUsers, 
  getUserById, 
  createUser, 
  updateUser, 
  deleteUser,
  updateFingerprint 
} = require('../controllers/userController');
const { protect, admin } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect); // All routes protected

router.get('/', admin, getAllUsers);
router.get('/:id', admin, getUserById);
router.post('/', admin, createUser);
router.put('/:id', admin, updateUser);
router.delete('/:id', admin, deleteUser);
router.put('/:id/fingerprint', admin, updateFingerprint);

module.exports = router;
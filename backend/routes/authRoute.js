const express = require("express");
const { registerUser, loginUser, getUsers, updateUser, deleteUser, forgotPassword, resetPassword } = require("../controllers/authController");
const {verifyToken, isAdmin} = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);
router.get("/users", verifyToken, isAdmin, getUsers);
router.put("/users/:id", verifyToken, isAdmin, updateUser);
router.delete("/users/:id", verifyToken, isAdmin, deleteUser);

module.exports = router;
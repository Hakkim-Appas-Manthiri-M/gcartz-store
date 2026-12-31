const express = require("express");

const {
  register,
  login,
  googleLogin,
  logout,
  getCurrentUser,
  updatePassword,
} = require("../controllers/authController");

const {
  registerValidation,
  loginValidation,
  updatePasswordValidation,
} = require("../middleware/authValidation");

const validateRequest = require("../middleware/validationMiddleware");

const {
  protect,
  optionalAuth,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
  "/register",
  registerValidation,
  validateRequest,
  register
);

router.post(
  "/login",
  loginValidation,
  validateRequest,
  login
);

router.post("/google", googleLogin);

router.post("/logout", logout);

router.get("/me", optionalAuth, getCurrentUser);

router.put(
  "/password",
  protect,
  updatePasswordValidation,
  validateRequest,
  updatePassword
);

module.exports = router;
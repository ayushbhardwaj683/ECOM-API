
const express = require("express")
const { body } = require("express-validator")
const {
    register,
    login,
    getMe,
    forgotPassword,
    resetPassword,
    verifyEmail,
} = require("../controllers/authController")
const { protect } = require("../middleware/authMiddleware")
const validate = require("../middleware/validateMiddleware")

const router = express.Router()

// Validation rules
const registerValidation = [
    body("name").trim().isLength({ min: 2, max: 50 }).withMessage("Name must be between 2 and 50 characters"),
    body("email").isEmail().normalizeEmail().withMessage("Please enter a valid email"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
]

const loginValidation = [
    body("email").isEmail().normalizeEmail().withMessage("Please enter a valid email"),
    body("password").notEmpty().withMessage("Password is required"),
]

const forgotPasswordValidation = [
    body("email").isEmail().normalizeEmail().withMessage("Please enter a valid email"),
]

const resetPasswordValidation = [
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
]

// Routes
router.post("/register", registerValidation, validate, register)
router.post("/login", loginValidation, validate, login)
router.get("/me", protect, getMe)
router.post("/forgot-password", forgotPasswordValidation, validate, forgotPassword)
router.put("/reset-password/:token", resetPasswordValidation, validate, resetPassword)
router.get("/verify-email/:token", verifyEmail)

module.exports = router

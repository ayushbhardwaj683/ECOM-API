


const express = require("express")
const { body } = require("express-validator")
const {
    getCoupons,
    getCoupon,
    createCoupon,
    updateCoupon,
    deleteCoupon,
    applyCoupon,
    validateCoupon,
} = require("../controllers/couponController")
const { protect, admin } = require("../middleware/authMiddleware")
const validate = require("../middleware/validateMiddleware")

const router = express.Router()

// Validation rules
const couponValidation = [
    body("code").trim().isLength({ min: 3, max: 20 }).withMessage("Coupon code must be between 3 and 20 characters"),
    body("discountType").isIn(["percentage", "fixed"]).withMessage("Discount type must be percentage or fixed"),
    body("discountValue").isFloat({ min: 0 }).withMessage("Discount value must be a positive number"),
    body("validFrom").isISO8601().withMessage("Valid from date is required"),
    body("validUntil").isISO8601().withMessage("Valid until date is required"),
    body("minOrderAmount").optional().isFloat({ min: 0 }).withMessage("Minimum order amount must be a positive number"),
    body("maxDiscount").optional().isFloat({ min: 0 }).withMessage("Max discount must be a positive number"),
    body("usageLimit").optional().isInt({ min: 1 }).withMessage("Usage limit must be at least 1"),
    body("usagePerUser").optional().isInt({ min: 1 }).withMessage("Usage per user must be at least 1"),
]

// Public routes
router.post("/validate", protect, validateCoupon)
router.post("/apply", protect, applyCoupon)

// Admin routes
router.get("/", protect, admin, getCoupons)
router.get("/:id", protect, admin, getCoupon)
router.post("/", protect, admin, couponValidation, validate, createCoupon)
router.put("/:id", protect, admin, couponValidation, validate, updateCoupon)
router.delete("/:id", protect, admin, deleteCoupon)

module.exports = router

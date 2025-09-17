const express = require("express")
const { body } = require("express-validator")
const {
    getCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    applyCouponToCart,
    removeCouponFromCart,
} = require("../controllers/cartController")
const { protect } = require("../middleware/authMiddleware")
const validate = require("../middleware/validateMiddleware")

const router = express.Router()

// Validation rules
const addToCartValidation = [
    body("productId").isMongoId().withMessage("Valid product ID is required"),
    body("quantity").isInt({ min: 1 }).withMessage("Quantity must be at least 1"),
]

const updateCartValidation = [body("quantity").isInt({ min: 1 }).withMessage("Quantity must be at least 1")]

// All routes are protected
router.get("/", protect, getCart)
router.post("/add", protect, addToCartValidation, validate, addToCart)
router.put("/update", protect, updateCartValidation, validate, updateCartItem)
router.delete("/remove/:productId", protect, removeFromCart)
router.delete("/clear", protect, clearCart)
router.post("/apply-coupon", protect, applyCouponToCart)
router.delete("/remove-coupon", protect, removeCouponFromCart)

module.exports = router


const express = require("express")
const { body } = require("express-validator")
const {
  createOrder,
  getOrderById,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  cancelOrder,
} = require("../controllers/orderController")
const { protect, admin } = require("../middleware/authMiddleware")
const validate = require("../middleware/validateMiddleware")

const router = express.Router()

// Validation rules (direct orders only)
const orderValidation = [
  // orderItems is optional because we can also take from cart
  body("shippingAddress.street").notEmpty().withMessage("Street address is required"),
  body("shippingAddress.city").notEmpty().withMessage("City is required"),
  body("shippingAddress.state").notEmpty().withMessage("State is required"),
  body("shippingAddress.country").notEmpty().withMessage("Country is required"),
  body("shippingAddress.zipCode").notEmpty().withMessage("Zip code is required"),
]

// User routes
router.post("/", protect, orderValidation, validate, createOrder)
router.get("/myorders", protect, getMyOrders)
router.get("/:id", protect, getOrderById)
router.put("/:id/cancel", protect, cancelOrder)

// Admin routes
router.get("/", protect, admin, getAllOrders)
router.put("/:id/status", protect, admin, updateOrderStatus)

module.exports = router

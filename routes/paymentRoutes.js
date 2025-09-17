const express = require("express")
const {
  createPaymentIntent,
  createRazorpayOrder,
  verifyPayment,
  getPaymentHistory,
  processRefund,
} = require("../controllers/paymentController")
const { protect, admin } = require("../middlewares/authMiddleware")

const router = express.Router()

// User routes
router.post("/create-intent", protect, createPaymentIntent)
router.post("/create-razorpay-order", protect, createRazorpayOrder)
router.post("/verify", protect, verifyPayment)
router.get("/history", protect, getPaymentHistory)

// Admin routes
router.post("/refund/:id", protect, admin, processRefund)

module.exports = router

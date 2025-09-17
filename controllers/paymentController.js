const Payment = require("../models/Payment")
const Order = require("../models/Order")
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY)
const Razorpay = require("razorpay")

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
})

// @desc    Create Stripe payment intent
// @route   POST /api/payments/stripe/create-intent
// @access  Private
const createStripePaymentIntent = async (req, res) => {
  try {
    const { amount, currency = "inr", orderId } = req.body

    // Verify order exists and belongs to user
    const order = await Order.findById(orderId)
    if (!order || order.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      })
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to paise
      currency,
      metadata: {
        orderId,
        userId: req.user._id.toString(),
      },
    })

    // Save payment record
    const payment = await Payment.create({
      user: req.user._id,
      order: orderId,
      paymentMethod: "stripe",
      amount,
      currency,
      paymentIntentId: paymentIntent.id,
      status: "pending",
    })

    res.json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        paymentId: payment._id,
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Create Razorpay order
// @route   POST /api/payments/razorpay/create-order
// @access  Private
const createRazorpayOrder = async (req, res) => {
  try {
    const { amount, currency = "INR", orderId } = req.body

    // Verify order exists and belongs to user
    const order = await Order.findById(orderId)
    if (!order || order.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      })
    }

    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(amount * 100), // Convert to paise
      currency,
      receipt: `order_${orderId}`,
      notes: {
        orderId,
        userId: req.user._id.toString(),
      },
    })

    // Save payment record
    const payment = await Payment.create({
      user: req.user._id,
      order: orderId,
      paymentMethod: "razorpay",
      amount,
      currency,
      razorpayOrderId: razorpayOrder.id,
      status: "pending",
    })

    res.json({
      success: true,
      data: {
        orderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        paymentId: payment._id,
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Verify Stripe payment
// @route   POST /api/payments/stripe/verify
// @access  Private
const verifyStripePayment = async (req, res) => {
  try {
    const { paymentIntentId, paymentId } = req.body

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)
    const payment = await Payment.findById(paymentId)

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment record not found",
      })
    }

    if (paymentIntent.status === "succeeded") {
      payment.status = "completed"
      payment.transactionId = paymentIntent.id
      payment.paidAt = new Date()
      await payment.save()

      // Update order payment status
      await Order.findByIdAndUpdate(payment.order, {
        isPaid: true,
        paidAt: new Date(),
        paymentResult: {
          id: paymentIntent.id,
          status: paymentIntent.status,
          update_time: new Date(),
          email_address: req.user.email,
        },
      })

      res.json({
        success: true,
        message: "Payment verified successfully",
        data: payment,
      })
    } else {
      payment.status = "failed"
      await payment.save()

      res.status(400).json({
        success: false,
        message: "Payment verification failed",
      })
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Verify Razorpay payment
// @route   POST /api/payments/razorpay/verify
// @access  Private
const verifyRazorpayPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, paymentId } = req.body

    const payment = await Payment.findById(paymentId)
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment record not found",
      })
    }

    // Verify signature
    const crypto = require("crypto")
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex")

    if (expectedSignature === razorpay_signature) {
      payment.status = "completed"
      payment.transactionId = razorpay_payment_id
      payment.razorpayPaymentId = razorpay_payment_id
      payment.paidAt = new Date()
      await payment.save()

      // Update order payment status
      await Order.findByIdAndUpdate(payment.order, {
        isPaid: true,
        paidAt: new Date(),
        paymentResult: {
          id: razorpay_payment_id,
          status: "completed",
          update_time: new Date(),
          email_address: req.user.email,
        },
      })

      res.json({
        success: true,
        message: "Payment verified successfully",
        data: payment,
      })
    } else {
      payment.status = "failed"
      await payment.save()

      res.status(400).json({
        success: false,
        message: "Payment verification failed",
      })
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Get payment details
// @route   GET /api/payments/:id
// @access  Private
const getPayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id).populate("user", "name email").populate("order")

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      })
    }

    // Check if user owns this payment or is admin
    if (payment.user._id.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this payment",
      })
    }

    res.json({
      success: true,
      data: payment,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Get user payments
// @route   GET /api/payments/user/history
// @access  Private
const getUserPayments = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query

    const query = { user: req.user._id }
    if (status) {
      query.status = status
    }

    const payments = await Payment.find(query)
      .populate("order", "orderItems totalPrice")
      .sort("-createdAt")
      .limit(limit * 1)
      .skip((page - 1) * limit)

    const total = await Payment.countDocuments(query)

    res.json({
      success: true,
      count: payments.length,
      total,
      page: Number.parseInt(page),
      pages: Math.ceil(total / limit),
      data: payments,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Process refund
// @route   POST /api/payments/:id/refund
// @access  Private/Admin
const processRefund = async (req, res) => {
  try {
    const { amount, reason } = req.body
    const payment = await Payment.findById(req.params.id)

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      })
    }

    if (payment.status !== "completed") {
      return res.status(400).json({
        success: false,
        message: "Cannot refund incomplete payment",
      })
    }

    let refund
    if (payment.paymentMethod === "stripe") {
      refund = await stripe.refunds.create({
        payment_intent: payment.paymentIntentId,
        amount: Math.round(amount * 100),
      })
    } else if (payment.paymentMethod === "razorpay") {
      refund = await razorpay.payments.refund(payment.razorpayPaymentId, {
        amount: Math.round(amount * 100),
      })
    }

    payment.status = "refunded"
    payment.refundAmount = amount
    payment.refundReason = reason
    payment.refundedAt = new Date()
    payment.refundId = refund.id
    await payment.save()

    res.json({
      success: true,
      message: "Refund processed successfully",
      data: payment,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

module.exports = {
  createStripePaymentIntent,
  createRazorpayOrder,
  verifyStripePayment,
  verifyRazorpayPayment,
  getPayment,
  getUserPayments,
  processRefund,
}

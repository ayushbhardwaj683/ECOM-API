

const Order = require("../models/Order")
const Cart = require("../models/Cart")
const Product = require("../models/Product")

// @desc    Create new order (from cart or directly from products)
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
  try {
    let { orderItems, shippingAddress, paymentMethod } = req.body

    // If no orderItems are sent in body, pull from cart
    if (!orderItems || orderItems.length === 0) {
      const cart = await Cart.findOne({ user: req.user._id }).populate("items.product")
      if (!cart || cart.items.length === 0) {
        return res.status(400).json({
          success: false,
          message: "No items in cart to place order",
        })
      }

      // Map cart items into orderItems
      orderItems = cart.items.map((item) => ({
        product: item.product._id,
        name: item.product.name,
        quantity: item.quantity,
        price: item.price,
      }))
    }

    // Calculate prices
    const itemsPrice = orderItems.reduce((acc, item) => acc + item.price * item.quantity, 0)
    const taxPrice = (0.1 * itemsPrice).toFixed(2) // Example: 10% tax
    const shippingPrice = itemsPrice > 1000 ? 0 : 100 // Free shipping if >1000
    const totalPrice = (itemsPrice + Number(taxPrice) + shippingPrice).toFixed(2)

    // Create order
    const order = new Order({
      user: req.user._id,
      orderItems,
      shippingAddress,
      paymentMethod: paymentMethod || "cod", // default COD if not given
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice,
    })

    const createdOrder = await order.save()

    // Clear cart after order is placed
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] })

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order: createdOrder,
    })
  } catch (error) {
    console.error("Create Order Error:", error.message)
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate("user", "name email")
    if (order) {
      res.json({ success: true, order })
    } else {
      res.status(404).json({ success: false, message: "Order not found" })
    }
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error: error.message })
  }
}

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
    res.json({ success: true, orders })
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error: error.message })
  }
}

// @desc    Get all orders (admin only)
// @route   GET /api/orders
// @access  Admin
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate("user", "id name email")
    res.json({ success: true, orders })
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error: error.message })
  }
}

// @desc    Update order status (admin)
// @route   PUT /api/orders/:id/status
// @access  Admin
const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)

    if (order) {
      order.status = req.body.status || order.status
      const updatedOrder = await order.save()
      res.json({ success: true, order: updatedOrder })
    } else {
      res.status(404).json({ success: false, message: "Order not found" })
    }
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error: error.message })
  }
}

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)

    if (order) {
      if (order.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: "Not authorized to cancel this order" })
      }
      order.status = "Cancelled"
      const cancelledOrder = await order.save()
      res.json({ success: true, order: cancelledOrder })
    } else {
      res.status(404).json({ success: false, message: "Order not found" })
    }
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error: error.message })
  }
}

module.exports = {
  createOrder,
  getOrderById,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  cancelOrder,
}

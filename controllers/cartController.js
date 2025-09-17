

const Cart = require("../models/Cart")
const Product = require("../models/Product")

// Helper: recalc totals (kept internal, reused across handlers)
const recalcTotals = (cart) => {
  let totalAmount = 0
  let totalItems = 0
  cart.items.forEach((item) => {
    if (item.product) {
      totalAmount += item.product.price * item.quantity
      totalItems += item.quantity
    }
  })
  cart.totalAmount = totalAmount
  cart.totalItems = totalItems
}

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate(
      "items.product",
      "name price images stock isActive"
    )

    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] })
    }

    // Filter out inactive products
    cart.items = cart.items.filter((item) => item.product && item.product.isActive)

    // Calculate totals
    recalcTotals(cart)
    await cart.save()

    res.json({
      success: true,
      data: cart,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Add item to cart
// @route   POST /api/cart/add
// @access  Private
// const addToCart = async (req, res) => {
//   try {
//     const { productId, quantity = 1 } = req.body

//     // Check if product exists and is active
//     const product = await Product.findById(productId)
//     if (!product || !product.isActive) {
//       return res.status(404).json({
//         success: false,
//         message: "Product not found",
//       })
//     }

//     // Check stock availability
//     if (product.stock < quantity) {
//       return res.status(400).json({
//         success: false,
//         message: "Insufficient stock",
//       })
//     }

//     let cart = await Cart.findOne({ user: req.user._id })

//     if (!cart) {
//       cart = await Cart.create({ user: req.user._id, items: [] })
//     }

//     // Check if item already exists in cart
//     const existingItemIndex = cart.items.findIndex((item) => item.product.toString() === productId)

//     if (existingItemIndex > -1) {
//       // Update quantity
//       const newQuantity = cart.items[existingItemIndex].quantity + quantity

//       if (product.stock < newQuantity) {
//         return res.status(400).json({
//           success: false,
//           message: "Insufficient stock",
//         })
//       }

//       cart.items[existingItemIndex].quantity = newQuantity
//     } else {
//       // Add new item
//       cart.items.push({ product: productId, quantity })
//     }

//     await cart.save()
//     await cart.populate("items.product", "name price images stock isActive")

//     // Recalculate totals and save
//     recalcTotals(cart)
//     await cart.save()

//     res.json({
//       success: true,
//       message: "Item added to cart",
//       data: cart,
//     })
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: "Server Error",
//       error: error.message,
//     })
//   }
// }
// @desc    Add item to cart
// @route   POST /api/cart/add
// @access  Private
const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body

    // Check if product exists and is active
    const product = await Product.findById(productId)
    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      })
    }

    // Check stock availability
    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: "Insufficient stock",
      })
    }

    let cart = await Cart.findOne({ user: req.user._id })

    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] })
    }

    // Check if item already exists in cart
    const existingItemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    )

    if (existingItemIndex > -1) {
      // Update quantity
      const newQuantity = cart.items[existingItemIndex].quantity + quantity

      if (product.stock < newQuantity) {
        return res.status(400).json({
          success: false,
          message: "Insufficient stock",
        })
      }

      cart.items[existingItemIndex].quantity = newQuantity
    } else {
      // Add new item with product price
      cart.items.push({
        product: productId,
        quantity,
        price: product.price, 
      })
    }

    await cart.save()
    await cart.populate("items.product", "name price images stock isActive")

    // Recalculate totals and save
    recalcTotals(cart)
    await cart.save()

    res.json({
      success: true,
      message: "Item added to cart",
      data: cart,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}


// @desc    Update cart item quantity
// @route   PUT /api/cart/item/:itemId    (or fallback to using productId in body)
// @access  Private
const updateCartItem = async (req, res) => {
  try {
    const { productId, quantity } = req.body
    const itemId = req.params.itemId

    if (quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be greater than 0",
      })
    }

    const cart = await Cart.findOne({ user: req.user._id })
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      })
    }

    let itemIndex = -1
    let product = null

    if (itemId) {
      // Find item by subdocument _id
      itemIndex = cart.items.findIndex((item) => item._id.toString() === itemId)
      if (itemIndex === -1) {
        return res.status(404).json({
          success: false,
          message: "Item not found in cart",
        })
      }
      product = await Product.findById(cart.items[itemIndex].product)
    } else {
      // Fallback: use productId from body
      if (!productId) {
        return res.status(400).json({
          success: false,
          message: "Missing productId or itemId",
        })
      }
      product = await Product.findById(productId)
      if (!product || !product.isActive) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        })
      }
      if (product.stock < quantity) {
        return res.status(400).json({
          success: false,
          message: "Insufficient stock",
        })
      }
      itemIndex = cart.items.findIndex((item) => item.product.toString() === productId)
      if (itemIndex === -1) {
        return res.status(404).json({
          success: false,
          message: "Item not found in cart",
        })
      }
    }

    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      })
    }

    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: "Insufficient stock",
      })
    }

    cart.items[itemIndex].quantity = quantity
    await cart.save()
    await cart.populate("items.product", "name price images stock isActive")

    // Recalculate totals and save
    recalcTotals(cart)
    await cart.save()

    res.json({
      success: true,
      message: "Cart updated successfully",
      data: cart,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Remove item from cart
// @route   DELETE /api/cart/item/:itemId   (or fallback to /remove/:productId)
// @access  Private
const removeFromCart = async (req, res) => {
  try {
    // Support both: itemId (subdoc _id) or productId (product reference)
    const itemId = req.params.itemId
    const productId = req.params.productId // in case route uses /remove/:productId

    const cart = await Cart.findOne({ user: req.user._id })
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      })
    }

    if (itemId) {
      cart.items = cart.items.filter((item) => item._id.toString() !== itemId)
    } else if (productId) {
      cart.items = cart.items.filter((item) => item.product.toString() !== productId)
    } else {
      return res.status(400).json({
        success: false,
        message: "Missing itemId or productId",
      })
    }

    await cart.populate("items.product", "name price images stock isActive")

    // Recalculate totals and save
    recalcTotals(cart)
    await cart.save()

    res.json({
      success: true,
      message: "Item removed from cart",
      data: cart,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Clear cart
// @route   DELETE /api/cart/clear
// @access  Private
const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id })
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      })
    }

    cart.items = []
    cart.totalAmount = 0
    cart.totalItems = 0
    cart.coupon = undefined // if coupon field exists, clear it as well
    await cart.save()

    res.json({
      success: true,
      message: "Cart cleared successfully",
      data: cart,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

/*
  Placeholder coupon handlers:
  - These were added so routes that import these handlers don't crash.
  - Implement real coupon validation/discount logic later using your Coupon model.
*/

// @desc    Apply coupon to cart (NOT IMPLEMENTED: placeholder)
const applyCouponToCart = async (req, res) => {
  try {
    // Simple placeholder response — implement coupon lookup/validation here
    return res.status(501).json({
      success: false,
      message:
        "applyCouponToCart not implemented yet. Add coupon validation & discount logic in controllers/cartController.js",
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Remove coupon from cart (best-effort)
const removeCouponFromCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id })
    if (!cart) {
      return res.status(404).json({ success: false, message: "Cart not found" })
    }

    if (!cart.coupon) {
      return res.status(400).json({ success: false, message: "No coupon applied" })
    }

    cart.coupon = undefined
    await cart.populate("items.product", "name price images stock isActive")
    recalcTotals(cart)
    await cart.save()

    res.json({ success: true, message: "Coupon removed from cart", data: cart })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  applyCouponToCart, // newly added placeholder
  removeCouponFromCart, // newly added
}

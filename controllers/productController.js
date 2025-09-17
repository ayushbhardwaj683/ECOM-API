



const Product = require("../models/Product")
const Review = require("../models/Review")

// helper to get user id in either form (mongoose doc ._id or .id)
const getUserId = (req) => {
  if (!req || !req.user) return null
  if (req.user._id) return req.user._id.toString()
  if (req.user.id) return req.user.id.toString()
  return null
}

// @desc    Get all products
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    const page = Number.parseInt(req.query.page) || 1
    const limit = Number.parseInt(req.query.limit) || 12
    const skip = (page - 1) * limit

    // Build query
    const query = { isActive: true }

    // Search
    if (req.query.search) {
      query.$text = { $search: req.query.search }
    }

    // Category filter
    if (req.query.category) {
      query.category = req.query.category
    }

    // Brand filter
    if (req.query.brand) {
      query.brand = req.query.brand
    }

    // Price range filter
    if (req.query.minPrice || req.query.maxPrice) {
      query.price = {}
      if (req.query.minPrice) query.price.$gte = Number.parseFloat(req.query.minPrice)
      if (req.query.maxPrice) query.price.$lte = Number.parseFloat(req.query.maxPrice)
    }

    // Rating filter
    if (req.query.minRating) {
      query.ratings = { $gte: Number.parseFloat(req.query.minRating) }
    }

    // Sort
    const sort = {}
    if (req.query.sort) {
      switch (req.query.sort) {
        case "price_asc":
          sort.price = 1
          break
        case "price_desc":
          sort.price = -1
          break
        case "rating":
          sort.ratings = -1
          break
        case "newest":
          sort.createdAt = -1
          break
        default:
          sort.createdAt = -1
      }
    } else {
      sort.createdAt = -1
    }

    const products = await Product.find(query)
      .populate("category", "name")
      .populate("brand", "name")
      .populate("seller", "name")
      .sort(sort)
      .skip(skip)
      .limit(limit)

    const total = await Product.countDocuments(query)

    res.json({
      success: true,
      products,
      pagination: {
        page,
        pages: Math.ceil(total / limit),
        total,
      },
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
const getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("category", "name")
      .populate("brand", "name")
      .populate("seller", "name email")

    if (!product) {
      return res.status(404).json({ message: "Product not found" })
    }

    res.json({
      success: true,
      product,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// @desc    Create product
// @route   POST /api/products
// @access  Private/Seller
const createProduct = async (req, res) => {
  try {
    const sellerId = getUserId(req)
    const product = await Product.create({
      ...req.body,
      seller: sellerId,
    })

    res.status(201).json({
      success: true,
      product,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Seller
const updateProduct = async (req, res) => {
  try {
    let product = await Product.findById(req.params.id)

    if (!product) {
      return res.status(404).json({ message: "Product not found" })
    }

    // Check if user owns the product or is admin
    const userId = getUserId(req)
    if (product.seller.toString() !== userId && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to update this product" })
    }

    product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })

    res.json({
      success: true,
      product,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Seller
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)

    if (!product) {
      return res.status(404).json({ message: "Product not found" })
    }

    // Check if user owns the product or is admin
    const userId = getUserId(req)
    if (product.seller.toString() !== userId && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to delete this product" })
    }

    await product.deleteOne()

    res.json({
      success: true,
      message: "Product removed",
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// @desc    Get featured products
// @route   GET /api/products/featured
// @access  Public
const getFeaturedProducts = async (req, res) => {
  try {
    const products = await Product.find({ isFeatured: true, isActive: true })
      .populate("category", "name")
      .populate("brand", "name")
      .limit(8)
      .sort({ createdAt: -1 })

    res.json({
      success: true,
      products,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// @desc    Get top rated products
// @route   GET /api/products/top-rated
// @access  Public
const getTopRatedProducts = async (req, res) => {
  try {
    const products = await Product.find({ isActive: true })
      .populate("category", "name")
      .populate("brand", "name")
      .sort({ ratings: -1, numOfReviews: -1 })
      .limit(8)

    res.json({
      success: true,
      products,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// @desc    Update product stock
// @route   PUT /api/products/:id/stock
// @access  Private/Seller
const updateStock = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)

    if (!product) {
      return res.status(404).json({ message: "Product not found" })
    }

    // Check if user owns the product or is admin
    const userId = getUserId(req)
    if (product.seller.toString() !== userId && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to update this product" })
    }

    product.stock = req.body.stock
    await product.save()

    res.json({
      success: true,
      message: "Stock updated successfully",
      stock: product.stock,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getFeaturedProducts,
  getTopRatedProducts,
  updateStock,
}

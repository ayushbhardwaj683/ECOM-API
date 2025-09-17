




const Review = require("../models/Review")
const Product = require("../models/Product")
const Order = require("../models/Order")

// @desc    Get reviews for a product
// @route   GET /api/reviews/product/:productId
// @access  Public
const getProductReviews = async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = "-createdAt" } = req.query

    const reviews = await Review.find({
      product: req.params.productId,
      isApproved: true,
    })
      .populate("user", "name")
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)

    const total = await Review.countDocuments({
      product: req.params.productId,
      isApproved: true,
    })

    // Calculate rating statistics
    const ratingStats = await Review.aggregate([
      { $match: { product: req.params.productId, isApproved: true } },
      {
        $group: {
          _id: "$rating",
          count: { $sum: 1 },
        },
      },
    ])

    const averageRating = await Review.aggregate([
      { $match: { product: req.params.productId, isApproved: true } },
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ])

    res.json({
      success: true,
      count: reviews.length,
      total,
      page: Number.parseInt(page),
      pages: Math.ceil(total / limit),
      data: reviews,
      ratingStats,
      averageRating: averageRating[0] || { averageRating: 0, totalReviews: 0 },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Add review
// @route   POST /api/reviews
// @access  Private
const addReview = async (req, res) => {
  try {
    const { product, rating, comment } = req.body

    // Check if product exists
    const productExists = await Product.findById(product)
    if (!productExists) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      })
    }

    // Check if user has purchased this product
    const hasPurchased = await Order.findOne({
      user: req.user._id,
      "items.product": product,
      status: "delivered",
    })

    if (!hasPurchased) {
      return res.status(400).json({
        success: false,
        message: "You can only review products you have purchased",
      })
    }

    // Check if user has already reviewed this product
    const existingReview = await Review.findOne({
      user: req.user._id,
      product,
    })

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this product",
      })
    }

    const review = await Review.create({
      user: req.user._id,
      product,
      rating,
      comment,
    })

    await review.populate("user", "name")

    // Update product average rating
    await updateProductRating(product)

    res.status(201).json({
      success: true,
      message: "Review added successfully",
      data: review,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private
const updateReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id)

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      })
    }

    // Check if user owns this review
    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this review",
      })
    }

    const updatedReview = await Review.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate("user", "name")

    // Update product average rating
    await updateProductRating(review.product)

    res.json({
      success: true,
      message: "Review updated successfully",
      data: updatedReview,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id)

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      })
    }

    // Check if user owns this review or is admin
    if (review.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this review",
      })
    }

    const productId = review.product
    await Review.findByIdAndDelete(req.params.id)

    // Update product average rating
    await updateProductRating(productId)

    res.json({
      success: true,
      message: "Review deleted successfully",
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Get user reviews
// @route   GET /api/reviews/user
// @access  Private
const getUserReviews = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query

    const reviews = await Review.find({ user: req.user._id })
      .populate("product", "name images")
      .sort("-createdAt")
      .limit(limit * 1)
      .skip((page - 1) * limit)

    const total = await Review.countDocuments({ user: req.user._id })

    res.json({
      success: true,
      count: reviews.length,
      total,
      page: Number.parseInt(page),
      pages: Math.ceil(total / limit),
      data: reviews,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Approve/Reject review (Admin)
// @route   PUT /api/reviews/:id/approve
// @access  Private/Admin
const approveReview = async (req, res) => {
  try {
    const { isApproved } = req.body

    const review = await Review.findByIdAndUpdate(req.params.id, { isApproved }, { new: true })
      .populate("user", "name")
      .populate("product", "name")

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      })
    }

    // Update product average rating
    await updateProductRating(review.product._id)

    res.json({
      success: true,
      message: `Review ${isApproved ? "approved" : "rejected"} successfully`,
      data: review,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// Helper function to update product rating
const updateProductRating = async (productId) => {
  try {
    const stats = await Review.aggregate([
      { $match: { product: productId, isApproved: true } },
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ])

    if (stats.length > 0) {
      await Product.findByIdAndUpdate(productId, {
        averageRating: Math.round(stats[0].averageRating * 10) / 10,
        totalReviews: stats[0].totalReviews,
      })
    } else {
      await Product.findByIdAndUpdate(productId, {
        averageRating: 0,
        totalReviews: 0,
      })
    }
  } catch (error) {
    console.error("Error updating product rating:", error)
  }
}

module.exports = {
  getProductReviews,
  addReview,
  updateReview,
  deleteReview,
  getUserReviews,
  approveReview,
}

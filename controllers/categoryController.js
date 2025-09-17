const Category = require("../models/Category")
const Product = require("../models/Product")

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).populate("parent")
    res.json({
      success: true,
      count: categories.length,
      data: categories,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Get single category
// @route   GET /api/categories/:id
// @access  Public
const getCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id).populate("parent")

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      })
    }

    res.json({
      success: true,
      data: category,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Create category
// @route   POST /api/categories
// @access  Private/Admin
const createCategory = async (req, res) => {
  try {
    const { name, description, parent, image } = req.body

    // Check if category already exists
    const existingCategory = await Category.findOne({ name })
    if (existingCategory) {
      return res.status(400).json({
        success: false,
        message: "Category already exists",
      })
    }

    const category = await Category.create({
      name,
      description,
      parent,
      image,
      createdBy: req.user._id,
    })

    res.status(201).json({
      success: true,
      data: category,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private/Admin
const updateCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id)

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      })
    }

    const updatedCategory = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })

    res.json({
      success: true,
      data: updatedCategory,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id)

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      })
    }

    // Check if category has products
    const productsCount = await Product.countDocuments({ category: req.params.id })
    if (productsCount > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete category with existing products",
      })
    }

    await Category.findByIdAndDelete(req.params.id)

    res.json({
      success: true,
      message: "Category deleted successfully",
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Get products by category
// @route   GET /api/categories/:id/products
// @access  Public
const getProductsByCategory = async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = "-createdAt" } = req.query

    const products = await Product.find({
      category: req.params.id,
      isActive: true,
    })
      .populate("category", "name")
      .populate("brand", "name")
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)

    const total = await Product.countDocuments({
      category: req.params.id,
      isActive: true,
    })

    res.json({
      success: true,
      count: products.length,
      total,
      page: Number.parseInt(page),
      pages: Math.ceil(total / limit),
      data: products,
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
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
  getProductsByCategory,
}

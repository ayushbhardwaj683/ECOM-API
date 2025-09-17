


const Brand = require("../models/Brand")
const Product = require("../models/Product")

// @desc    Get all brands
// @route   GET /api/brands
// @access  Public
const getBrands = async (req, res) => {
  try {
    const brands = await Brand.find({ isActive: true })
    res.json({
      success: true,
      count: brands.length,
      data: brands,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Get single brand
// @route   GET /api/brands/:id
// @access  Public
const getBrand = async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id)

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: "Brand not found",
      })
    }

    res.json({
      success: true,
      data: brand,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Create brand
// @route   POST /api/brands
// @access  Private/Admin
const createBrand = async (req, res) => {
  try {
    const { name, description, logo, website } = req.body

    // Check if brand already exists
    const existingBrand = await Brand.findOne({ name })
    if (existingBrand) {
      return res.status(400).json({
        success: false,
        message: "Brand already exists",
      })
    }

    const brand = await Brand.create({
      name,
      description,
      logo,
      website,
      createdBy: req.user._id,
    })

    res.status(201).json({
      success: true,
      data: brand,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Update brand
// @route   PUT /api/brands/:id
// @access  Private/Admin
const updateBrand = async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id)

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: "Brand not found",
      })
    }

    const updatedBrand = await Brand.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })

    res.json({
      success: true,
      data: updatedBrand,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Delete brand
// @route   DELETE /api/brands/:id
// @access  Private/Admin
const deleteBrand = async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id)

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: "Brand not found",
      })
    }

    // Check if brand has products
    const productsCount = await Product.countDocuments({ brand: req.params.id })
    if (productsCount > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete brand with existing products",
      })
    }

    await Brand.findByIdAndDelete(req.params.id)

    res.json({
      success: true,
      message: "Brand deleted successfully",
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Get products by brand
// @route   GET /api/brands/:id/products
// @access  Public
const getProductsByBrand = async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = "-createdAt" } = req.query

    const products = await Product.find({
      brand: req.params.id,
      isActive: true,
    })
      .populate("category", "name")
      .populate("brand", "name")
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)

    const total = await Product.countDocuments({
      brand: req.params.id,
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
  getBrands,
  getBrand,
  createBrand,
  updateBrand,
  deleteBrand,
  getProductsByBrand,
}

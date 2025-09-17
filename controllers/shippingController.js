


const ShippingMethod = require("../models/ShippingMethod")

// helper: normalize user id
const getUserId = (req) => {
  if (!req || !req.user) return null
  if (req.user._id) return req.user._id.toString()
  if (req.user.id) return req.user.id.toString()
  return null
}

// @desc    Get all shipping methods
// @route   GET /api/shipping
// @access  Public
const getShippingMethods = async (req, res) => {
  try {
    const shippingMethods = await ShippingMethod.find({ isActive: true }).sort("price")

    res.json({
      success: true,
      count: shippingMethods.length,
      data: shippingMethods,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Get single shipping method
// @route   GET /api/shipping/:id
// @access  Public
const getShippingMethod = async (req, res) => {
  try {
    const shippingMethod = await ShippingMethod.findById(req.params.id)

    if (!shippingMethod) {
      return res.status(404).json({
        success: false,
        message: "Shipping method not found",
      })
    }

    res.json({
      success: true,
      data: shippingMethod,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Create shipping method
// @route   POST /api/shipping
// @access  Private/Admin
const createShippingMethod = async (req, res) => {
  try {
    const { name, description, price, estimatedDays, regions } = req.body

    // Check if shipping method already exists
    const existingMethod = await ShippingMethod.findOne({ name })
    if (existingMethod) {
      return res.status(400).json({
        success: false,
        message: "Shipping method already exists",
      })
    }

    const shippingMethod = await ShippingMethod.create({
      name,
      description,
      price,
      estimatedDays,
      regions,
      createdBy: getUserId(req),
    })

    res.status(201).json({
      success: true,
      message: "Shipping method created successfully",
      data: shippingMethod,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Update shipping method
// @route   PUT /api/shipping/:id
// @access  Private/Admin
const updateShippingMethod = async (req, res) => {
  try {
    const shippingMethod = await ShippingMethod.findById(req.params.id)

    if (!shippingMethod) {
      return res.status(404).json({
        success: false,
        message: "Shipping method not found",
      })
    }

    const updatedShippingMethod = await ShippingMethod.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })

    res.json({
      success: true,
      message: "Shipping method updated successfully",
      data: updatedShippingMethod,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Delete shipping method
// @route   DELETE /api/shipping/:id
// @access  Private/Admin
const deleteShippingMethod = async (req, res) => {
  try {
    const shippingMethod = await ShippingMethod.findById(req.params.id)

    if (!shippingMethod) {
      return res.status(404).json({
        success: false,
        message: "Shipping method not found",
      })
    }

    await ShippingMethod.findByIdAndDelete(req.params.id)

    res.json({
      success: true,
      message: "Shipping method deleted successfully",
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    })
  }
}

// @desc    Calculate shipping cost
// @route   POST /api/shipping/calculate
// @access  Public
const calculateShippingCost = async (req, res) => {
  try {
    const { shippingMethodId, region, weight, orderValue } = req.body

    const shippingMethod = await ShippingMethod.findById(shippingMethodId)

    if (!shippingMethod || !shippingMethod.isActive) {
      return res.status(404).json({
        success: false,
        message: "Shipping method not found",
      })
    }

    // Check if shipping method is available for the region
    if (shippingMethod.regions && shippingMethod.regions.length > 0) {
      if (!shippingMethod.regions.includes(region)) {
        return res.status(400).json({
          success: false,
          message: "Shipping not available for this region",
        })
      }
    }

    let shippingCost = shippingMethod.price

    // Apply weight-based pricing if configured
    if (shippingMethod.weightBasedPricing && weight) {
      const additionalWeight = Math.max(0, weight - 1) // First kg free
      shippingCost += additionalWeight * shippingMethod.pricePerKg
    }

    // Apply free shipping threshold
    if (shippingMethod.freeShippingThreshold && orderValue >= shippingMethod.freeShippingThreshold) {
      shippingCost = 0
    }

    res.json({
      success: true,
      data: {
        shippingMethod: {
          _id: shippingMethod._id,
          name: shippingMethod.name,
          estimatedDays: shippingMethod.estimatedDays,
        },
        shippingCost,
        estimatedDelivery: new Date(Date.now() + shippingMethod.estimatedDays * 24 * 60 * 60 * 1000),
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

// @desc    Get shipping methods by region
// @route   GET /api/shipping/region/:region
// @access  Public
const getShippingMethodsByRegion = async (req, res) => {
  try {
    const { region } = req.params

    const shippingMethods = await ShippingMethod.find({
      isActive: true,
      $or: [
        { regions: { $in: [region] } },
        { regions: { $size: 0 } }, // Methods available for all regions
      ],
    }).sort("price")

    res.json({
      success: true,
      count: shippingMethods.length,
      data: shippingMethods,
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
  getShippingMethods,
  getShippingMethod,
  createShippingMethod,
  updateShippingMethod,
  deleteShippingMethod,
  calculateShippingCost,
  getShippingMethodsByRegion,
}

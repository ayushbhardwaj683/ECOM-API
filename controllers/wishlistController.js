



const Wishlist = require("../models/Wishlist");
const Product = require("../models/Product");

// @desc    Get user wishlist
// @route   GET /api/wishlist
// @access  Private
const getWishlist = async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.user._id });

    // Create wishlist for user if not exists
    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user._id, products: [] });
    }

    // IMPORTANT: populate the correct nested path: "products.product", not "products" or "items"
    await wishlist.populate({
      path: "products.product",
      select: "name price images rating averageRating isActive",
    });

    // Only return entries whose product is active (don't mutate DB)
    const activeProducts = (wishlist.products || []).filter(
      (entry) => entry && entry.product && entry.product.isActive
    );

    res.json({
      success: true,
      count: activeProducts.length,
      data: { ...wishlist.toObject(), products: activeProducts },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

// @desc    Add item to wishlist
// @route   POST /api/wishlist/add
// @access  Private
const addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    // Validate product and ensure it's active
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: "Product not found or inactive",
      });
    }

    let wishlist = await Wishlist.findOne({ user: req.user._id });

    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user._id, products: [] });
    }

    // Prevent duplicates (compare entry.product)
    const exists = (wishlist.products || []).some((entry) => {
      const id = entry?.product?.toString?.() ?? String(entry?.product);
      return id === productId;
    });
    if (exists) {
      return res.status(400).json({
        success: false,
        message: "Product already in wishlist",
      });
    }

    // 👇 push the subdocument shape the schema expects
    wishlist.products.push({ product: productId });
    await wishlist.save();

    await wishlist.populate({
      path: "products.product",
      select: "name price images rating averageRating isActive",
    });

    res.json({
      success: true,
      message: "Product added to wishlist",
      data: wishlist,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

// @desc    Remove item from wishlist
// @route   DELETE /api/wishlist/remove/:productId
// @access  Private
const removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;

    const wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: "Wishlist not found",
      });
    }

    // Filter by subdocument's product
    wishlist.products = (wishlist.products || []).filter((entry) => {
      const id = entry?.product?.toString?.() ?? String(entry?.product);
      return id !== productId;
    });

    await wishlist.save();
    await wishlist.populate({
      path: "products.product",
      select: "name price images rating averageRating isActive",
    });

    res.json({
      success: true,
      message: "Product removed from wishlist",
      data: wishlist,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

// @desc    Clear wishlist
// @route   DELETE /api/wishlist/clear
// @access  Private
const clearWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: "Wishlist not found",
      });
    }

    wishlist.products = [];
    await wishlist.save();

    res.json({
      success: true,
      message: "Wishlist cleared successfully",
      data: wishlist,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

// @desc    Check if product is in wishlist
// @route   GET /api/wishlist/check/:productId
// @access  Private
const checkWishlist = async (req, res) => {
  try {
    const { productId } = req.params;

    const wishlist = await Wishlist.findOne({ user: req.user._id });

    const isInWishlist =
      !!wishlist &&
      (wishlist.products || []).some((entry) => {
        const id = entry?.product?.toString?.() ?? String(entry?.product);
        return id === productId;
      });

    res.json({
      success: true,
      data: { isInWishlist },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
  checkWishlist,
};

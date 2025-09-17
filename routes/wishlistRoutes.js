


const express = require("express");
const {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
  checkWishlist,
} = require("../controllers/wishlistController");

// 👇 Make sure this matches your actual folder name
const { protect } = require("../middleware/authMiddleware"); 
// If your folder is "middlewares", then:
// const { protect } = require("../middlewares/authMiddleware");

const router = express.Router();

// ✅ Get wishlist
router.get("/", protect, getWishlist);

// ✅ Add to wishlist
router.post("/add", protect, addToWishlist);

// ✅ Remove from wishlist
router.delete("/remove/:productId", protect, removeFromWishlist);

// ✅ Clear wishlist
router.delete("/clear", protect, clearWishlist);

// ✅ Check if product is in wishlist
router.get("/check/:productId", protect, checkWishlist);

module.exports = router;

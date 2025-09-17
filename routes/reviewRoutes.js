// const express = require("express")
// const { body } = require("express-validator")
// const {
//   getProductReviews,
//   createReview,
//   updateReview,
//   deleteReview,
//   getReview,
//   moderateReview,
// } = require("../controllers/reviewController")
// const { protect, admin } = require("../middlewares/authMiddleware")
// const validate = require("../middlewares/validateMiddleware")

// const router = express.Router()

// // Validation rules
// const reviewValidation = [
//   body("rating").isInt({ min: 1, max: 5 }).withMessage("Rating must be between 1 and 5"),
//   body("comment").trim().isLength({ min: 10, max: 1000 }).withMessage("Comment must be between 10 and 1000 characters"),
//   body("title").optional().trim().isLength({ max: 100 }).withMessage("Title cannot exceed 100 characters"),
// ]

// // Public routes
// router.get("/product/:productId", getProductReviews)

// // Protected routes
// rout
// er.post("/", protect, reviewValidation, validate, createReview)
// router.get("/:id", protect, getReview)
// router.put("/:id", protect, reviewValidation, validate, updateReview)
// router.delete("/:id", protect, deleteReview)

// // Admin routes
// router.put("/:id/moderate", protect, admin, moderateReview)

// module.exports = router



const express = require("express")
const { body } = require("express-validator")
const {
    getProductReviews,
    addReview,          // ✅ renamed correctly
    updateReview,
    deleteReview,
    getUserReviews,     // ✅ instead of getReview
    approveReview,      // ✅ instead of moderateReview
} = require("../controllers/reviewController")
const { protect, admin } = require("../middleware/authMiddleware")
const validate = require("../middleware/validateMiddleware")

const router = express.Router()

// Validation rules
const reviewValidation = [
    body("rating").isInt({ min: 1, max: 5 }).withMessage("Rating must be between 1 and 5"),
    body("comment").trim().isLength({ min: 10, max: 1000 }).withMessage("Comment must be between 10 and 1000 characters"),
    body("title").optional().trim().isLength({ max: 100 }).withMessage("Title cannot exceed 100 characters"),
]

// Public routes
router.get("/product/:productId", getProductReviews)

// Protected routes
router.post("/", protect, reviewValidation, validate, addReview) // ✅ fixed
router.get("/user", protect, getUserReviews)                     // ✅ fixed
router.put("/:id", protect, reviewValidation, validate, updateReview)
router.delete("/:id", protect, deleteReview)

// Admin routes
router.put("/:id/approve", protect, admin, approveReview)        // ✅ fixed

module.exports = router

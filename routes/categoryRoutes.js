



const express = require("express")
const { body } = require("express-validator")
const {
    getCategories,
    getCategory,
    createCategory,
    updateCategory,
    deleteCategory,
    getProductsByCategory, // ✅ include it here
} = require("../controllers/categoryController")
const { protect, admin } = require("../middleware/authMiddleware")
const validate = require("../middleware/validateMiddleware")

const router = express.Router()

// Validation rules
const categoryValidation = [
    body("name").trim().isLength({ min: 2, max: 50 }).withMessage("Category name must be between 2 and 50 characters"),
    body("description").optional().trim().isLength({ max: 500 }).withMessage("Description cannot exceed 500 characters"),
]

// Public routes
router.get("/", getCategories)
router.get("/:id", getCategory)
router.get("/:id/products", getProductsByCategory) // ✅ added missing route

// Admin routes
router.post("/", protect, admin, categoryValidation, validate, createCategory)
router.put("/:id", protect, admin, categoryValidation, validate, updateCategory)
router.delete("/:id", protect, admin, deleteCategory)

module.exports = router

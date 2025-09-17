

const express = require("express")
const { body } = require("express-validator")
const {
    getBrands,
    getBrand,
    createBrand,
    updateBrand,
    deleteBrand,
    getProductsByBrand,
} = require("../controllers/brandController")
const { protect, admin } = require("../middleware/authMiddleware")
const validate = require("../middleware/validateMiddleware")

const router = express.Router()

// Validation rules
const brandValidation = [
    body("name").trim().isLength({ min: 2, max: 50 }).withMessage("Brand name must be between 2 and 50 characters"),
    body("description").optional().trim().isLength({ max: 500 }).withMessage("Description cannot exceed 500 characters"),
    body("website").optional().isURL().withMessage("Please enter a valid URL"),
]

// Public routes
router.get("/", getBrands)
router.get("/:id", getBrand)
router.get("/:id/products", getProductsByBrand) // ✅ Added missing route

// Admin routes
router.post("/", protect, admin, brandValidation, validate, createBrand)
router.put("/:id", protect, admin, brandValidation, validate, updateBrand)
router.delete("/:id", protect, admin, deleteBrand)

module.exports = router

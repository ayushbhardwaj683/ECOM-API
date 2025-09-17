const express = require("express")
const { body } = require("express-validator")
const {
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    getFeaturedProducts,
    getTopRatedProducts,
    updateStock,
} = require("../controllers/productController")
const { protect, seller } = require("../middleware/authMiddleware")
const validate = require("../middleware/validateMiddleware")

const router = express.Router()

// Validation rules
const productValidation = [
    body("name").trim().isLength({ min: 2, max: 100 }).withMessage("Product name must be between 2 and 100 characters"),
    body("description")
        .trim()
        .isLength({ min: 10, max: 2000 })
        .withMessage("Description must be between 10 and 2000 characters"),
    body("price").isFloat({ min: 0 }).withMessage("Price must be a positive number"),
    body("category").isMongoId().withMessage("Valid category ID is required"),
    body("brand").isMongoId().withMessage("Valid brand ID is required"),
    body("stock").isInt({ min: 0 }).withMessage("Stock must be a non-negative integer"),
]

const stockValidation = [body("stock").isInt({ min: 0 }).withMessage("Stock must be a non-negative integer")]

// Public routes
router.get("/", getProducts)
router.get("/featured", getFeaturedProducts)
router.get("/top-rated", getTopRatedProducts)
router.get("/:id", getProduct)

// Protected routes
router.post("/", protect, seller, productValidation, validate, createProduct)
router.put("/:id", protect, seller, productValidation, validate, updateProduct)
router.delete("/:id", protect, seller, deleteProduct)
router.put("/:id/stock", protect, seller, stockValidation, validate, updateStock)

module.exports = router

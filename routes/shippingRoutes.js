// const express = require("express")
// const { body } = require("express-validator")
// const {
//   getShippingMethods,
//   getShippingMethod,
//   createShippingMethod,
//   updateShippingMethod,
//   deleteShippingMethod,
//   calculateShipping,
// } = require("../controllers/shippingController")
// const { protect, admin } = require("../middlewares/authMiddleware")
// const validate = require("../middlewares/validateMiddleware")

// const router = express.Router()

// // Validation rules
// const shippingValidation = [
//   body("name")
//     .trim()
//     .isLength({ min: 2, max: 50 })
//     .withMessage("Shipping method name must be between 2 and 50 characters"),
//   body("price").isFloat({ min: 0 }).withMessage("Price must be a positive number"),
//   body("estimatedDays.min").isInt({ min: 0 }).withMessage("Minimum days must be a non-negative integer"),
//   body("estimatedDays.max").isInt({ min: 0 }).withMessage("Maximum days must be a non-negative integer"),
// ]

// // Public routes
// router.get("/", getShippingMethods)
// router.post("/calculate", calculateShipping)

// // Protected routes
// router.get("/:id", protect, getShippingMethod)

// // Admin routes
// router.post("/", protect, admin, shippingValidation, validate, createShippingMethod)
// router.put("/:id", protect, admin, shippingValidation, validate, updateShippingMethod)
// router.delete("/:id", protect, admin, deleteShippingMethod)

// module.exports = router


const express = require("express")
const { body } = require("express-validator")
const {
    getShippingMethods,
    getShippingMethod,
    createShippingMethod,
    updateShippingMethod,
    deleteShippingMethod,
    calculateShippingCost,   // ✅ fixed name here
} = require("../controllers/shippingController")
const { protect, admin } = require("../middleware/authMiddleware")
const validate = require("../middleware/validateMiddleware")

const router = express.Router()

// Validation rules
const shippingValidation = [
    body("name")
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage("Shipping method name must be between 2 and 50 characters"),
    body("price").isFloat({ min: 0 }).withMessage("Price must be a positive number"),
    body("estimatedDays.min").isInt({ min: 0 }).withMessage("Minimum days must be a non-negative integer"),
    body("estimatedDays.max").isInt({ min: 0 }).withMessage("Maximum days must be a non-negative integer"),
]

// Public routes
router.get("/", getShippingMethods)
router.post("/calculate", calculateShippingCost) // ✅ fixed name here

// Protected routes
router.get("/:id", protect, getShippingMethod)

// Admin routes
router.post("/", protect, admin, shippingValidation, validate, createShippingMethod)
router.put("/:id", protect, admin, shippingValidation, validate, updateShippingMethod)
router.delete("/:id", protect, admin, deleteShippingMethod)

module.exports = router

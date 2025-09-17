

const express = require("express");
const { body } = require("express-validator");
const {
  getUserProfile,
  updateUserProfile,
  addAddress,
  updateAddress,
  deleteAddress,
  getUserOrders,
  getUsers,
  deleteUser,
  updateUser,
} = require("../controllers/userController");
const { protect, admin } = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");

const router = express.Router();

// Validation rules
const profileValidation = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters"),
  body("email")
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage("Please enter a valid email"),
  body("phone")
    .optional()
    .isMobilePhone()
    .withMessage("Please enter a valid phone number"),
];

const addressValidation = [
  body("street").notEmpty().withMessage("Street is required"),
  body("city").notEmpty().withMessage("City is required"),
  body("state").notEmpty().withMessage("State is required"),
  body("country").notEmpty().withMessage("Country is required"),
  body("zipCode").notEmpty().withMessage("Zip code is required"),
];

// User routes
router.get("/profile", protect, getUserProfile);
router.put("/profile", protect, profileValidation, validate, updateUserProfile);
router.post("/address", protect, addressValidation, validate, addAddress);
router.put("/address/:id", protect, addressValidation, validate, updateAddress);
router.delete("/address/:id", protect, deleteAddress);
router.get("/orders", protect, getUserOrders);

// Admin routes
router.get("/", protect, admin, getUsers);
router.delete("/:id", protect, admin, deleteUser);
router.put("/:id", protect, admin, updateUser);

module.exports = router;

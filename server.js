

// import wishlistRoutes from "./routes/wishlistRoutes.js";
// server.js (updated - CommonJS)
const express = require("express")
const cors = require("cors")
const helmet = require("helmet")
const rateLimit = require("express-rate-limit")
const mongoSanitize = require("express-mongo-sanitize") // kept but NOT used directly to avoid req.query bug
// NOTE: xss-clean removed; using our sanitize middleware instead
require("dotenv").config()

const connectDB = require("./config/db")
const errorMiddleware = require("./middleware/errorMiddleware")

// Route imports
const authRoutes = require("./routes/authRoutes")
const userRoutes = require("./routes/userRoutes")
const productRoutes = require("./routes/productRoutes")
const categoryRoutes = require("./routes/categoryRoutes")
const brandRoutes = require("./routes/brandRoutes")
const couponRoutes = require("./routes/couponRoutes")
// const paymentRoutes = require("./routes/paymentRoutes")
const reviewRoutes = require("./routes/reviewRoutes")
const orderRoutes = require("./routes/orderRoutes")
const cartRoutes = require("./routes/cartRoutes")
const wishlistRoutes = require("./routes/wishlistRoutes.js")
const shippingRoutes = require("./routes/shippingRoutes")

const sanitizeMiddleware = require("./middleware/sanitize") // CommonJS require

const app = express()

// Connect to MongoDB
connectDB()

// Security middleware
app.use(helmet())
app.use(cors())

// Rate limiting (keep early to limit traffic)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
})
app.use(limiter)

// Body parser middleware (parse before sanitizing body)
app.use(express.json({ limit: "10mb" }))
app.use(express.urlencoded({ extended: true }))

// ----------------------
// Request sanitization
// ----------------------
// Use our sanitizeMiddleware (does NOT reassign req.query)
app.use(sanitizeMiddleware)
// ----------------------

// You may optionally use express-mongo-sanitize in a safe mode, but avoid
// calling it if it reassigns req.query. We're using a custom sanitizer above.

// Routes
app.use("/api/auth", authRoutes)
app.use("/api/users", userRoutes)
app.use("/api/products", productRoutes)
app.use("/api/categories", categoryRoutes)
app.use("/api/brands", brandRoutes)
app.use("/api/coupons", couponRoutes)
// app.use("/api/payments", paymentRoutes)
app.use("/api/reviews", reviewRoutes)
app.use("/api/orders", orderRoutes)
app.use("/api/cart", cartRoutes)
app.use("/api/wishlist", wishlistRoutes)
app.use("/api/shipping", shippingRoutes)

// Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({ message: "Server is running!" })
})

// Error handling middleware
app.use(errorMiddleware)

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})

module.exports = app

app.get("/", (req, res) => {
  res.send("API is running...");
});



ecommerce-api/
│── package.json
│── server.js               # Entry point
│── .env                    # Environment variables (DB_URI, JWT_SECRET, STRIPE_KEY etc.)
│── .gitignore
│
├── config/                 # Configurations
│   └── db.js               # MongoDB connection
│
├── models/                 # Mongoose Schemas
│   ├── User.js
│   ├── Product.js
│   ├── Category.js
│   ├── Brand.js
│   ├── Coupon.js
│   ├── Payment.js
│   ├── Review.js
│   ├── Order.js
│   ├── Cart.js
│   ├── Wishlist.js
│   └── ShippingMethod.js
│
├── controllers/            # Route logic (business rules)
│   ├── authController.js   # register, login, logout, reset pwd
│   ├── userController.js   # profile mgmt, order history
│   ├── productController.js
│   ├── categoryController.js
│   ├── brandController.js
│   ├── couponController.js
│   ├── paymentController.js
│   ├── reviewController.js
│   ├── orderController.js
│   ├── cartController.js
│   ├── wishlistController.js
│   └── shippingController.js
│
├── routes/                 # API endpoints
│   ├── authRoutes.js
│   ├── userRoutes.js
│   ├── productRoutes.js
│   ├── categoryRoutes.js
│   ├── brandRoutes.js
│   ├── couponRoutes.js
│   ├── paymentRoutes.js
│   ├── reviewRoutes.js
│   ├── orderRoutes.js
│   ├── cartRoutes.js
│   ├── wishlistRoutes.js
│   └── shippingRoutes.js
│
├── middlewares/            # Middleware functions
│   ├── authMiddleware.js   # JWT verify, role-based auth
│   ├── errorMiddleware.js  # Error handler
│   └── validateMiddleware.js # Request validation
│
├── utils/                  # Helper utilities
│   ├── generateToken.js    # JWT generation
│   ├── sendEmail.js        # For password reset, order notifications
│   └── paymentGateway.js   # Stripe/PayPal/Razorpay integration
│
└── docs/                   # API documentation
    └── api-spec.yaml        # Swagger / Postman collection


🔹 Features for Each Model

1. User Model: Register / Login / Logout (JWT authentication),Profile management (view, update, delete) ,Role-based access (user, admin, seller),Password reset / email verification,Order history for a user

2. Product Model: CRUD operations (Admin: create, update, delete; User: read/browse),Pagination & filtering (by category, brand, price range, rating, etc.), Search functionality (name, keywords, description), Product stock management (quantity in inventory) ,Linking with categories, brands, reviews

3. Category Model: Add / update / delete categories (Admin only) ,Fetch products by category ,Nested categories (optional, e.g., Electronics → Mobiles → Accessories)

4. Brand Model: CRUD for brands (Admin) ,Fetch products by brand ,Brand association with products

5. Coupon Model: Create / update / delete coupons (Admin) ,Apply coupon to cart/order (validate discount),Track coupon usage per user ,Expiry and eligibility rules

6. Payment Model:Payment intent creation (Stripe/PayPal/Razorpay integration) ,Save transaction details (amount, currency, status) ,Payment success / failure webhook handling ,Refund processing (if required)

7. Review Model: Add review for purchased product (user only if bought) ,Update/delete own review ,Fetch reviews for a product (with rating avg.), Moderation by admin (block abusive reviews)

8. Order Model: Place order from cart (with products, shipping, payment) ,Track order status (pending, confirmed, shipped, delivered, canceled),View all orders (Admin) or user’s own orders ,Order invoice / summary generation ,Return/refund workflow (optional advanced feature)

9. Cart Model:Add to cart (guest vs logged in) ,Update quantity / remove item ,Fetch cart for a user ,Sync cart after login (if started as guest) ,Apply coupon / calculate total dynamically

10. Wishlist Model: Add product to wishlist, Remove product from wishlist, Fetch all wishlist items for a user

11. Shipping Method Model: Admin: Create/edit/delete shipping methods (e.g., Standard, Express, Free shipping), User: Select shipping method at checkout, Calculate shipping cost by region / weight (if applicable)
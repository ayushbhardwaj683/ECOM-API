// const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY)
// const Razorpay = require("razorpay")

// // Initialize Razorpay
// const razorpay = new Razorpay({
//   key_id: process.env.RAZORPAY_KEY_ID,
//   key_secret: process.env.RAZORPAY_KEY_SECRET,
// })

// // Stripe payment intent
// const createStripePaymentIntent = async (amount, currency = "inr", metadata = {}) => {
//   try {
//     const paymentIntent = await stripe.paymentIntents.create({
//       amount: Math.round(amount * 100), // Convert to smallest currency unit
//       currency,
//       metadata,
//     })

//     return {
//       success: true,
//       clientSecret: paymentIntent.client_secret,
//       paymentIntentId: paymentIntent.id,
//     }
//   } catch (error) {
//     return {
//       success: false,
//       error: error.message,
//     }
//   }
// }

// // Razorpay order
// const createRazorpayOrder = async (amount, currency = "INR", receipt, notes = {}) => {
//   try {
//     const order = await razorpay.orders.create({
//       amount: Math.round(amount * 100), // Convert to paise
//       currency,
//       receipt,
//       notes,
//     })

//     return {
//       success: true,
//       orderId: order.id,
//       amount: order.amount,
//       currency: order.currency,
//     }
//   } catch (error) {
//     return {
//       success: false,
//       error: error.message,
//     }
//   }
// }

// // Verify Razorpay payment
// const verifyRazorpayPayment = async (paymentId, orderId, signature) => {
//   try {
//     const crypto = require("crypto")
//     const expectedSignature = crypto
//       .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
//       .update(`${orderId}|${paymentId}`)
//       .digest("hex")

//     return expectedSignature === signature
//   } catch (error) {
//     return false
//   }
// }

// module.exports = {
//   createStripePaymentIntent,
//   createRazorpayOrder,
//   verifyRazorpayPayment,
// }

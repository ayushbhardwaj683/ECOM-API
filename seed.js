
require("dotenv").config();
const mongoose = require("mongoose");
const { faker } = require("@faker-js/faker");

// Models
const Category = require("./models/Category");
const Brand = require("./models/Brand");
const User = require("./models/User");
const Product = require("./models/Product");

async function connect() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ Connected to MongoDB");
}

async function ensureDocs() {
  // 1) Categories (expanded)
  const categoryNames = [
    "Electronics",
    "Fashion",
    "Kitchenware",
    "Essentials",
    "Sports",
    "Furniture",
    "Books",
    "Beauty"
  ];
  const categories = {};
  for (const name of categoryNames) {
    let doc = await Category.findOne({ name });
    if (!doc) {
      doc = await Category.create({ name });
      console.log(`Created category: ${name} -> ${doc._id}`);
    } else {
      console.log(`Found category: ${name} -> ${doc._id}`);
    }
    categories[name] = doc._id;
  }

  // 2) Brands (expanded)
  const brandNames = [
    "Sony",
    "Nike",
    "Asus",
    "Samsung",
    "Adidas",
    "LG",
    "Puma",
    "Philips",
    "Ikea",
    "Himalaya"
  ];
  const brands = {};
  for (const name of brandNames) {
    let doc = await Brand.findOne({ name });
    if (!doc) {
      doc = await Brand.create({ name });
      console.log(`Created brand: ${name} -> ${doc._id}`);
    } else {
      console.log(`Found brand: ${name} -> ${doc._id}`);
    }
    brands[name] = doc._id;
  }

  // 3) Seller user (dummy)
  const sellerEmail = "seller@example.com";
  let seller = await User.findOne({ email: sellerEmail });
  if (!seller) {
    seller = await User.create({
      name: "Test Seller",
      email: sellerEmail,
      password: "SellerPass123!", // will be hashed if pre-save middleware exists
      role: "seller",
      isActive: true,
    });
    console.log(`Created seller: ${sellerEmail} -> ${seller._id}`);
  } else {
    console.log(`Found seller: ${sellerEmail} -> ${seller._id}`);
  }

  return { categories, brands, sellerId: seller._id };
}

async function seedProducts({ categories, brands, sellerId }) {
  // Clear existing products
  await Product.deleteMany();

  const categoryKeys = Object.keys(categories);
  const brandKeys = Object.keys(brands);

  const products = [];

  for (let i = 0; i < 300; i++) {
    const categoryName = faker.helpers.arrayElement(categoryKeys);
    const brandName = faker.helpers.arrayElement(brandKeys);

    products.push({
      name: faker.commerce.productName(),
      description: faker.commerce.productDescription(),
      price: parseInt(faker.commerce.price({ min: 100, max: 100000, dec: 0 })),
      brand: brands[brandName],
      category: categories[categoryName],
      seller: sellerId,
      stock: faker.number.int({ min: 0, max: 200 }),
      isActive: true,
    });
  }

  const inserted = await Product.insertMany(products);
  console.log(`✅ Inserted ${inserted.length} products`);
}

async function run() {
  try {
    await connect();
    const ctx = await ensureDocs();
    await seedProducts(ctx);
    console.log("🎉 Seeding completed successfully.");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seeding error:", err);
    process.exit(1);
  }
}

run();

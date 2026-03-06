const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/ecommerceCatalogDB")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

const variantSchema = new mongoose.Schema({
  sku: String,
  color: String,
  price: Number,
  stock: Number
});

const reviewSchema = new mongoose.Schema({
  userId: String,
  rating: Number,
  comment: String
});

const productSchema = new mongoose.Schema({
  name: String,
  category: String,
  variants: [variantSchema],
  reviews: [reviewSchema],
  avgRating: Number
});

const Product = mongoose.model("Product", productSchema);

async function runExperiment() {

  // Remove old product
  await Product.deleteMany({});

  // Insert multiple products
  const products = [
    {
      name: "T-Shirt",
      category: "Clothing",
      variants: [
        { sku: "12345-5", color: "Red", price: 19.99, stock: 5 }
      ],
      reviews: [
        { userId: "1", rating: 4, comment: "Good quality" },
        { userId: "2", rating: 5, comment: "Nice shirt" }
      ],
      avgRating: 4.5
    },
    {
      name: "Headphones",
      category: "Electronic",
      variants: [
        { sku: "96765-B", color: "Black", price: 35.99, stock: 2 }
      ],
      reviews: [
        { userId: "3", rating: 3.5, comment: "Decent sound" }
      ],
      avgRating: 3.75
    },
    {
      name: "Microwave",
      category: "Appliances",
      variants: [
        { sku: "MW-100", color: "White", price: 120, stock: 20 }
      ],
      reviews: [],
      avgRating: null
    }
  ];

  await Product.insertMany(products);

  console.log("Products Inserted");

  // Low stock aggregation
  const lowStockProducts = await Product.aggregate([
    { $unwind: "$variants" },
    { $match: { "variants.stock": { $lte: 5 } } }
  ]);

  console.log("\nLow Stock Products:");
  console.log(lowStockProducts);

  // Category rating aggregation
  const categoryRatings = await Product.aggregate([
    {
      $group: {
        _id: "$category",
        avgCategoryRating: { $avg: "$avgRating" }
      }
    }
  ]);

  console.log("\nCategory Ratings:");
  console.log(categoryRatings);

  mongoose.connection.close();
}

runExperiment();
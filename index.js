const express = require("express");
const { createClient } = require("redis");

const app = express();
app.use(express.json());

// Create Redis client
const redisClient = createClient({
  url: "redis://localhost:6379",
});

redisClient.on("error", (err) => console.log("Redis Client Error", err));

(async () => {
  await redisClient.connect();
  console.log("Connected to Redis 🚀");
})();

// Test route
app.get("/", (req, res) => {
  res.send("Product API with Redis is running 🚀");
});

let products = [
  { id: 1, name: "Laptop", price: 50000 },
  { id: 2, name: "Phone", price: 20000 },
];


app.get("/products", async (req, res) => {
  try {
    const cachedProducts = await redisClient.get("products");

    if (cachedProducts) {
      console.log("CACHE HIT 🔥");
      return res.json(JSON.parse(cachedProducts));
    }

    console.log("CACHE MISS ❌");

    // Simulate slow database
    await new Promise((resolve) => setTimeout(resolve, 1000));

    await redisClient.set("products", JSON.stringify(products), {
      EX: 60, // Cache expires in 60 seconds
    });

    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/products", async (req, res) => {
  try {
    const newProduct = {
      id: products.length + 1,
      name: req.body.name,
      price: req.body.price,
    };

    products.push(newProduct);

    // Clear cache
    await redisClient.del("products");

    console.log("Cache cleared after CREATE 🔁");

    res.status(201).json(newProduct);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

app.put("/products/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const product = products.find((p) => p.id === id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    product.name = req.body.name || product.name;
    product.price = req.body.price || product.price;

    await redisClient.del("products");

    console.log("Cache cleared after UPDATE 🔁");

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

app.delete("/products/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    products = products.filter((p) => p.id !== id);

    await redisClient.del("products");

    console.log("Cache cleared after DELETE 🔁");

    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});



const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});



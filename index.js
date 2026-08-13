import express from "express";
import { MongoClient, ObjectId, ServerApiVersion } from "mongodb";
import dotenv from "dotenv";
dotenv.config();

const app = express();

const port = process.env.PORT || 5400;

///middleware
app.use(express.json());

const uri = process.env.MONGO_DB_URL;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!",
    );

    //Create database
    const productDb = client.db("product-hub");
    const productCollect = productDb.collection("products");

    //API
    //Create Product
    app.post("/api/product", async (req, res) => {
      const product = req.body;
      const result = await productCollect.insertOne(product);
      res.json({
        success: true,
        message: "Record created successfully",
        Data: result,
      });
    });

    //Select products
    app.get("/api/products", async (req, res) => {
      const result = await productCollect.find().toArray();
      res.json({
        success: true,
        message: "Record retrieved successfully",
        Data: result,
      });
    });

    app.get("/api/products/:productID", async (req, res) => {
      const productId = new ObjectId(req.params.productID);
      const result = await productCollect.findOne({ _id: productId });
      res.json({
        success: true,
        message: "Record retrieved successfully",
        Data: result,
      });
    });
  } finally {
    //await client.close();
  }
}
run().catch(console.dir);

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});

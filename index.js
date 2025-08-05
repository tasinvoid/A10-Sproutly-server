const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();
const port = process.env.PORT || 3000;
app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.mlu0v9d.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;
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
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();
    const myDB = client.db("test");
    const gardenersColl = myDB.collection("gardeners");
    const tipsColl = myDB.collection("tips");
    const sharedTipsColl = myDB.collection("sharedTips");

    app.get("/gardeners", async (req, res) => {
      const cursor = gardenersColl.find({ active: true }).limit(6);
      const result = await cursor.toArray();
      res.send(result);
    });

    app.get("/exploreGardeners", async (req, res) => {
      const cursor = gardenersColl.find();
      const result = await cursor.toArray();
      res.send(result);
    });
    app.get("/tips", async (req, res) => {
      const cursor = tipsColl.find();
      const result = await cursor.toArray();
      res.send(result);
    });
    app.get("/sharedTips", async (req, res) => {
      const cursor = sharedTipsColl.find({ availability: "Public" });
      const result = await cursor.toArray();
      res.send(result);
    });
    app.get("/sharedTips/bestTips", async (req, res) => {
      let query = { availability: "Public" };
      const options = {
        sort: { likeCount: -1 },
      };
      const cursor = sharedTipsColl.find(query, options).limit(6);
      const result = await cursor.toArray();
      res.send(result);
    });
    
    app.get("/sharedTips/:id", async (req, res) => {
      const id = req.params.id;
      const cursor = sharedTipsColl.find({ _id: new ObjectId(id) });
      const result = await cursor.toArray();
      res.send(result);
    });
    app.put("/sharedTips/:id", (req, res) => {
      const id = req.params.id;
      const doc = req.body;
      const addedOne = doc.likeCount || 0;
     
      const updateDocument = {
        $set: {
          likeCount: addedOne,
        },
      };

      const result = sharedTipsColl.updateOne(
        { _id: new ObjectId(id) },
        updateDocument
      );
      res.send(result);
    });

    app.get("/myTips/:email", async (req, res) => {
      const email = req.params.email;
      const cursor = sharedTipsColl.find({ Email: email });
      const result = await cursor.toArray();
      res.send(result);
    });
    app.delete("/myTips/:id", async (req, res) => {
      const id = req.params.id;
      const result = await sharedTipsColl.deleteOne({ _id: new ObjectId(id) });
      res.send(result);
    });
    app.post("/shareTip", async (req, res) => {
      const newTip = req.body;
      const result = await sharedTipsColl.insertOne(newTip);
      res.send(result);
    });
    app.put("/editTip/:id", (req, res) => {
      const id = req.params.id;

      const doc = req.body;
      const updateDocument = {
        $set: doc,
      };

      const result = sharedTipsColl.updateOne(
        { _id: new ObjectId(id) },
        updateDocument
      );
      res.send(result);
    });

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    
  } finally {
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("sproutly server is running");
});
app.listen(port, () => {
  console.log(`sproutly server is running on port :${port}`);
});

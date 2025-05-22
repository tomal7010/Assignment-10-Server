const express = require('express');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const cors = require('cors');
require('dotenv').config();
const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection string
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.ugrrubd.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    //await client.connect();

    // Collections
    const gardenersCollection = client.db("gardeningApp").collection("gardeners");
    const tipsCollection = client.db("gardeningApp").collection("tips");
    const sharedTipsCollection = client.db("gardeningApp").collection("sharedTips");

    // GET: 6 active gardeners
    app.get('/gardeners', async (req, res) => {
      try {
        const query = { status: "active" };
        const options = { limit: 6 };
        const activeGardeners = await gardenersCollection.find(query, options).toArray();
        res.send(activeGardeners);
      } catch (error) {
        console.error(error);
        res.status(500).send("Server Error");
      }
    });

    //  NEW: Get all gardeners (active + inactive) for "Explore Gardeners" page
app.get('/all-gardeners', async (req, res) => {
    try {
      const allGardeners = await gardenersCollection.find().toArray(); // no filter
      res.send(allGardeners);
    } catch (error) {
      console.error('Error fetching all gardeners:', error);
      res.status(500).send("Server Error");
    }
  });
  

    // GET: 6 tips
    app.get('/tips', async (req, res) => {
      try {
        const tips = await tipsCollection.find().limit(6).toArray();
        res.send(tips);
      } catch (error) {
        console.error(error);
        res.status(500).send("Server Error");
      }
    });

    // POST: Add user-shared garden tip
    app.post('/shared-tips', async (req, res) => {
      try {
        const tipData = req.body;
        const result = await sharedTipsCollection.insertOne(tipData);
        res.status(201).send(result);
      } catch (error) {
        console.error('Error inserting shared tip:', error);
        res.status(500).send('Failed to save shared tip');
      }
    });

    // GET: Show only public shared tips
    app.get('/shared-tips', async (req, res) => {
      try {
        const query = { availability: "Public" };
        const sharedTips = await sharedTipsCollection.find(query).toArray();
        res.send(sharedTips);
      } catch (error) {
        console.error('Error getting shared tips:', error);
        res.status(500).send('Failed to fetch shared tips');
      }
    });

    //  Get ALL shared tips (Public + Hidden) — for "My Tips" page
    app.get('/my-tips', async (req, res) => {
      try {
        const allTips = await sharedTipsCollection.find().toArray(); // No filter
        res.send(allTips);
      } catch (error) {
        console.error('Error getting all tips:', error);
        res.status(500).send('Failed to fetch tips');
      }
    });

    // GET: Tip by ID
    app.get('/shared-tips/:id', async (req, res) => {
      try {
        const id = req.params.id;
        const query = { _id: new ObjectId(id) };
        const tip = await sharedTipsCollection.findOne(query);

        if (!tip) {
          return res.status(404).send({ error: "Tip not found" });
        }

        res.send(tip);
      } catch (error) {
        console.error('Error getting tip by ID:', error);
        res.status(500).send('Failed to fetch tip');
      }
    });

    // PUT: Update a shared tip by ID
    app.put('/shared-tips/:id', async (req, res) => {
      try {
        const id = req.params.id;
        const updatedTip = req.body;

        const filter = { _id: new ObjectId(id) };
        const updateDoc = {
          $set: {
            title: updatedTip.title,
            plantType: updatedTip.plantType,
            difficulty: updatedTip.difficulty,
            description: updatedTip.description,
            image: updatedTip.image,
            category: updatedTip.category,
            availability: updatedTip.availability
          }
        };

        const result = await sharedTipsCollection.updateOne(filter, updateDoc);

        if (result.matchedCount === 0) {
          return res.status(404).send({ message: 'Tip not found to update.' });
        }

        res.send(result);
      } catch (error) {
        console.error('Error updating tip:', error);
        res.status(500).send('Failed to update tip');
      }
    });

    // DELETE: Tip by ID
    app.delete('/shared-tips/:id', async (req, res) => {
      try {
        const id = req.params.id;
        const query = { _id: new ObjectId(id) };
        const result = await sharedTipsCollection.deleteOne(query);

        if (result.deletedCount === 0) {
          return res.status(404).send({ message: 'Tip not found' });
        }

        res.send(result);
      } catch (error) {
        console.error('Error deleting tip:', error);
        res.status(500).send('Failed to delete tip');
      }
    });

    // DB ping check
   // await client.db("admin").command({ ping: 1 });
    //console.log(" Connected to MongoDB!");
  } finally {
    // Keep the server running
  }
}
run().catch(console.dir);

// Root route
app.get('/', (req, res) => {
  res.send('Hello World!');
});

// Start server
app.listen(port, () => {
  console.log(` Server running on port ${port}`);
});




const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const app = express();
const port = process.env.PORT || 5000;


app.use(cors());
app.use(express.json());


app.get("/", (req, res) => {
  res.send("Express server is running successfully");
});


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.fkxbfk7.mongodb.net/?appName=Cluster0`;



const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});
async function run() {
  try {
  
    await client.connect();
   const db = client.db("movieMasterDB");
    const usersCollection = db.collection("users");
    const movieCollection = db.collection("movies");
    const slidersCollection = db.collection("sliders");



    // get all movies 
    app.get("/movies", async (req, res) => {
      const cursor = movieCollection.find();
      const result = await cursor.toArray();
      res.send(result);
    });

    // Top rated movies
    app.get("/movies/top-rated", async (req, res) => {
      const cursor = movieCollection.find().sort({ rating: -1 }).limit(5);
      const result = await cursor.toArray();
      res.send(result);
    });

    // Recently added movies
    app.get("/movies/recently-added", async (req, res) => {
      const cursor = movieCollection.find().sort({ addedAt: -1 }).limit(6);
      const result = await cursor.toArray();
      res.send(result);
    });

    // Filter movies by genre and rating range
    app.get("/movies/filter", async (req, res) => {
  try {
    const { genres, minRating, maxRating } = req.query;

    const query = {};


    if (genres) {
      const genreArray = genres.split(","); // ["Action", "Comedy"]
      query.genre = { $in: genreArray };
    }

    if (minRating || maxRating) {
      query.rating = {};
      if (minRating) query.rating.$gte = parseFloat(minRating);
      if (maxRating) query.rating.$lte = parseFloat(maxRating);
    }

    const movies = await movieCollection.find(query).toArray();
    res.send(movies);
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: "Failed to fetch filtered movies" });
  }
});


    // Add a movie
    app.post("/movies/add", async (req, res) => {
      const newMovie = req.body;
      const result = await movieCollection.insertOne(newMovie);
      res.send(result);
    });
    //View movie details
    app.get("/movies/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await movieCollection.findOne(query);
      res.send(result);
    });

    // Update movie (owner only)
    app.put("/movies/update/:id", async (req, res) => {
      const id = req.params.id;
        const updatedMovie = req.body;
        const filter = { _id: new ObjectId(id) };
        const options = { upsert: true };
        const movie = {
          $set: {
            title: updatedMovie.title,
            rating: updatedMovie.rating,
            director: updatedMovie.director,
            cast: updatedMovie.cast,
            duration: updatedMovie.duration,
            plot_summery: updatedMovie.plot_summary,
            language: updatedMovie.language,
            country: updatedMovie.language,
            genre: updatedMovie.genre,
            releaseYear: updatedMovie.releaseYear,
            description: updatedMovie.description,
            posterUrl: updatedMovie.posterUrl,
            addedBy: updatedMovie.addedBy,
            },
        };
        const result = await movieCollection.updateOne(filter, movie, options);
        res.send(result);
    });

    // Delete movie (owner only)
    app.delete("/movies/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await movieCollection.deleteOne(query);
      res.send(result);
    });

    // users related api
    app.post("/users",  async (req, res) => {
      const newUser = req.body;
      const email = newUser.email;
      const query = {email: email};
      const existingUser = await usersCollection.findOne(query);
      if(existingUser){
        return res.send({message: 'User already exists'});
      }
      else{
       const result = await usersCollection.insertOne(newUser);
      res.send(result);
      }
      
    });
    // get users
    app.get("/users", async (req, res) => {
      const email = req.query.email;
      const query = {};
      if (email) {
        query.email = email;
      }
      const cursor = usersCollection.find(query);
      const result = await cursor.toArray();
      res.send(result);
    });

    // sliders related api
    app.get("/sliders", async (req, res) => {
      const cursor = slidersCollection.find();
      const result = await cursor.toArray();
      res.send(result);
    });

    // slider post
    app.post("/sliders", async (req, res) => {
      const newSlider = req.body;
      const result = await slidersCollection.insertOne(newSlider);
      res.send(result);
    });
    

    // await client.db("admin").command({ ping: 1 }); for vercel deploy commit it
    //console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
   
  }
}
run().catch(console.dir);

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

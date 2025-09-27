import { MongoClient } from "mongodb";

const uri = process.env.MONGO_URI || "mongodb://localhost:27017"; 
const client = new MongoClient(uri);

let db;

async function connectDB() {
  if (!db) {
    try {
      await client.connect();
      console.log("✅ Conectado a MongoDB");
      db = client.db("AH20232CP1");
    } catch (err) {
      console.error("❌ Error al conectar a MongoDB:", err);
      throw err;
    }
  }
  return db;
}

export { connectDB };

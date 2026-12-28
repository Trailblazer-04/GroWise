import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const options = {};

let client;
let clientPromise;

if (!uri) {
  clientPromise = null;
} else if (process.env.NODE_ENV === "development") {
  if (!global._GroWiseMongoClientPromise) {
    client = new MongoClient(uri, options);
    global._GroWiseMongoClientPromise = client.connect();
  }
  clientPromise = global._GroWiseMongoClientPromise;
} else {
  client = new MongoClient(uri, options);
  clientPromise = client.connect();
}

let indexesPromise = null;

async function ensureIndexes(db) {
  if (!indexesPromise) {
    indexesPromise = Promise.all([
      db.collection("users").createIndex({ email: 1 }, { unique: true }),
      db.collection("financeData").createIndex({ userId: 1 }, { unique: true }),
      db.collection("aiIntelligence").createIndex({ userId: 1 }, { unique: true }),
      db.collection("passwordOtps").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      db.collection("passwordOtps").createIndex({ email: 1, createdAt: -1 }),
    ]).catch((err) => {
      console.error("Failed to ensure MongoDB indexes:", err);
      indexesPromise = null;
    });
  }
  await indexesPromise;
}

export async function getDb() {
  if (!clientPromise) {
    throw new Error("MONGODB_URI is not configured.");
  }
  const connectedClient = await clientPromise;
  const db = connectedClient.db();
  await ensureIndexes(db);
  return db;
}

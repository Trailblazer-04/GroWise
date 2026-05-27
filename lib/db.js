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

export async function getDb() {
  if (!clientPromise) {
    throw new Error("MONGODB_URI is not configured.");
  }
  const connectedClient = await clientPromise;
  return connectedClient.db();
}

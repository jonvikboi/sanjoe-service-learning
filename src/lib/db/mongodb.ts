import { MongoClient, Db } from "mongodb";
import mongoose from "mongoose";
import dns from "dns";

const dbName = process.env.MONGODB_DB_NAME || "sadanlearn";

function getMongoUri(): string {
  const uri = process.env.MONGODB_URI;
  if (!uri && process.env.NODE_ENV === "production") {
    throw new Error("Please define the MONGODB_URI environment variable.");
  }
  const resolved = uri || "mongodb://localhost:27017";
  if (resolved.startsWith("mongodb+srv://")) {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
  }
  return resolved;
}

/* -------------------------------------------------------------------------- */
/*                     MongoDB Native Client Singleton                        */
/* -------------------------------------------------------------------------- */

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
  var mongooseConn: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null } | undefined;
}

function createClientPromise(): Promise<MongoClient> {
  const uri = getMongoUri();

  if (!global._mongoClientPromise) {
    const client = new MongoClient(uri);
    global._mongoClientPromise = client.connect();
  }
  return global._mongoClientPromise;
}

/**
 * Returns the connected native MongoClient instance.
 */
export async function getMongoClient(): Promise<MongoClient> {
  return createClientPromise();
}

/**
 * Returns the default SadanLearn database instance.
 */
export async function getDb(): Promise<Db> {
  const connectedClient = await getMongoClient();
  return connectedClient.db(dbName);
}

/* -------------------------------------------------------------------------- */
/*                         Mongoose Connection Cache                          */
/* -------------------------------------------------------------------------- */

let cached = global.mongooseConn;

if (!cached) {
  cached = global.mongooseConn = { conn: null, promise: null };
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cached!.conn) {
    return cached!.conn;
  }

  if (!cached!.promise) {
    const opts = {
      bufferCommands: false,
      dbName,
    };

    cached!.promise = mongoose.connect(getMongoUri(), opts).then((mongooseInstance) => {
      return mongooseInstance;
    });
  }

  try {
    cached!.conn = await cached!.promise;
  } catch (e) {
    cached!.promise = null;
    throw e;
  }

  return cached!.conn;
}

export { dbName };
export default getMongoClient;

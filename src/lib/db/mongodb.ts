import { MongoClient, Db } from "mongodb";
import mongoose from "mongoose";

const dbName = process.env.MONGODB_DB_NAME || "sadanlearn";

function getMongoUri(): string {
  if (!process.env.MONGODB_URI) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Please define the MONGODB_URI environment variable.");
    }
    return "mongodb://localhost:27017";
  }
  return process.env.MONGODB_URI;
}

/* -------------------------------------------------------------------------- */
/*                     MongoDB Native Client Singleton                        */
/* -------------------------------------------------------------------------- */

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
  // eslint-disable-next-line no-var
  var mongooseConn: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null } | undefined;
}

function createClientPromise(): Promise<MongoClient> {
  const uri = getMongoUri();
  if (process.env.NODE_ENV === "development") {
    if (!global._mongoClientPromise) {
      const client = new MongoClient(uri);
      global._mongoClientPromise = client.connect();
    }
    return global._mongoClientPromise;
  }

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

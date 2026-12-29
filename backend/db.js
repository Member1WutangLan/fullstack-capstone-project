const { MongoClient } = require("mongodb");
const client = new MongoClient(
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/giftlink",
  { serverSelectionTimeoutMS: 5000 },
);
let ready;
async function open() {
  await client.connect();
  const db = client.db();
  await db.collection("users").createIndex({ email: 1 }, { unique: true });
  return db;
}
function connectToDatabase() {
  return (ready ||= open().catch((e) => {
    ready = null;
    throw e;
  }));
}
module.exports = { connectToDatabase, client };

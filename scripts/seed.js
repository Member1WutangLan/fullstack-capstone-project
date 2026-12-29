const { client, connectToDatabase } = require("../backend/db");
const rows = [
  ["Oak side table", "Furniture", "Solid oak with a small water ring."],
  ["Ceramic mugs", "Kitchen", "Four blue glazed mugs."],
  ["Plant pots", "Garden", "Three terracotta pots with drainage holes."],
  ["Desk speakers", "Electronics", "USB powered stereo pair."],
  ["Woven rug", "Home", "Flat weave cotton rug, washed."],
  ["Field guides", "Books", "Two guides to desert birds."],
  ["Patio bench", "Furniture", "Folding bench for two."],
  ["Stock pot", "Kitchen", "Eight quart stainless steel with lid."],
  ["Watering can", "Garden", "Green metal can with removable rose."],
  ["USB keyboard", "Electronics", "Full size wired keyboard."],
  ["Linen curtains", "Home", "Pair of natural linen panels."],
  ["Bread cookbook", "Books", "Illustrated baking guide."],
  ["Reading lamp", "Home", "Adjustable brass lamp with LED bulb."],
  ["Basil seedlings", "Garden", "Six small starts ready for planting."],
  ["French press", "Kitchen", "Glass coffee press with steel filter."],
  ["Walnut chair", "Furniture", "Curved wood back and a woven seat."],
];
async function seed() {
  const db = await connectToDatabase();
  const gifts = db.collection("gifts");
  const result = await gifts.bulkWrite(
    rows.map(([name, category, description], i) => ({
      updateOne: {
        filter: { seed: i },
        update: {
          $setOnInsert: {
            name,
            category,
            description,
            location: [
              "Sam Hughes",
              "Armory Park",
              "West University",
              "Barrio Viejo",
            ][i % 4],
            available: true,
            comments: [],
          },
        },
        upsert: true,
      },
    })),
  );
  console.log(
    "MongoDB",
    (await db.command({ buildInfo: 1 })).version,
    db.databaseName + ".gifts",
  );
  console.log("Documents imported:", result.upsertedCount);
  console.log("Documents in collection:", await gifts.countDocuments());
}
if (require.main === module) seed().finally(() => client.close());
module.exports = seed;

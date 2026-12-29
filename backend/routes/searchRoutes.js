const router = require("express").Router();
const { connectToDatabase } = require("../db");
const { keywords } = require("../../sentiment");
router.get("/", async (req, res) => {
  const { category, q } = req.query;
  const filter = {};
  if (typeof category === "string" && category) filter.category = category;
  const words = typeof q === "string" ? keywords(q) : [];
  if (words.length)
    filter.$and = words.map((word) => ({
      $or: ["name", "description", "location"].map((field) => ({
        [field]: { $regex: word, $options: "i" },
      })),
    }));
  const db = await connectToDatabase();
  res.json(
    await db
      .collection("gifts")
      .find(filter, { projection: { comments: 0 } })
      .sort({ _id: -1 })
      .toArray(),
  );
});
module.exports = router;

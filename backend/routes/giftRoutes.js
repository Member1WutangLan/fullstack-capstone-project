const { sentiment } = require("../../sentiment");
const router = require("express").Router();
const { ObjectId } = require("mongodb");
const { connectToDatabase } = require("../db");
const { requireUser, clean } = require("./authRoutes");
const gifts = async () => (await connectToDatabase()).collection("gifts");
const categories = [
  "Furniture",
  "Kitchen",
  "Garden",
  "Electronics",
  "Home",
  "Books",
];
router.get("/", async (req, res) =>
  res.json(
    await (
      await gifts()
    )
      .find({}, { projection: { comments: 0 } })
      .sort({ _id: -1 })
      .toArray(),
  ),
);
router.post("/", requireUser, async (req, res) => {
  const item = {};
  for (const key of ["name", "category", "description", "location"]) {
    item[key] = clean(req.body?.[key]);
    if (!item[key] || item[key].length > (key === "description" ? 500 : 70))
      return res.status(400).json({ error: "Check listing fields." });
  }
  if (!categories.includes(item.category))
    return res.status(400).json({ error: "Choose a category." });
  const result = await (
    await gifts()
  ).insertOne({ ...item, owner: req.uid, comments: [], available: true });
  res.status(201).json({ _id: result.insertedId });
});
router.param("id", (req, res, next, id) => {
  if (!ObjectId.isValid(id))
    return res.status(400).json({ error: "Invalid item ID." });
  req.item = new ObjectId(id);
  next();
});
router.get("/:id", async (req, res) => {
  const gift = await (await gifts()).findOne({ _id: req.item });
  if (!gift) return res.status(404).json({ error: "Item not found." });
  res.json(gift);
});
router.post("/:id/comments", requireUser, async (req, res) => {
  const text = clean(req.body?.text);
  if (!text || text.length > 500)
    return res.status(400).json({ error: "Write up to 500 characters." });
  const user = await (
    await connectToDatabase()
  )
    .collection("users")
    .findOne({ _id: req.uid });
  if (!user) return res.sendStatus(401);
  const comment = {
    name: user.name,
    text,
    sentiment: sentiment(text),
    date: new Date(),
  };
  const result = await (
    await gifts()
  ).updateOne({ _id: req.item }, { $push: { comments: comment } });
  if (!result.matchedCount)
    return res.status(404).json({ error: "Item not found." });
  res.status(201).json(comment);
});
router.patch("/:id/claim", requireUser, async (req, res) => {
  const result = await (
    await gifts()
  ).updateOne(
    { _id: req.item, available: true, owner: { $ne: req.uid } },
    { $set: { available: false, claimedBy: req.uid } },
  );
  if (!result.modifiedCount)
    return res.status(409).json({ error: "Unavailable or your own listing." });
  res.json({ message: "Reserved" });
});
module.exports = router;

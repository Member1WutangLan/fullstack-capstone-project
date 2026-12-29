const router = require("express").Router();
const { connectToDatabase } = require("../db");
const { ObjectId } = require("mongodb");
const bcrypt = require("bcryptjs"),
  jwt = require("jsonwebtoken");
const secret = process.env.JWT_SECRET;
if (!secret || secret.length < 32)
  throw Error("Set JWT_SECRET to a random secret of at least 32 characters");
const clean = (x) => (typeof x === "string" ? x.trim() : "");
function requireUser(req, res, next) {
  try {
    const token = req.get("Authorization")?.match(/^Bearer (.+)$/)?.[1];
    req.uid = new ObjectId(
      jwt.verify(token, secret, { algorithms: ["HS256"] }).sub,
    );
  } catch {
    return res.status(401).json({ error: "Please sign in again." });
  }
  next();
}
function session(res, user) {
  const { name, email, _id } = user;
  res.json({
    name,
    email,
    token: jwt.sign({}, secret, { subject: String(_id), expiresIn: "1h" }),
  });
}
router.use(
  require("express-rate-limit").rateLimit({
    windowMs: 60000,
    limit: 30,
    message: { error: "Try again in one minute." },
  }),
);
router.post("/register", async (req, res) => {
  const name = clean(req.body?.name),
    email = clean(req.body?.email).toLowerCase(),
    password = req.body?.password;
  if (
    !name ||
    name.length > 60 ||
    !/^\S+@\S+\.\S+$/.test(email) ||
    email.length > 254 ||
    typeof password !== "string" ||
    password.length < 8 ||
    Buffer.byteLength(password) > 72
  )
    return res
      .status(400)
      .json({
        error: "Enter a name, valid email and password of 8 to 72 bytes.",
      });
  const db = await connectToDatabase();
  try {
    await db
      .collection("users")
      .insertOne({ name, email, hash: await bcrypt.hash(password, 12) });
    res.status(201).json({ message: "Registration successful", name, email });
  } catch (e) {
    if (e.code === 11000)
      return res.status(409).json({ error: "Email already registered." });
    throw e;
  }
});
router.post("/login", async (req, res) => {
  const db = await connectToDatabase();
  const user = await db
    .collection("users")
    .findOne({ email: clean(req.body?.email).toLowerCase() });
  const password = req.body?.password;
  if (
    !user ||
    typeof password !== "string" ||
    Buffer.byteLength(password) > 72 ||
    !(await bcrypt.compare(password, user.hash))
  )
    return res.status(401).json({ error: "Incorrect email or password." });
  session(res, user);
});
router.put("/update", requireUser, async (req, res) => {
  const name = clean(req.body?.name);
  if (!name || name.length > 60)
    return res.status(400).json({ error: "Enter a display name." });
  const db = await connectToDatabase();
  const user = await db
    .collection("users")
    .findOneAndUpdate(
      { _id: req.uid },
      { $set: { name } },
      { returnDocument: "after" },
    );
  if (!user) return res.sendStatus(401);
  session(res, user);
});
module.exports = { router, requireUser, clean };

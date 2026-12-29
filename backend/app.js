const express = require("express");
const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "16kb" }));
app.use("/api/auth", require("./routes/authRoutes").router);
app.use("/api/gifts", require("./routes/giftRoutes"));
app.use("/api/search", require("./routes/searchRoutes"));
app.use(express.static("dist"));
app.use((err, req, res, next) =>
  res
    .status(err.status || 500)
    .json({ error: err.status ? "Invalid request." : "Service error." }),
);
if (require.main === module)
  require("./db")
    .connectToDatabase()
    .then(() =>
      app.listen(process.env.PORT || 3000, () => console.log("GiftLink ready")),
    );
module.exports = app;

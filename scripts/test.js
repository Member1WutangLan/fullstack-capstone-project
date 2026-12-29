const test = require("node:test"),
  assert = require("node:assert/strict");
const { randomBytes } = require("node:crypto");
process.env.JWT_SECRET = randomBytes(32).toString("hex");
process.env.MONGO_URI =
  "mongodb://127.0.0.1:27017/giftlink_test_" + randomBytes(8).toString("hex");
const { client, connectToDatabase } = require("../backend/db");
const app = require("../backend/app");
test("GiftLink integration", async (t) => {
  const db = await connectToDatabase();
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(async () => {
    server.close();
    await db.dropDatabase();
    await client.close();
  });
  await require("./seed")();
  async function call(path, status = 200, method = "GET", body, token) {
    const response = await fetch(
      "http://127.0.0.1:" + server.address().port + "/api/" + path,
      {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? "Bearer " + token : "",
        },
        body: JSON.stringify(body),
      },
    );
    assert.equal(response.status, status, path);
    return response.json();
  }
  const gifts = await call("gifts");
  const path = "gifts/" + gifts[0]._id;
  await t.test(
    "16 items, details, invalid ID and category filter",
    async () => {
      assert.equal(gifts.length, 16);
      assert.equal((await call(path)).name, gifts[0].name);
      await call("gifts/invalid", 400);
      assert.equal(
        (await call("search?category=Garden&q=basil"))[0].name,
        "Basil seedlings",
      );
      assert.equal((await call("search?category=Kitchen&q=basil")).length, 0);
    },
  );
  const tokens = [];
  await t.test(
    "Registration, duplicate rejection, login and authenticated update",
    async () => {
      for (let i = 0; i < 2; i++) {
        const body = {
          name: "Tester",
          email: i + "@example.com",
          password: "testOnly123",
        };
        await call("auth/register", 201, "POST", body);
        await call("auth/register", 409, "POST", body);
        await call("auth/login", 401, "POST", { ...body, password: "wrong" });
        tokens.push((await call("auth/login", 200, "POST", body)).token);
      }
      await call("auth/update", 401, "PUT", { name: "Pat" });
      assert.equal(
        (await call("auth/update", 200, "PUT", { name: "Pat" }, tokens[0]))
          .name,
        "Pat",
      );
    },
  );
  await t.test(
    "Authenticated listing and owner reservation rejection",
    async () => {
      const item = await call(
        "gifts",
        201,
        "POST",
        {
          name: "Stool",
          category: "Furniture",
          description: "Wood",
          location: "Tucson",
        },
        tokens[0],
      );
      await call(
        "gifts/" + item._id + "/claim",
        409,
        "PATCH",
        undefined,
        tokens[0],
      );
    },
  );
  await t.test("Both simultaneous comments survive", async () => {
    await Promise.all(
      tokens.map((token) =>
        call(path + "/comments", 201, "POST", { text: "Interested" }, token),
      ),
    );
    assert.equal((await call(path)).comments.length, 2);
  });
  await t.test("Only one simultaneous reservation succeeds", async () => {
    const results = await Promise.all(
      tokens.map((token) =>
        fetch(
          "http://127.0.0.1:" +
            server.address().port +
            "/api/" +
            path +
            "/claim",
          { method: "PATCH", headers: { Authorization: "Bearer " + token } },
        ),
      ),
    );
    assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
  });
});
test("Natural sentiment labels", () => {
  const { sentiment } = require("../sentiment");
  assert.equal(sentiment("good"), "positive");
  assert.equal(sentiment("bad"), "negative");
  assert.equal(sentiment(""), "neutral");
});

# GiftLink

[Open the live demo](https://member1wutanglan.github.io/fullstack-capstone-project/)

The GitHub Pages demo supports browsing, search and item details using sample data. Run the full application below for accounts, reservations and comments.

Give away household goods and reserve free items in Tucson. This independent implementation uses original React components and 16 fictional listings.

## Run on a Mac

Install Docker Desktop and start it. Open Terminal in the extracted fullstack-capstone-project folder. Run the first command once to create a private signing secret.

```bash
test -f .env || echo "JWT_SECRET=$(openssl rand -hex 32)" > .env
docker compose up --build -d
docker compose logs app
```

Open http://localhost:3000 when the logs show GiftLink ready. Select Get Started to browse. Select Sign in and then Create an account to post, comment, reserve and edit your display name. Sign in again after refreshing. Run `docker compose down` to stop services. Data stays in a Docker volume.

## Run without Docker

Use Node.js 24 and a running MongoDB 7 server at 127.0.0.1 port 27017. Generate .env as above. For another database export MONGO_URI with its database name before seeding and starting.

```bash
npm ci
npm run build
npm run seed
node --env-file=.env backend/app.js
```

Run `npm test` in a second terminal with a local MongoDB server. The suite creates and removes its own randomly named test database. Repeating the seed preserves existing entries.

## How it works

Express serves the built React frontend and JSON APIs on one origin. MongoDB stores users with a unique email index and bcrypt password hashes. Login returns a one-hour JWT held in React memory. Login needs no prior token, so its Authorization header is empty. Protected requests send a Bearer token. Public comments are appended atomically with $push. A conditional update changes available from true to false for a single reservation. Natural tokenizes search terms and classifies comments by sentiment. The category filter uses the exact category name.

| Method | Path | Purpose |
|---|---|---|
| GET, POST | /api/gifts | Browse or post a gift |
| GET | /api/gifts/:id | Read a listing and comments |
| POST | /api/gifts/:id/comments | Add a public comment |
| PATCH | /api/gifts/:id/claim | Reserve an item |
| GET | /api/search?category=Garden&q=basil | Search listings |
| POST | /api/auth/register | Create account with name, email and password |
| POST | /api/auth/login | Sign in with email and password |
| PUT | /api/auth/update | Change display name |

## Deploy for the landing page

Use a Docker hosting service such as IBM Cloud Code Engine. Build the Dockerfile from the repository root, set the listening port to 3000, and configure MONGO_URI and JWT_SECRET as secrets. Use an accessible MongoDB database with its name in the URI. Seed that database once with `npm run seed` in an environment with MONGO_URI set. The Dockerfile starts the app without seeding. Enable HTTPS and check the public URL and Get Started button. This is a coursework demo. Use disposable accounts and avoid personal details in public comments.


FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY frontend frontend
RUN npm run build && npm prune --omit=dev
FROM node:24-bookworm-slim
WORKDIR /app
COPY --from=build /app/node_modules node_modules
COPY --from=build /app/dist dist
COPY backend backend
COPY sentiment sentiment
COPY scripts/seed.js scripts/seed.js
COPY package.json .
USER node
ENV NODE_ENV=production PORT=3000
EXPOSE 3000
CMD ["node","backend/app.js"]

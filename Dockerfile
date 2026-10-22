# Build the static Astro site, then serve it with a tiny zero-dep Node server.
FROM node:22.23.4-alpine AS build
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci || npm install
COPY . .
RUN npm run build

FROM node:22.23.4-alpine AS run
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/dist ./dist
COPY serve.mjs ./
# deploycloud injects PORT; the server binds 0.0.0.0:$PORT.
EXPOSE 3000
CMD ["node", "serve.mjs"]

# ---- Build Stage ----
FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json ./
RUN npm ci
COPY tsconfig.json tsconfig.server.json vite.config.ts ./
COPY src/ src/
COPY server/ server/
COPY index.html ./
RUN npm run build
# Build server for Node ESM
RUN npx tsc -p tsconfig.server.json

# ---- Runtime Stage ----
FROM node:22-alpine
RUN apk add --no-cache tini
WORKDIR /app

COPY --from=builder /app/dist-client ./dist-client
COPY --from=builder /app/dist-server ./server
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules

EXPOSE 3001

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "server/index.js"]

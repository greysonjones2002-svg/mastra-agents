# Debian slim, not Alpine: DuckDB ships glibc native bindings.
FROM node:22-bookworm-slim AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM node:22-bookworm-slim AS runtime
ENV NODE_ENV=production \
    MASTRA_HOST=0.0.0.0 \
    PORT=4111 \
    DATA_DIR=/data \
    WORKSPACE_DIR=/data/workspace \
    MASTRA_STUDIO_PATH=/app/studio \
    MASTRA_SKIP_DOTENV=true
WORKDIR /app
COPY --from=build --chown=node:node /src/.mastra/output ./
RUN mkdir -p /data/workspace && chown -R node:node /data
USER node
VOLUME ["/data"]
EXPOSE 4111
CMD ["node", "index.mjs"]

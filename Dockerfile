# syntax=docker/dockerfile:1
FROM --platform=$BUILDPLATFORM node:24.24.0-alpine3.25 AS frontend
WORKDIR /home/node/app/request-generator
COPY package.json package-lock.json ./
RUN --mount=type=cache,id=request-generator-npm,target=/root/.npm,sharing=locked \
    npm ci --prefer-offline --no-audit
COPY .env* index.html vite.config.ts vite.production.config.ts ./
COPY public ./public
COPY src ./src
RUN GOMAXPROCS=2 UV_THREADPOOL_SIZE=2 npm run build -- --config vite.production.config.ts \
    && mv build/public-settings.json ./

FROM --platform=$BUILDPLATFORM node:24.24.0-alpine3.25 AS server-dependencies
WORKDIR /app
COPY package.runtime.json ./package.json
COPY package-lock.runtime.json ./package-lock.json
RUN --mount=type=cache,id=request-generator-npm,target=/root/.npm,sharing=locked \
    npm ci --omit=dev --prefer-offline

FROM node:24.24.0-alpine3.25 AS runtime-base
RUN apk add --no-network alpine-baselayout-data \
    && rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx \
              /usr/local/bin/yarn /usr/local/bin/yarnpkg /opt/yarn-* \
    && apk del --no-network alpine-baselayout busybox busybox-binsh ssl_client

# Copy the cleaned filesystem so the build tools are absent from every shipped layer.
FROM scratch
COPY --from=runtime-base / /
WORKDIR /home/node/app/request-generator
COPY --from=server-dependencies --chown=node:node /app/node_modules ./node_modules
COPY --from=frontend --chown=node:node /home/node/app/request-generator/build ./build
COPY --from=frontend --chown=node:node /home/node/app/request-generator/public-settings.json ./
COPY --chown=node:node serve-production.mjs healthcheck.mjs ./

ARG VITE_URL
ENV VITE_URL=$VITE_URL
ENV NODE_ENV=production
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --start-period=15s --timeout=10m --retries=10 \
    CMD ["node", "--use-system-ca", "healthcheck.mjs"]
CMD ["node", "serve-production.mjs"]

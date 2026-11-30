# Build
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Execução (somente o servidor gerado em .output)
FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3010
COPY --from=build /app/.output ./.output
USER node
EXPOSE 3010
# NUXT_PUBLIC_API_BASE e NUXT_PUBLIC_SITE_URL são lidos em tempo de execução.
CMD ["node", ".output/server/index.mjs"]

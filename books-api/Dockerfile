# Builder image
FROM node:23-bookworm-slim AS books-service-builder
WORKDIR /tmp
ENV NODE_ENV=development
COPY . .
RUN rm -rf .env
RUN rm -rf ./dist
RUN npm install
RUN npm run build

# Dist image
FROM node:23-bookworm-slim AS books-service-runner
WORKDIR /app
ENV NODE_ENV=production
COPY package.json .
COPY --from=books-service-builder /tmp/dist ./dist
RUN npm install
RUN apt update && apt install wget --yes
EXPOSE 3000
CMD ["npm", "start"]

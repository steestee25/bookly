# Builder image
FROM node:23-bookworm-slim AS frontend-ui-builder
WORKDIR /tmp
ENV NODE_ENV=development
COPY . .
RUN rm -rf ./dist
RUN npm install
RUN npm run build

# Dist image
FROM node:23-bookworm-slim AS frontend-ui-runner
WORKDIR /app
ENV NODE_ENV=production
COPY package.json .
COPY --from=frontend-ui-builder /tmp/dist ./dist
RUN npm install
EXPOSE 3000
CMD ["npm", "start"]

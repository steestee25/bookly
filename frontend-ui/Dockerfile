# Builder image
FROM node:23-bookworm-slim AS frontend-ui-builder
WORKDIR /tmp
ENV NODE_ENV=development
COPY . .
RUN rm -rf ./dist
RUN rm -rf .env
RUN npm install
RUN npm run build
RUN cp error-pages/*.html ./dist

# Dist image
FROM nginx AS frontend-ui-runner
COPY --from=frontend-ui-builder /tmp/dist /usr/share/nginx/html
COPY --from=frontend-ui-builder /tmp/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80

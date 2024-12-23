FROM postgres:14-alpine AS readings-postgres
COPY init.sql /docker-entrypoint-initdb.d/init.sql
EXPOSE 5432

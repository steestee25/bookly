#!/bin/bash
function build-image() {
  IMAGE=$1
  docker build ../$IMAGE/ --tag $IMAGE
}

set -e
echo "Se non viene stampato nient'altro devi far partire l'ammasso di minikube"
eval $(minikube docker-env)
echo "Sei entrato in minikube"
build-image advices-api
build-image advices-postgres
build-image advices-redis
build-image books-api
build-image books-postgres
build-image olcache-redis
build-image olcache-api
build-image frontend-ui
build-image readings-api
build-image readings-postgres
build-image users-api
build-image users-postgres

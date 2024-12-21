#!/bin/bash
function build-image() {
  IMAGE=$1
  docker build $IMAGE/ --tag $IMAGE
}

set -e
echo "Se non viene stampato nient'altro devi far partire l'ammasso di minikube"
eval $(minikube docker-env)
echo "Sei entrato in minikube"
build-image books-postgres
build-image books-service

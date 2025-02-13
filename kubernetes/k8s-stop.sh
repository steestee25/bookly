#!/bin/bash
function kubectl_delete() {
  FILE=$1
  kubectl delete -f $FILE --wait
}

function delete_type_A() {
  NAME=$1
  kubectl_delete $NAME-api/service.yml
  kubectl_delete $NAME-api/deployment.yml
  kubectl_delete $NAME-postgres/service.yml
  kubectl_delete $NAME-postgres/statefulset.yml
  kubectl_delete $NAME-postgres/secret.yml
}

function delete_type_B() {
  NAME=$1
  kubectl_delete $NAME/service.yml
  kubectl_delete $NAME/deployment.yml
}

function delete_type_C() {
  NAME=$1
  kubectl_delete $NAME-api/service.yml
  kubectl_delete $NAME-api/deployment.yml
  kubectl_delete $NAME-postgres/service.yml
  kubectl_delete $NAME-postgres/statefulset.yml
  kubectl_delete $NAME-postgres/secret.yml
  kubectl_delete $NAME-redis/service.yml
  kubectl_delete $NAME-redis/statefulset.yml
  kubectl_delete $NAME-redis/config-map.yml
}

function delete_type_D() {
  NAME=$1
  kubectl_delete $NAME/service.yml
  kubectl_delete $NAME/statefulset.yml
}

set -e
kubectl_delete ingress.yml
delete_type_B frontend-ui
delete_type_D olcache-api
delete_type_A books
delete_type_A users
delete_type_A readings
delete_type_C advices
kubectl_delete secrets/secret.yml

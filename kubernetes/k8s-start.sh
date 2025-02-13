#!/bin/bash
function kubectl_apply() {
  FILE=$1
  kubectl apply -f $FILE --wait
}

function apply_type_A() {
  NAME=$1
  kubectl_apply $NAME-postgres/secret.yml
  kubectl_apply $NAME-postgres/statefulset.yml
  kubectl_apply $NAME-postgres/service.yml
  kubectl_apply $NAME-api/deployment.yml
  kubectl_apply $NAME-api/service.yml
}

function apply_type_B() {
  NAME=$1
  kubectl_apply $NAME/deployment.yml
  kubectl_apply $NAME/service.yml
}

function apply_type_C() {
  NAME=$1
  kubectl_apply $NAME-redis/config-map.yml
  kubectl_apply $NAME-redis/statefulset.yml
  kubectl_apply $NAME-redis/service.yml
  kubectl_apply $NAME-postgres/secret.yml
  kubectl_apply $NAME-postgres/statefulset.yml
  kubectl_apply $NAME-postgres/service.yml
  kubectl_apply $NAME-api/deployment.yml
  kubectl_apply $NAME-api/service.yml
}

function apply_type_D() {
  NAME=$1
  kubectl_apply $NAME/statefulset.yml
  kubectl_apply $NAME/service.yml
}

set -e
kubectl_apply secrets/secret.yml
apply_type_A books
apply_type_A users
apply_type_A readings
apply_type_C advices
apply_type_B frontend-ui
apply_type_D olcache-api
kubectl_apply ingress.yml

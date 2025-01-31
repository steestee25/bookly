#!/bin/bash

function apply_type_A() {
  NAME=$1
  kubectl apply -f $NAME-postgres/secret.yml
  kubectl apply -f $NAME-postgres/statefulset.yml
  kubectl apply -f $NAME-postgres/service.yml
  kubectl apply -f $NAME-api/deployment.yml
  kubectl apply -f $NAME-api/service.yml
}

function apply_type_B() {
  NAME=$1
  kubectl apply -f $NAME/deployment.yml
  kubectl apply -f $NAME/service.yml
}

function apply_type_C() {
  NAME=$1
  kubectl apply -f $NAME-redis/config-map.yml
  kubectl apply -f $NAME-redis/statefulset.yml
  kubectl apply -f $NAME-redis/service.yml
  kubectl apply -f $NAME-postgres/secret.yml
  kubectl apply -f $NAME-postgres/statefulset.yml
  kubectl apply -f $NAME-postgres/service.yml
  kubectl apply -f $NAME-api/deployment.yml
  kubectl apply -f $NAME-api/service.yml
}

function apply_type_D() {
  NAME=$1
  kubectl apply -f $NAME/statefulset.yml
  kubectl apply -f $NAME/service.yml
}

set -e
kubectl apply -f secrets/secret.yml
apply_type_A books
apply_type_A users
apply_type_A readings
apply_type_C advices
apply_type_B frontend-ui
apply_type_D olcache-api
kubectl apply -f ingress.yml

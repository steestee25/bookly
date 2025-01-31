#!/bin/bash

function delete_type_A() {
  NAME=$1
  kubectl delete -f $NAME-api/service.yml
  kubectl delete -f $NAME-api/deployment.yml
  kubectl delete -f $NAME-postgres/service.yml
  kubectl delete -f $NAME-postgres/statefulset.yml
  kubectl delete -f $NAME-postgres/secret.yml
}

function delete_type_B() {
  NAME=$1
  kubectl delete -f $NAME/service.yml
  kubectl delete -f $NAME/deployment.yml
}

function delete_type_C() {
  NAME=$1
  kubectl delete -f $NAME-api/service.yml
  kubectl delete -f $NAME-api/deployment.yml
  kubectl delete -f $NAME-postgres/service.yml
  kubectl delete -f $NAME-postgres/statefulset.yml
  kubectl delete -f $NAME-postgres/secret.yml
  kubectl delete -f $NAME-redis/service.yml
  kubectl delete -f $NAME-redis/statefulset.yml
  kubectl delete -f $NAME-redis/config-map.yml
}

function delete_type_D() {
  NAME=$1
  kubectl delete -f $NAME/service.yml
  kubectl delete -f $NAME/statefulset.yml
}

set -e
kubectl delete -f ingress.yml
delete_type_B frontend-ui
delete_type_D olcache-api
delete_type_A books
delete_type_A users
delete_type_A readings
delete_type_C advices
kubectl delete -f secrets/secret.yml

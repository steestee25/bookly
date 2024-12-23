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

set -e
apply_type_A books
apply_type_A users
apply_type_A readings
apply_type_A advices
apply_type_B frontend-ui
kubectl apply -f ingress.yml

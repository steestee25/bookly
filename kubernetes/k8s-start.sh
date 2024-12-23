#!/bin/bash
set -e
kubectl apply -f books-postgres/secret.yml
kubectl apply -f books-postgres/statefulset.yml
kubectl apply -f books-postgres/service.yml
kubectl apply -f books-api/deployment.yml
kubectl apply -f books-api/service.yml
kubectl apply -f ingress.yml

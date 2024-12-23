#!/bin/bash
set -e
kubectl delete -f books-api/service.yml
kubectl delete -f books-api/deployment.yml
kubectl delete -f books-postgres/service.yml
kubectl delete -f books-postgres/statefulset.yml
kubectl delete -f books-postgres/secret.yml
kubectl delete -f ingress.yml

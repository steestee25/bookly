#!/bin/bash
set -e
kubectl delete -f books-deployment.yml
kubectl delete -f ingress.yml

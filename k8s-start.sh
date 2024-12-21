#!/bin/bash
set -e
kubectl apply -f books-deployment.yml
kubectl apply -f ingress.yml

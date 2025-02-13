#!/bin/bash
set -e

if [ -z "$(minikube status -o json | grep 'Running')" ]; then
  minikube start
  minikube addons enable ingress
else
  echo 'Minikube is Up and Running';
fi

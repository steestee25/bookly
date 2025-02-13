#!/bin/bash

if [ -z "$(kubectl get deployments.apps | grep 'frontend-ui-deployment')" ]; then
  ./k8s-start.sh
else
  ./k8s-start.sh
  ./k8s-rollout.sh
fi

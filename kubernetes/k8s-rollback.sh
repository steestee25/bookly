#!/bin/bash

kubectl rollout undo deployments
kubectl rollout status deployments
kubectl rollout undo statefulset
kubectl rollout status statefulset

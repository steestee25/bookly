#!/bin/bash

kubectl rollout restart deployments
kubectl rollout status deployments
kubectl rollout restart statefulset
kubectl rollout status statefulset

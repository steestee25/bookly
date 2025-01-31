#!/bin/bash

function assert_requirements() {
  PRJ=$1
  cd $PRJ
  npm install
  cd ..
}

assert_requirements advices-api
assert_requirements books-api
assert_requirements olcache-api
assert_requirements readings-api
assert_requirements users-api

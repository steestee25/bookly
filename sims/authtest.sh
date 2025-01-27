#!/bin/bash
TOKEN=

curl http://localhost:3001/api/users --json '{"username": "admin", "password": "admin", "firstName": "admin", "lastName": "admin", "gender": "Male", "email": "admin@bookly.info"}' -v

#!/bin/bash
TOKEN=

curl http://localhost:3001/api/users --json '{"username": "altero", "password": "admin", "admin": "true", "firstName": "pippo", "lastName": "Pluto", "gender": "Male", "email": "pippo@pluto"}' -H "Authorization: $TOKEN" -v

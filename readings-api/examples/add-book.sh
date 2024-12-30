#!/bin/bash
USER_ID=userZero
BOOK_ID=bookZero

curl --json "{\"userId\": \"$USER_ID\", \"bookId\": \"$BOOK_ID\", \"read\": false, \"starred\": true}" http://localhost:3002/api/bookshelf/$USER_ID

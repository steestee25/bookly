#!/bin/bash
USER_ID=userZero
BOOK_ID=bookZero

curl --json "{\"userId\": \"$USER_ID\", \"bookId\": \"$BOOK_ID 0\", \"score\": 1, \"comment\": \"This is a comment\"}" http://localhost:3002/api/reviews
curl --json "{\"userId\": \"$USER_ID\", \"bookId\": \"$BOOK_ID 1\", \"score\": 1, \"comment\": \"This is a comment\"}" http://localhost:3002/api/reviews/byuser/$USER_ID
curl --json "{\"userId\": \"$USER_ID\", \"bookId\": \"$BOOK_ID 2\", \"score\": 1, \"comment\": \"This is a comment\"}" "http://localhost:3002/api/reviews/bybook/$BOOK_ID%202"

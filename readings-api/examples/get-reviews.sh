#!/bin/bash
USER_ID=userZero
BOOK_ID=bookZero

curl http://localhost:3002/api/reviews/byuser/$USER_ID
curl "http://localhost:3002/api/reviews/bybook/$BOOK_ID%200"
curl "http://localhost:3002/api/reviews/bybook/$BOOK_ID%201"
curl "http://localhost:3002/api/reviews/bybook/$BOOK_ID%202"

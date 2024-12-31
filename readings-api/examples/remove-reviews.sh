#!/bin/bash
USER_ID=userZero
BOOK_ID=bookZero

curl -X DELETE "http://localhost:3002/api/reviews/byuser/$USER_ID/$BOOK_ID%200"
curl -X DELETE "http://localhost:3002/api/reviews/bybook/$BOOK_ID%201/$USER_ID"
curl -X DELETE "http://localhost:3002/api/reviews/bybook/$BOOK_ID%202/$USER_ID"

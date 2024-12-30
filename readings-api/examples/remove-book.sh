#!/bin/bash
USER_ID=userZero
BOOK_ID=bookZero

curl -X DELETE http://localhost:3002/api/bookshelf/$USER_ID/$BOOK_ID

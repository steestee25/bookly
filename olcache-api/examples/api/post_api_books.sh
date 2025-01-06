#!/bin/bash
# Book with Cover
curl --json "{\"id\": \"OL8300390W\"}" http://localhost:3000/api/books
# Book without Cover or ISBNs
curl --json "{\"id\": \"OL34718336W\"}" http://localhost:3000/api/books

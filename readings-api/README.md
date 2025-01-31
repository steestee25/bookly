# Readings Service

| API | Desc |
| --- | --- |
| GET /api/bookshelf/<userId> | Returns the user's booklist |
| POST /api/bookshelf/<userId> | Adds a book to the user's booklist |
| DELETE /api/bookshelf/<userId>/<bookId> | Removes a book from the user's booklist |
| PUT /api/bookshelf/<userId>/<bookId> | Edits a book from the user's booklist |
| GET /api/reviews/byusers/<userId> | Returns the user's reviews |
| POST /api/reviews/byusers/<userId> | Adds an user's review |
| PUT /api/reviews/byusers/<userId>/<bookId> | Edits an user's review |
| DELETE /api/reviews/byusers/<userId>/<bookId> | Removes an user's review |
| GET /api/reviews/bybook/<bookId> | Returns the book's reviews |
| POST /api/reviews/bybook/<bookId> | Adds a book's review |
| PUT /api/reviews/bybook/<bookId>/<userId> | Edits a book's review |
| DELETE /api/reviews/bybook/<bookId>/<userId> | Removes a book's review |
| POST /api/reviews/ | Adds a review |
| GET /api/powerload/readings | Returns user readings in form of tuple (userId, starredBooks, readBooks, reviewedBooks) |
| GET /api | Returns a list of available endpoints. |

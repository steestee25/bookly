CREATE TABLE bookshelfs (
  userId VARCHAR(20),
  bookId VARCHAR(20),
  read BOOLEAN,
  starred BOOLEAN,
  PRIMARY KEY (userId, bookId)
);

CREATE TABLE reviews (
  userId VARCHAR(20),
  bookId VARCHAR(20),
  score INT CHECK (score > 0 and score < 6),
  comment VARCHAR(400),
  PRIMARY KEY (userId, bookId)
);

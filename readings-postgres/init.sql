CREATE TABLE bookshelfs (
  user_id VARCHAR(20),
  book_id VARCHAR(20),
  read BOOLEAN,
  starred BOOLEAN,
  PRIMARY KEY (user_id, book_id)
);

CREATE TABLE reviews (
  user_id VARCHAR(20),
  book_id VARCHAR(20),
  score INT CHECK (score > 0 and score < 6),
  comment VARCHAR(400),
  PRIMARY KEY (user_id, book_id)
);

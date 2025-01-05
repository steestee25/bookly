CREATE TABLE advices (
  user_id VARCHAR(20),
  book_id VARCHAR(20),
  score INT,
  PRIMARY KEY (user_id, book_id)
);

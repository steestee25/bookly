CREATE TABLE advices (
  userId VARCHAR(20),
  bookId VARCHAR(20),
  score INT,
  PRIMARY KEY (userId, bookId)
);

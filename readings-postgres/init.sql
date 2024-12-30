CREATE TABLE UserBooks (
  userID VARCHAR(20),
  bookID VARCHAR(20),
  read BOOLEAN,
  starred BOOLEAN,
  PRIMARY KEY (userID, bookID)
);

CREATE TABLE Reviews (
  userID VARCHAR(20),
  bookID VARCHAR(20),
  score INT CHECK (score > 0 and score < 6),
  comment VARCHAR(400),
  PRIMARY KEY (userID, bookID)
);

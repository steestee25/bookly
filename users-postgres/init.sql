CREATE TABLE users (
  username VARCHAR(255) PRIMARY KEY,
  password VARCHAR(255) NOT NULL,
  firstName VARCHAR(255) NOT NULL,
  lastName VARCHAR(255) NOT NULL,
  gender VARCHAR(50) NOT NULL CHECK (gender IN ('Male', 'Female')),
  email VARCHAR(255) NOT NULL UNIQUE
);

CREATE TABLE user_preferences (
  userId VARCHAR(255) REFERENCES users(username) ON DELETE CASCADE,
  topic VARCHAR(255) NOT NULL,
  PRIMARY KEY (userId, topic)
);

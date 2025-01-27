CREATE TABLE users (
  username VARCHAR(255) PRIMARY KEY,
  password VARCHAR(255) NOT NULL,
  first_name VARCHAR(255) NOT NULL,
  last_name VARCHAR(255) NOT NULL,
  gender VARCHAR(50) NOT NULL CHECK (gender IN ('Male', 'Female')),
  email VARCHAR(255) NOT NULL UNIQUE,
  admin BOOLEAN NOT NULL
);

CREATE TABLE user_preferences (
  user_id VARCHAR(255) REFERENCES users(username) ON DELETE CASCADE,
  topic INTEGER NOT NULL,
  PRIMARY KEY (user_id, topic)
);

INSERT INTO users (username, password, first_name, last_name, gender, email, admin) VALUES ('admin', 'admin', 'admin', 'admin', 'Male', 'admin@bookly.info', true);

CREATE TABLE authors (
  id varchar(20) primary key,
  name varchar(100)
);

CREATE TABLE books (
  id varchar(80) primary key,
  isbn varchar(13),
  title varchar(100),
  author varchar(20) references authors(id),
  first_publish_year date
);

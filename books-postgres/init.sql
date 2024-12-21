CREATE TABLE authors (
  id varchar(20) primary key,
  name varchar(100)
);

CREATE TABLE books (
  id varchar(20) primary key,
  title varchar(100),
  author varchar(20) references authors(id),
  cover_id varchar(20)
);

CREATE TABLE isbns (
  isbn varchar(13) primary key,
  book varchar(20) references books(id)
);

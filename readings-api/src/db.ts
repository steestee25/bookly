import {Pool} from "pg";
import format from 'pg-format';
const pool = new Pool({
  user: process.env.POSTGRES_USER,
  host: process.env.POSTGRES_HOSTNAME,
  database: process.env.POSTGRES_DB,
  password: process.env.POSTGRES_PASSWORD,
  port: Number.parseInt(process.env.POSTGRES_PORT||"5432"),
});
export interface UserBook {
  userId: String,
  bookId: String,
  read: Boolean,
  starred: Boolean
};
export interface UserBookPatch {
  userId: String,
  bookId: String,
  read: Boolean|undefined,
  starred: Boolean|undefined
};
export interface Review {
  userId: String,
  bookId: String,
  score: Number,
  comment: String
};
export interface ReviewPatch {
  userId: String,
  bookId: String,
  score: Number|undefined,
  comment: String|undefined
};
export default {
  pool: pool,
  validateUserBook: (userBook: UserBook): Boolean => {
    return (userBook.userId.length > 0) &&
      (userBook.bookId.length > 0);
  },
  validateUserBookPatch: (userBook: UserBookPatch): Boolean => {
    return (userBook.userId.length > 0) &&
      (userBook.bookId.length > 0);
  },
  validateReview: (review: Review): Boolean => {
    return (review.userId.length > 0) &&
      (review.bookId.length > 0) &&
      ((review.score as number) >= 1) &&
      ((review.score as number) <= 5);
  },
  validateReviewPatch: (review: ReviewPatch): Boolean => {
    return (review.userId.length > 0) &&
      (review.bookId.length > 0) &&
      (review.score === undefined
      || (((review.score as number) >= 1)
       && ((review.score as number) <= 5)));
  },
  getBookshelfOfUser: (userId: String): Promise<UserBook[]> => {
    return new Promise((acc, rej) => {
      pool.query("SELECT * FROM bookshelfs WHERE userId=$1", [userId], (error, results) => {
        if (error) {
          rej(error);
        } else {
          let userBooks: UserBook[] = [];
          results.rows.forEach(row => {
            userBooks.push(row);
          })
          acc(userBooks);
        }
      });
    });
  },
  getBookOfUser: (userId: String, bookId: String): Promise<UserBook> => {
    return new Promise((acc, rej) => {
      pool.query("SELECT * FROM bookshelfs WHERE userId=$1 AND bookId=$2", [userId, bookId], (error, results) => {
        if (error) {
          rej(error);
        } else {
          if (results.rows.length > 0) {
            acc({
              userId: results.rows[0].userid,
              bookId: results.rows[0].bookid,
              read: results.rows[0].read,
              starred: results.rows[0].starred
            });
          } else {
            rej();
          }
        }
      });
    });
  },
  addBookToBookshelfOfUser: (userBook: UserBook): Promise<void> => {
    return new Promise((acc, rej) => {
      pool.query("SELECT * FROM bookshelfs WHERE userId=$1 AND bookId=$2", [userBook.userId, userBook.bookId], (error, results) => {
        if (error) {
          rej(error);
        } else {
          if (results.rows.length > 0)
            acc();
          pool.query("INSERT INTO bookshelfs(userId, bookId, read, starred) VALUES ($1, $2, $3, $4)", [userBook.userId, userBook.bookId, userBook.read, userBook.starred], (error, _) => {
            if (error) {
              rej(error);
            } else {
              acc();
            }
          });
        }
      });
    });
  },
  editBookInBookshelfOfUser: (userBook: UserBook): Promise<void> => {
    return new Promise((acc, rej) => {
      pool.query("UPDATE bookshelfs SET read=$3 AND starred=$4 WHERE userId=$1 AND bookId=$2", [userBook.userId, userBook.bookId, userBook.read, userBook.starred], (error, _) => {
        if (error) {
          rej(error);
        } else {
          acc();
        }
      });
    });
  },
  removeBookFromBookshelfOfUser: (userId: String, bookId: String): Promise<void> => {
    return new Promise((acc, rej) => {
      pool.query("DELETE FROM bookshelfs WHERE userId=$1 AND bookId=$2", [userId, bookId], (error, results) => {
        if (error) {
          rej(error);
        } else {
          acc();
        }
      });
    });
  },
  getReviewsOfUser: (userId: String): Promise<Review[]> => {
    return new Promise((acc, rej) => {
      pool.query("SELECT * FROM reviews WHERE userId=$1", [userId], (error, results) => {
        if (error) {
          rej(error);
        } else {
          let reviews: Review[] = [];
          results.rows.forEach(row => {
            reviews.push(row);
          })
          acc(reviews);
        }
      });
    });
  },
  getReview: (userId: String, bookId: String): Promise<Review> => {
    return new Promise((acc, rej) => {
      pool.query("SELECT * FROM reviews WHERE userId=$1 AND bookId=$2", [userId, bookId], (error, results) => {
        if (error) {
          rej(error);
        } else {
          if (results.rows.length > 0) {
            acc({
              userId: results.rows[0].userid,
              bookId: results.rows[0].bookid,
              score: results.rows[0].score,
              comment: results.rows[0].comment
            });
          } else {
            rej();
          }
        }
      });
    });
  },
  addBookReviewFromUser: (review: Review): Promise<void> => {
    return new Promise((acc, rej) => {
      pool.query("SELECT * FROM reviews WHERE userId=$1 AND bookId=$2", [review.userId, review.bookId], (error, results) => {
        if (error) {
          rej(error);
        } else {
          if (results.rows.length > 0)
            acc();
          pool.query("INSERT INTO reviews(userId, bookId, score, comment) VALUES ($1, $2, $3, $4)", [review.userId, review.bookId, review.score, review.comment], (error, results) => {
            if (error) {
              rej(error);
            } else {
              acc();
            }
          });
        }
      });
    });
  },
  removeBookReviewFromUser: (userId: String, bookId: String): Promise<void> => {
    return new Promise((acc, rej) => {
      pool.query("DELETE FROM reviews WHERE userId=$1 AND bookId=$2", [userId, bookId], (error, results) => {
        if (error) {
          rej(error);
        } else {
          acc();
        }
      });
    });
  },
  getReviewsOfBook: (bookId: String): Promise<Review[]> => {
    return new Promise((acc, rej) => {
      pool.query("SELECT * FROM reviews WHERE bookId=$1", [bookId], (error, results) => {
        if (error) {
          rej(error);
        } else {
          let reviews: Review[] = [];
          results.rows.forEach(row => {
            reviews.push(row);
          })
          acc(reviews);
        }
      });
    });
  },
  getBookshelfsOfUsers: (userIds: String[]): Promise<UserBook[]> => {
    return new Promise((acc, rej) => {
      pool.query(format("SELECT * FROM bookshelfs WHERE userId IN (%L)", userIds), [], (error, results) => {
        if (error) {
          rej(error);
        } else {
          let userBooks: UserBook[] = [];
          results.rows.forEach(row => {
            userBooks.push({
              userId: row.userid,
              bookId: row.bookid,
              read: row.read,
              starred: row.starred
            });
          })
          acc(userBooks);
        }
      });
    });
  },
  getReviewsOfUsers: (userIds: String[]): Promise<Review[]> => {
    return new Promise((acc, rej) => {
      pool.query(format("SELECT * FROM reviews WHERE userId IN (%L)", userIds), [], (error, results) => {
        if (error) {
          rej(error);
        } else {
          let reviews: Review[] = [];
          results.rows.forEach(row => {
            reviews.push({
              userId: row.userid,
              bookId: row.bookid,
              score: row.score,
              comment: row.comment
            });
          })
          acc(reviews);
        }
      });
    });
  },
};

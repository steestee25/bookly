import {Pool} from "pg";
import camelCase from 'lodash.camelcase';
import format from 'pg-format';
const pool = new Pool({
  user: process.env.POSTGRES_USER,
  host: process.env.POSTGRES_HOSTNAME,
  database: process.env.POSTGRES_DB,
  password: process.env.POSTGRES_PASSWORD,
  port: Number.parseInt(process.env.POSTGRES_PORT||"5432"),
});
pool.on('connect', (client: any) => {
  client.connection.on('rowDescription', (msg: any) => {
    for (const field of msg.fields) {
      field.name = camelCase(field.name);
    }
    client.activeQuery.handleRowDescription(msg);
  })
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
      pool.query("SELECT * FROM bookshelfs WHERE user_id=$1", [userId], (error, results) => {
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
  getReadingOfUser: (userId: String, bookId: String): Promise<UserBook> => {
    return new Promise((acc, rej) => {
      pool.query("SELECT * FROM bookshelfs WHERE user_id=$1 AND book_id=$2", [userId, bookId], (error, results) => {
        if (error) {
          rej(error);
        } else {
          if (results.rows.length > 0) {
            acc(results.rows[0]);
          } else {
            rej();
          }
        }
      });
    });
  },
  getBookOfUser: (userId: String, bookId: String): Promise<UserBook> => {
    return new Promise((acc, rej) => {
      pool.query("SELECT * FROM bookshelfs WHERE user_id=$1 AND book_id=$2", [userId, bookId], (error, results) => {
        if (error) {
          rej(error);
        } else {
          if (results.rows.length > 0) {
            acc(results.rows[0]);
          } else {
            rej();
          }
        }
      });
    });
  },
  addBookToBookshelfOfUser: (userBook: UserBook): Promise<void> => {
    return new Promise((acc, rej) => {
      pool.query("SELECT * FROM bookshelfs WHERE user_id=$1 AND book_id=$2", [userBook.userId, userBook.bookId], (error, results) => {
        if (error) {
          rej(error);
        } else {
          if (results.rows.length > 0)
            acc();
          pool.query("INSERT INTO bookshelfs(user_id, book_id, read, starred) VALUES ($1, $2, $3, $4)", [userBook.userId, userBook.bookId, userBook.read, userBook.starred], (error, _) => {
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
      pool.query("UPDATE bookshelfs SET read=$3, starred=$4 WHERE user_id=$1 AND book_id=$2", [userBook.userId, userBook.bookId, userBook.read, userBook.starred], (error, _) => {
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
      pool.query("DELETE FROM bookshelfs WHERE user_id=$1 AND book_id=$2", [userId, bookId], (error, results) => {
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
      pool.query("SELECT * FROM reviews WHERE user_id=$1", [userId], (error, results) => {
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
      pool.query("SELECT * FROM reviews WHERE user_id=$1 AND book_id=$2", [userId, bookId], (error, results) => {
        if (error) {
          rej(error);
        } else {
          if (results.rows.length > 0) {
            acc(results.rows[0]);
          } else {
            rej();
          }
        }
      });
    });
  },
  addBookReviewFromUser: (review: Review): Promise<void> => {
    return new Promise((acc, rej) => {
      pool.query("SELECT * FROM reviews WHERE user_id=$1 AND book_id=$2", [review.userId, review.bookId], (error, results) => {
        if (error) {
          rej(error);
        } else {
          if (results.rows.length > 0)
            acc();
          pool.query("INSERT INTO reviews(user_id, book_id, score, comment) VALUES ($1, $2, $3, $4)", [review.userId, review.bookId, review.score, review.comment], (error, results) => {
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
  editBookReviewFromUser: (review: Review): Promise<void> => {
    console.log(review.score);
    return new Promise((acc, rej) => {
      pool.query("UPDATE reviews SET score=$3, comment=$4 WHERE user_id=$1 AND book_id=$2", [review.userId, review.bookId, review.score, review.comment], (error, _) => {
        if (error) {
          rej(error);
        } else {
          acc();
        }
      });
    });
  },
  removeBookReviewFromUser: (userId: String, bookId: String): Promise<void> => {
    return new Promise((acc, rej) => {
      pool.query("DELETE FROM reviews WHERE user_id=$1 AND book_id=$2", [userId, bookId], (error, results) => {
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
      pool.query("SELECT * FROM reviews WHERE book_id=$1", [bookId], (error, results) => {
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
      if (userIds.length > 0) {
        pool.query(format("SELECT * FROM bookshelfs WHERE user_id IN (%L)", userIds), [], (error, results) => {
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
      } else {
        acc(new Array);
      }
    });
  },
  getReviewsOfUsers: (userIds: String[]): Promise<Review[]> => {
    return new Promise((acc, rej) => {
      if (userIds.length > 0) {
        pool.query(format("SELECT * FROM reviews WHERE user_id IN (%L)", userIds), [], (error, results) => {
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
      } else {
        acc(new Array);
      }
    });
  },
};

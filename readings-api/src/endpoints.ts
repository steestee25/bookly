import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import DB from "./db";
import Jobs from "./jobs";

class Endpoints {
  async powerloadReadings(req: Request, res: Response) {
    Jobs.powerloadReadings(req.body).then((readings) => {
      res.json(readings);
    }).catch(error => {
      console.log(error);
      res.statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
      res.end();
    });
  }

  async getBookshelfOfUser(req: Request, res: Response) {
    DB.getBookshelfOfUser(req.params.userId).then(books => {
      res.json(books);
    }).catch(error => {
      console.log(error);
      res.statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
      res.end();
    });
  }

  async getReadingOfUser(req: Request, res: Response) {
    DB.getReadingOfUser(req.params.userId, req.params.bookId).then(reading => {
      res.json(reading);
    }).catch(error => {
      res.statusCode = StatusCodes.NOT_FOUND;
      res.end();
    });
  }

  async addBookToUser(req: Request, res: Response) {
    let userBook = req.body;
    if (req.params.userId !== undefined) {
      userBook.userId = req.params.userId;
    }
    if (DB.validateUserBook(userBook)) {
      DB.getBookOfUser(userBook.userId, userBook.bookId)
      .then(() => {
        res.statusCode = StatusCodes.CONFLICT;
        res.end();
      })
      .catch(() => {
        DB.addBookToBookshelfOfUser(userBook).then(() => {
          res.statusCode = StatusCodes.CREATED;
          res.json(userBook);
        }).catch(error => {
          console.log(error);
          res.statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
          res.end();
        });
      }); 
    } else {
      res.statusCode = StatusCodes.BAD_REQUEST;
      res.end();
    }
  }

  async editBookOfUser(req: Request, res: Response) {
    let userBook = req.body;
    if (req.params.userId !== undefined) {
      userBook.userId = req.params.userId;
    }
    if (req.params.bookId !== undefined) {
      userBook.bookId = req.params.bookId;
    }
    if (DB.validateUserBookPatch(userBook)) {
      DB.getBookOfUser(userBook.userId, userBook.bookId)
      .then(alreadyInDB => {
        if (userBook.read !== undefined) {
          alreadyInDB.read = userBook.read;
        }
        if (userBook.starred !== undefined) {
          alreadyInDB.starred = userBook.starred;
        }
        DB.editBookInBookshelfOfUser(alreadyInDB).then(() => {
          res.statusCode = StatusCodes.OK;
          res.json(userBook);
        }).catch(error => {
          console.log(error);
          res.statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
          res.end();
        });
      })
      .catch(() => {
        if (DB.validateUserBook(userBook)) { 
          DB.addBookToBookshelfOfUser(userBook).then(() => {
            res.statusCode = StatusCodes.CREATED;
            res.json(userBook);
          }).catch(error => {
            console.log(error);
            res.statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
            res.end();
          });
        } else {
          res.statusCode = StatusCodes.BAD_REQUEST;
          res.end();
        }
      }); 
    } else {
      res.statusCode = StatusCodes.BAD_REQUEST;
      res.end();
    }
  }

  async removeBookFromUser(req: Request, res: Response) {
    DB.removeBookFromBookshelfOfUser(req.params.userId, req.params.bookId).then(() => {
      res.end();
    }).catch(error => {
      console.log(error);
      res.statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
      res.end();
    });
  }

  async getReviewsOfUser(req: Request, res: Response) {
    DB.getReviewsOfUser(req.params.userId).then(books => {
      res.json(books);
    }).catch(error => {
      console.log(error);
      res.statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
      res.end();
    });
  }

  async getReviewsOfBook(req: Request, res: Response) {
    DB.getReviewsOfBook(req.params.bookId).then(books => {
      res.json(books);
    }).catch(error => {
      console.log(error);
      res.statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
      res.end();
    });
  }

  async addReview(req: Request, res: Response) {
    let review = req.body;
    if (req.params.userId !== undefined) {
      review.userId = req.params.userId;
    }
    if (req.params.bookId !== undefined) {
      review.bookId = req.params.bookId;
    }
    if (DB.validateReview(review)) {
      DB.getReview(review.userId, review.bookId).then(() => {
        res.statusCode = StatusCodes.CONFLICT;
        res.end();
      }).catch(() => {
        DB.addBookReviewFromUser(review).then(() => {
          res.statusCode = StatusCodes.CREATED;
          res.json(review);
        }).catch(error => {
          console.log(error);
          res.statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
          res.end();
        });
      });
    } else {
      res.statusCode = StatusCodes.BAD_REQUEST;
      res.end();
    }
  }

  async removeReview(req: Request, res: Response) {
    DB.removeBookReviewFromUser(req.params.userId, req.params.bookId).then(() => {
      res.end();
    }).catch(error => {
      console.log(error);
      res.statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
      res.end();
    });
  }

  async editReview(req: Request, res: Response) {
    let review = req.body;
    if (req.params.userId !== undefined) {
      review.userId = req.params.userId;
    }
    if (req.params.bookId !== undefined) {
      review.bookId = req.params.bookId;
    }
    if (DB.validateReviewPatch(review)) {
      DB.getReview(review.userId, review.bookId)
      .then(alreadyInDB => {
        console.log(alreadyInDB);
        if (review.score !== undefined) {
          alreadyInDB.score = review.score;
        }
        if (review.comment !== undefined) {
          alreadyInDB.comment = review.comment;
        }
        DB.editBookReviewFromUser(alreadyInDB).then(() => {
          res.statusCode = StatusCodes.OK;
          res.json(review);
        }).catch(error => {
          console.log(error);
          res.statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
          res.end();
        });
      })
      .catch(() => {
        if (DB.validateReview(review)) { 
          DB.addBookReviewFromUser(review).then(() => {
            res.statusCode = StatusCodes.CREATED;
            res.json(review);
          }).catch(error => {
            console.log(error);
            res.statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
            res.end();
          });
        } else {
          res.statusCode = StatusCodes.BAD_REQUEST;
          res.end();
        }
      }); 
    } else {
      res.statusCode = StatusCodes.BAD_REQUEST;
      res.end();
    }
  }
};

export default new Endpoints();

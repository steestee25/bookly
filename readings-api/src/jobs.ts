import DB, {UserBook, Review} from "./db";
export interface Reading {
  userId: String,
  bookshelf: [bookId: String, read: Boolean, starred: Boolean][],
  reviewed: [bookId: String, score: Number][]
};
export class Jobs {
  powerloadReadings(userIds: String[]): Promise<Reading[]> {
    return new Promise((acc, rej) => {
      Promise.all([
      DB.getBookshelfsOfUsers(userIds),
      DB.getReviewsOfUsers(userIds)
      ]).then(([bookshelfs, reviews]: [UserBook[], Review[]]) => {
        let usermap: Map<String, Reading> = new Map<String, Reading>;
        userIds.forEach(userId => {
          usermap.set(userId, {
            userId: userId,
            bookshelf: [],
            reviewed: []
          });
        });
        bookshelfs.forEach(userBook => {
          usermap.get(userBook.userId)?.bookshelf.push([userBook.bookId, userBook.read, userBook.starred]);
        });
        reviews.forEach(review => {
          usermap.get(review.userId)?.reviewed.push([review.bookId, review.score]);
        });
        let readings: Reading[] = [];
        usermap.forEach(reading => readings.push(reading));
        acc(readings);
      }).catch(rej);
    });
  }
};
export default new Jobs();

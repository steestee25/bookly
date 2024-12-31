import Api from "./api";

export interface Book {
  bookId: String,
  authorId: String
};
export interface User {
  userId: String
};
export interface Reading {
  userId: String,
  bookshelf: [bookId: String, read: Boolean, starred: Boolean][],
  reviewed: [bookId: String, score: Number][]
};
export class Jobs {
  retrieveUsers(): Promise<User[]> {
    return new Promise((acc, rej) => {
      fetch(`${Api.users}/api/powerload/users`).then(res => res.json()).then(acc).catch(rej);
    });
  };
  retrieveBooks(): Promise<Book[]> {
    return new Promise((acc, rej) => {
      fetch(`${Api.books}/api/powerload/books`).then(res => res.json()).then(acc).catch(rej);
    });
  };
  retrieveReadings(userIds: String[]): Promise<Reading[]> {
    return new Promise((acc, rej) => {
      console.log("userIds: " + JSON.stringify(userIds));
      fetch(`${Api.readings}/api/powerload/readings`, {headers: {'Content-Type': 'application/json'}, body: JSON.stringify(userIds), method: 'POST'}).then(res => res.json()).then(acc).catch(rej);
    });
  };
  computeAdvices(): Promise<void> {
    return new Promise((acc, rej) => {
      Promise.all([
        this.retrieveBooks(),
        this.retrieveUsers()
      ]).then(([books, users]: [Book[], User[]]) => {
        console.log("books: " + JSON.stringify(books));
        console.log("users: " + JSON.stringify(users));
        Promise.all([
          this.retrieveReadings(users.map((user: User) => user.userId))
        ]).then(([readings]: [Reading[]]) => {
          console.log("readings: " + JSON.stringify(readings));
          acc();
        }).catch(rej);
      }).catch(rej);
    });
  };
};
export default new Jobs();

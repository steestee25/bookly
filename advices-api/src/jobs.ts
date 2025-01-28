import Api from "./api";
import DB, { Advice } from "./db";
import security from './security';

export interface Book {
  id: String,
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
export interface Advices {
  userId: String,
  advices: [bookId: String, score: Number][]
};
export class Jobs {
  retrieveUsers(): Promise<User[]> {
    return new Promise((acc, rej) => {
      const token = security.Generate.apiJwt();
      fetch(`${Api.users}/api/powerload/users`, {
        headers: new Headers({
          'Authorization': token, 
        })}).then(res => res.json()).then(acc).catch(rej);
    });
  };
  retrieveBooks(): Promise<Book[]> {
    return new Promise((acc, rej) => {
      const token = security.Generate.apiJwt();
      fetch(`${Api.books}/api/powerload/books`, {
        headers: new Headers({
          'Authorization': token, 
        })}).then(res => res.json()).then(acc).catch(rej);
    });
  };
  retrieveReadings(userIds: String[]): Promise<Reading[]> {
    return new Promise((acc, rej) => {
      const token = security.Generate.apiJwt();
      console.log("userIds: " + JSON.stringify(userIds));
      fetch(`${Api.readings}/api/powerload/readings`, {headers: {'Content-Type': 'application/json', 'Authorization': token}, body: JSON.stringify(userIds), method: 'POST'}).then(res => res.json()).then(acc).catch(rej);
    });
  };
  buildLocalGroupsByBooks(readings: Reading[]): Promise<Map<String, String[]>> {
    return new Promise((acc, rej) => {
      let map = new Map<String, String[]>;
      readings.forEach(reading => {
        reading.bookshelf.forEach(([bookId, _, __]) => {
          if (!map.has(bookId))
            map.set(bookId, []);
          if (map.get(bookId)?.findIndex(value => value === reading.userId) == -1) {
            map.get(bookId)?.push(reading.userId);
          }
        });
        reading.reviewed.forEach(([bookId, _]) => {
          if (!map.has(bookId))
            map.set(bookId, []);
          if (map.get(bookId)?.findIndex(value => value === reading.userId) == -1) {
            map.get(bookId)?.push(reading.userId);
          }
        });
      });
      acc(map);
    });
  };
  buildLocalGroupsByUsers(userIds: String[], readings: Reading[]): Promise<Map<String, String[]>> {
    return new Promise((acc, rej) => {
      let map = new Map<String, String[]>;
      userIds.forEach(userId => map.set(userId, []));
      readings.forEach(reading => {
        reading.bookshelf.forEach(([bookId, _, __]) => {
          if (map.get(reading.userId)?.findIndex(value => value === bookId) == -1) {
            map.get(reading.userId)?.push(bookId);
          }
        });
        reading.reviewed.forEach(([bookId, _]) => {
          if (map.get(reading.userId)?.findIndex(value => value === bookId) == -1) {
            map.get(reading.userId)?.push(bookId);
          }
        });
      });
      acc(map);
    });
  };
  buildReadingsMap(readings: Reading[]): Promise<Map<String, Reading>> {
    return new Promise((acc, rej) => {
      let map = new Map<String, Reading>;
      readings.forEach(reading => {
        map.set(reading.userId, reading);
      });
      acc(map);
    });
  };
  computeAdvicesForUser(userId: String, books: Book[], localGroupsByBooks: Map<String, String[]>, localGroupsByUsers: Map<String, String[]>, readingsMap: Map<String, Reading>): Promise<Advices> {
    return new Promise((acc, rej) => {
      /*
      LocalGroupsByBooks is defined by locality with respect to groups, which is evaluated as a Map:
      - (BookId) -> UserId[]
      - for each book the users who have shelfed, read or starred such book appear
      For each User in LocalGroupsByBooks:
      - Each book he shelfed gain +1
      - Each book he read gain +2
      - Each book he starred gain +5
      - Each book he reviewed gain (score - 3) * 2
      * */
      let rankedmap = new Map<String, Number>;
      books.forEach(book => {
        if (localGroupsByUsers.get(userId)?.findIndex(value => value == book.id) == -1)
          rankedmap.set(book.id, 0);
      });
      
      localGroupsByUsers.get(userId)?.forEach(bookId => {
        localGroupsByBooks.get(bookId)?.forEach(OtherUserId => {
          if (userId !== OtherUserId) {
            readingsMap.get(OtherUserId)?.reviewed.forEach(([bookId, score]) => {
              if (rankedmap.has(bookId)) {
                let new_score = rankedmap.get(bookId) as number;
                new_score = new_score + ((score as number) - 3);
                rankedmap.set(bookId, new_score);
              }
            });
            readingsMap.get(OtherUserId)?.bookshelf.forEach(([bookId, read, starred]) => {
              if (rankedmap.has(bookId)) {
                let new_score = rankedmap.get(bookId) as number;
                new_score += 1;
                if (read) {
                  new_score += 2;
                }
                if (starred) {
                  new_score += 5;
                }
                rankedmap.set(bookId, new_score);
              }
            });
          };
        });
      });
      let rankedlist: [String, Number][] = [];
      rankedmap.forEach((score, bookId) => {
        rankedlist.push([bookId, score]);
      });
      rankedlist.sort(([bookIdA, scoreA]: [String, Number], [bookIdB, scoreB]: [String, Number]) => {
        return (scoreB as number) - (scoreA as number);
      });
      acc({
        userId: userId,
        advices: rankedlist.slice(0, 10)
      });
    });
  };
  upsertNewAdvices(advices: Advices[]): Promise<void> {
    return new Promise((acc, rej) => {
      let records: Advice[] = [];
      advices.forEach((advice: Advices) => {
        advice.advices.forEach(([bookId, score]: [String, Number]) => {
          records.push({
            userId: advice.userId,
            bookId: bookId,
            score: score
          });
        });
      });
      DB.insertAdvices(records).then(acc).catch(rej);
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
        const userIds = users.map((user: User) => user.userId);
        Promise.all([
          this.retrieveReadings(userIds)
        ]).then(([readings]: [Reading[]]) => {
          console.log("readings: " + JSON.stringify(readings));
          Promise.all([
            this.buildLocalGroupsByBooks(readings),
            this.buildLocalGroupsByUsers(userIds, readings),
            this.buildReadingsMap(readings)
          ]).then(([localGroupsByBooks, localGroupsByUsers, readingsMap]: [Map<String, String[]>, Map<String, String[]>, Map<String, Reading>]) => {
            console.log(localGroupsByBooks);
            console.log(localGroupsByUsers);
            console.log(readingsMap);
            Promise.all(userIds.map(userId => this.computeAdvicesForUser(userId, books, localGroupsByBooks, localGroupsByUsers, readingsMap)))
            .then((advices: Advices[]) => {
              console.log("advices: " + JSON.stringify(advices));
              DB.deleteAllAdvicesForUsers(userIds).then(() => {
                this.upsertNewAdvices(advices);
              }).catch(rej);
            }).catch(rej);
          }).catch(rej);
        }).catch(rej);
      }).catch(rej);
    });
  };
};
export default new Jobs();

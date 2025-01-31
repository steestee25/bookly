import no_book_cover from "./icons/no_book_cover.png";

const BOOKS_API_ENDPOINT = import.meta.env.VITE_BOOKS_API_ENDPOINT || "http://books.bookly.info";
const USERS_API_ENDPOINT = import.meta.env.VITE_USERS_API_ENDPOINT || "http://users.bookly.info";
const READINGS_API_ENDPOINT = import.meta.env.VITE_READINGS_API_ENDPOINT || "http://readings.bookly.info";
const ADVICES_API_ENDPOINT = import.meta.env.VITE_ADVICES_API_ENDPOINT || "http://advices.bookly.info";

export default {
  books: BOOKS_API_ENDPOINT,
  users: USERS_API_ENDPOINT,
  readings: READINGS_API_ENDPOINT,
  advices: ADVICES_API_ENDPOINT,
  coverUrl: (coverId: String) => {
    if (coverId === undefined) {
      coverId = "";
    }
    if (coverId === null) {
      coverId = "";
    }
    if (coverId !== "") {
      return `${BOOKS_API_ENDPOINT}/api/covers/${coverId}`;
    }
    return no_book_cover;
  },
  renew: (token: string): Promise<string> => {
    return new Promise((acc, rej) => {
      fetch(`${USERS_API_ENDPOINT}/api/renew`, {
        method: 'POST',
        headers: {
          'Authorization': token
        }
      }).then(res => {
        if (res.ok) {
          res.json().then(body => acc(body.token));
        } else {
          rej();
        }
      }).catch(rej);
    });
  }
};

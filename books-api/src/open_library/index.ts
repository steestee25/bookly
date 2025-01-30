import Cache from "../cache";

// OK
export interface OLBook {
  id: String;
  title: String;
  author: String;
  authorName: String;
  coverId: String;
  topics: String[];
};

export interface OLAuthor {
  id: String,
  name: String
};

export interface OLEditions {
  isbns: String[];
  covers: String[];
};

export interface OLEditionEntry {
  isbn_13: String[],
  isbn_10: String[],
  covers: String[]
};

export interface OLSearch {
  title: String,
  author: String,
  isbn: String,
  q: String
};

export interface OLSearchEntry {
  key: String,
  title: String,
  author_key: String[],
  author_name: String[],
  cover_i: String,
  subjects: String[]
};

export interface OLFilterBook {
  author_id: String,
  title: String,
  isbn: String,
  topic_id: String
};

function extract_id_from_key_url(keyUrl: String): String {
  const arr = keyUrl.split('/');
  return arr[arr.length - 1];
}

export interface WeirdAuthorField {
  author: WeirdAuthorField|undefined,
  key: string
};
function extract_author(authors: WeirdAuthorField[]): String {
  if (authors.length > 0) {
    let author = authors[0];
    if (author.author !== undefined) {
      return extract_id_from_key_url(author.author.key);
    } else {
      return extract_id_from_key_url(author.key);
    }
  }
  return "";
}

function first_or_nil(arr: String[]) : String {
  if (arr === undefined)
    return "";
  if (arr.length > 0)
    return arr[0];
  return "";
}

export default {
  get_work: (workID: String): Promise<OLBook> => {
    return new Promise(async (acc, rej) => {
      const url = `https://openlibrary.org/works/${workID}.json`;
      const reply_json = await Cache.json_request(url);
      console.log(reply_json);
      const obj = {
        'id': workID,
        'title': reply_json["title"],
        'author': extract_author(reply_json["authors"]),
        'authorName': '',
        'coverId': first_or_nil(reply_json["covers"]),
        'topics': reply_json["subjects"]||[]
      };
      acc(obj);
    });
  },

  get_author: (authorID: String): Promise<OLAuthor> => {
    return new Promise(async (acc, rej) => {
      const url = `https://openlibrary.org/authors/${authorID}.json`;
      const reply_json = await Cache.json_request(url);
      let obj = {
        'id': authorID,
        'name': reply_json["name"]
      };
      const alternate_names = reply_json["alternate_names"];
      if (alternate_names !== undefined && alternate_names.length > 0) {
        obj.name = alternate_names[0];
      }

      acc(obj);
    });
  },

  get_editions: (workID: String): Promise<OLEditions> => {
    return new Promise(async (acc, rej) => {
      const url = `https://openlibrary.org/works/${workID}/editions.json`;
      const reply_json = await Cache.json_request(url);
      if (reply_json["entries"] !== undefined) {
        let isbns: Map<String, number> = new Map<String, number>;
        let covers: Map<String, number> = new Map<String, number>;
        reply_json["entries"].map((entry: OLEditionEntry) => {
          if (entry.isbn_13 !== undefined) {
            entry.isbn_13.map(isbn => isbns.set(isbn, 0));
          }
          if (entry.isbn_10 !== undefined) {
            entry.isbn_10.map(isbn => isbns.set(isbn, 0));
          }
          if (entry.covers !== undefined && entry.covers.length> 0) {
            entry.covers.map(cover_id => covers.set(cover_id, 0));
          }
        });
        let result: OLEditions = {isbns: [], covers: []};
        isbns.forEach((_, key: String) => result.isbns.push(key));
        covers.forEach((_, key: String) => result.covers.push(key));
        acc(result);
      } else {
        acc({isbns: [], covers: []});
      }
    });
  },

  search: (params: OLSearch): Promise<OLBook[]> => {
    return new Promise(async (acc, rej) => {
      let url: string = "https://openlibrary.org/search.json?";
      if (params.isbn !== undefined) {
        url += `&isbn=${params.isbn}`;
      }
      if (params.title !== undefined) {
        url += `&title=${params.title}`;
      }
      if (params.author !== undefined) {
        url += `&author=${params.author}`;
      }
      if (params.q !== undefined) {
        url += `&q=${params.q}`;
      }
      const reply_json = await Cache.json_request(url);
      let books: OLBook[] = [];
      reply_json["docs"].map((entry: OLSearchEntry) => {
        books.push({
          'id': entry.key.split('/')[2],
          'title': entry.title,
          'authorName': ((entry.author_name && entry.author_name.length > 0) ? entry.author_name[0] : ""),
          'author': ((entry.author_key && entry.author_key.length > 0) ? entry.author_key[0] : ""),
          'coverId': entry.cover_i,
          'topics': entry.subjects
        });
      })
      acc(books);
    });
  },
  get_cover: (coverId: number): Promise<Blob> => {
    return new Promise((acc, rej) => {
      const url = `http://covers.openlibrary.org/b/id/${coverId}-L.jpg`;
      Cache.file_request(url, 'jpg').then(acc).catch(rej);
    });
  }
};

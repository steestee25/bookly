// OK
export interface OLBook {
  id: String;
  title: String;
  author: String;
  cover_id: String;
  topics: String[];
};

export interface OLAuthor {
  id: String,
  name: String
};

export interface OLEditions {
  isbns: String[];
};

export interface OLEditionEntry {
  isbn_13: String[],
  isbn_10: String[]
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
  author_key: String,
  author_name: String,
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

      const reply = await fetch(url);
      const reply_text = await reply.text();
      const reply_json = JSON.parse(reply_text);

      const obj = {
        'id': workID,
        'title': reply_json["title"],
        'author': extract_id_from_key_url(reply_json["authors"][0]["author"]["key"]),
        'cover_id': first_or_nil(reply_json["covers"]),
        'topics': reply_json["subjects"]||[]
      };
      acc(obj);
    });
  },

  get_author: (authorID: String): Promise<OLAuthor> => {
    return new Promise(async (acc, rej) => {
      const url = `https://openlibrary.org/authors/${authorID}.json`;

      const reply = await fetch(url);
      const reply_text = await reply.text();
      const reply_json = JSON.parse(reply_text);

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

      const reply = await fetch(url);
      const reply_text = await reply.text();
      const reply_json = JSON.parse(reply_text);

      let isbns: Map<String, Number> = new Map<String, Number>;
      reply_json["entries"].map((entry: OLEditionEntry) => {
        if (entry.isbn_13 !== undefined) {
          entry.isbn_13.map(isbn => isbns.set(isbn, 0));
        }
        if (entry.isbn_10 !== undefined) {
          entry.isbn_10.map(isbn => isbns.set(isbn, 0));
        }
      });
      let result: String[] = [];
      isbns.forEach((_, key: String) => result.push(key));
      acc({'isbns': result});
    });
  },

  search: (params: OLSearch): Promise<OLBook[]> => {
    return new Promise(async (acc, rej) => {
      let url: string = "https://openlibrary.org/search.json?";
      console.log(params);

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

      console.log(url);

      const reply = await fetch(url);
      const reply_text = await reply.text();
      const reply_json = JSON.parse(reply_text);
      console.log(reply_json);

      let books: OLBook[] = [];
      reply_json["docs"].map((entry: OLSearchEntry) => {
        books.push({
          'id': entry.key,
          'title': entry.title,
          'author': entry.author_name,
          'cover_id': entry.cover_i,
          'topics': entry.subjects
        });
      })
      acc(books);
    });
  }
};

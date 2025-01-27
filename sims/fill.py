from __future__ import annotations
import os
import requests
import abc
import random
import typing
import yaml
import sys
import json

T = typing.TypeVar('T')
def search(collection: list[T], predicate: typing.Callable[[T], bool]) -> tuple[int, T]|None:
  for idx, value in enumerate(collection):
    if predicate(value):
      return (idx, value)
  return None

def remove_duplicates(collection: list[T]) -> list[T]:
  hashmap: dict[T, bool] = {}
  for obj in collection:
    hashmap[obj] = True
  return list(hashmap.keys())

def tracert(func):
  def actual(*args, **kargs):
    error: None|Exception = None
    try:
      return func(*args, **kargs)
    except Exception as err:
      error = err
    if error is not None:
      raise Exception("%s(%s, %s) :: %s" % (func.__qualname__, args[1:], kargs, error))
  return actual

class TokenCenter:
  def __init__(self) -> None:
    self._tokens: dict[str, str] = {}
    self._admin_token: str|None = None

  def assign(self, users_service: UsersService):
    self._users_service = users_service

  def user_token(self, user: dict|str) -> str:
    if isinstance(user, str):
      return self._tokens[user]
    else:
      token = self._tokens.get(user['username'])
      if token is not None:
        return token
      token = self._users_service.login({'username': user['username'], 'password': user['password']})['token']
      self._tokens[user['username']] = token
      return token

  def admin_token(self) -> str:
    if self._admin_token is None:
      self._admin_token = self._users_service.login({'username': 'admin', 'password': 'admin'})['token']
    return self._admin_token

class BooksService(abc.ABC):
  def __init__(self, baseurl: str, token_center: TokenCenter):
    self.token_center = token_center
    self.baseurl = baseurl
  def address(self, suffix: str):
    return "%s%s" % (self.baseurl, suffix)

  @abc.abstractmethod
  def add_book(self, bookId: str) -> dict:
    pass

class UsersService(abc.ABC):
  def __init__(self, baseurl: str, token_center: TokenCenter):
    self.token_center = token_center
    self.baseurl = baseurl

  def address(self, suffix: str):
    return "%s%s" % (self.baseurl, suffix)

  @abc.abstractmethod
  def add_user(self, user: dict) -> dict:
    pass

  @abc.abstractmethod
  def login(self, user: dict) -> dict:
    pass

class ReadingsService(abc.ABC):
  def __init__(self, baseurl: str, token_center: TokenCenter):
    self.token_center = token_center
    self.baseurl = baseurl

  def address(self, suffix: str):
    return "%s%s" % (self.baseurl, suffix)

  @abc.abstractmethod
  def add_book_to_shelf(self, book_to_shelf: dict) -> dict:
    pass

  @abc.abstractmethod
  def add_review(self, review: dict) -> dict:
    pass

class AdvicesService(abc.ABC):
  def __init__(self, baseurl: str, token_center: TokenCenter):
    self.token_center = token_center
    self.baseurl = baseurl

  def address(self, suffix: str):
    return "%s%s" % (self.baseurl, suffix)

  @abc.abstractmethod
  def compute_advices(self):
    pass

class BooksServiceImpl(BooksService):
  @tracert
  def add_book(self, bookId: str) -> dict:
    req = requests.post(self.address("/api/books"), json={"id": bookId}, headers={'Authorization': self.token_center.admin_token()})
    if req.ok:
      return req.json()
    raise Exception(req.reason)

  @tracert
  def get_topics(self) -> dict:
    req = requests.get(self.address("/api/topics"), headers={'Authorization': self.token_center.admin_token()})
    if req.ok:
      return req.json()
    raise Exception(req.reason)

class UsersServiceImpl(UsersService):
  @tracert
  def add_user(self, user: dict) -> dict:
    preq = requests.get(self.address("/api/users/%s" % user["username"]), headers={'Authorization': self.token_center.admin_token()})
    if preq.ok:
      return preq.json()
    req = requests.post(self.address("/api/users"), json=user)
    if req.ok:
      return req.json()
    raise Exception(req.reason)

  @tracert
  def login(self, user: dict) -> dict:
    req = requests.post(self.address("/api/login"), json={"username": user["username"], "password": user["password"]})
    if req.ok:
      return req.json()
    raise Exception(req.reason)

class ReadingsServiceImpl(ReadingsService):
  @tracert
  def add_book_to_shelf(self, book_to_shelf: dict) -> dict:
    # req = requests.post(self.address("/api/bookshelf/%s" % book_to_shelf["userId"]), json=book_to_shelf)
    req = requests.put(self.address("/api/bookshelf/%s/%s" % (book_to_shelf["userId"], book_to_shelf["bookId"])), json=book_to_shelf, headers={'Authorization': self.token_center.admin_token()})
    if req.ok:
      return req.json()
    raise Exception(req.reason)

  @tracert
  def add_review(self, review: dict) -> dict:
    # req = requests.post(self.address("/api/reviews"), json=review)
    req = requests.put(self.address("/api/reviews/byuser/%s/%s" % (review["userId"], review["bookId"])), json=review, headers={'Authorization': self.token_center.admin_token()})
    if req.ok:
      return req.json()
    raise Exception(req.reason)

class AdvicesServiceImpl(AdvicesService):
  @tracert
  def compute_advices(self):
    req = requests.post(self.address("/api/advices"), headers={'Authorization': self.token_center.admin_token()})
    assert (req.ok)

class Gateway(abc.ABC):
  @abc.abstractmethod
  def books(self) -> BooksService:
    pass
  @abc.abstractmethod
  def users(self) -> UsersService:
    pass
  @abc.abstractmethod
  def readings(self) -> ReadingsService:
    pass
  @abc.abstractmethod
  def advices(self) -> AdvicesService:
    pass
  def __init__(self, config: dict[str, str]) -> None:
    self.config = config

class GatewayImpl(Gateway):
  def __init__(self, config: dict[str, str]) -> None:
    super().__init__(config)
    self._tokens = TokenCenter()
    self._books = BooksServiceImpl(self.config['BOOKS_API_ENDPOINT'], self._tokens)
    self._users = UsersServiceImpl(self.config['USERS_API_ENDPOINT'], self._tokens)
    self._readings = ReadingsServiceImpl(self.config['READINGS_API_ENDPOINT'], self._tokens)
    self._advices = AdvicesServiceImpl(self.config['ADVICES_API_ENDPOINT'], self._tokens)
    self._tokens.assign(self._users)

  def books(self) -> BooksService:
    return self._books
  def users(self) -> UsersService:
    return self._users
  def readings(self) -> ReadingsService:
    return self._readings
  def advices(self) -> AdvicesService:
    return self._advices

class ClusterPayload:
  def __init__(self, config):
    self.config = config
    self.gateway = GatewayImpl(self.config['gateway'])
    self.books = []
    self.users = []
    self.bookshelfs = []
    self.reviews = []

  def empty(self) -> bool:
    return (len(self.books) == 0
        and len(self.users) == 0
        and len(self.bookshelfs) == 0
        and len(self.reviews) == 0)

  def dump(self, filepath: str):
    doc = {
      'books': self.books,
      'users': self.users,
      'bookshelfs': self.bookshelfs,
      'reviews': self.reviews,
    }
    with open(filepath, mode="w") as file:
      json.dump(doc, file)

  def load(self, filepath: str):
    if os.path.exists(filepath):
      doc = {}
      with open(filepath, mode="r") as file:
        doc = json.load(file)
      self.books = (doc.get('books') or [])
      self.users = (doc.get('users') or [])
      self.bookshelfs = (doc.get('bookshelfs') or [])
      self.reviews = (doc.get('reviews') or [])

  def generate_new(self, seed: int = 0):
    random.seed(seed)
    sexes = ['Male', 'Female']

    self.books = []
    # Alessandro Barbero
    self.books += ["OL35730354W", "OL36889945W", "OL38657125W", "OL38790472W"]
    # Michele Bulgakov
    self.books += ["OL676009W", "OL260422W", "OL260421W", "OL676004W"]
    # Federico Nietzsche
    self.books += ["OL98175W", "OL98174W", "OL98152W", "OL40190325W"]
    # Julius Evola
    self.books += ["OL717052W", "OL717051W", "OL717048W", "OL717049W"]

    topics = [_ for _ in range(1,115)]
    self.users = []
    for idx in range(10):
      preferences = remove_duplicates(random.choices(topics, k=15))
      self.users.append({"username": 'user%s' % idx,
                         "password": 'user%s' % idx,
                         "firstName": 'User %s' % idx,
                         "lastName": 'Group',
                         "gender": random.choice(sexes),
                         "email": 'user%s@usermail.com' % idx,
                         "preferences": preferences})

    self.bookshelfs = []
    for user in self.users:
      n_of_books = random.randint(1, 5)
      for idx in range(n_of_books):
        book = random.choice(self.books)
        while search(self.bookshelfs, (lambda entry: entry['userId'] == user['username'] and entry['bookId'] == book)) is not None:
          book = random.choice(self.books)
        read = random.choice([True, False])
        starred = random.choice([True, False])
        self.bookshelfs.append({"userId": user['username'], "bookId": book, "read": read, "starred": starred})

    self.reviews = []
    for user in self.users:
      n_of_books = random.randint(1, 5)
      for idx in range(n_of_books):
        book = random.choice(self.books)
        while search(self.reviews, (lambda entry: entry['userId'] == user['username'] and entry['bookId'] == book)) is not None:
          book = random.choice(self.books)
        score = random.randint(1,5)
        comment = random.choice(["Fr", "No Cap", "Bruh", "Ligma"])
        self.reviews.append({"userId": user['username'], "bookId": book, "score": score, "comment": comment})

  def upsert(self):
    for bookId in self.books:
      print(self.gateway.books().add_book(bookId))
    for user in self.users:
      print(self.gateway.users().add_user(user))
      self.gateway._tokens.user_token(user)
    for book_to_shelf in self.bookshelfs:
      print(self.gateway.readings().add_book_to_shelf(book_to_shelf))
    for review in self.reviews:
      print(self.gateway.readings().add_review(review))
    print(self.gateway.advices().compute_advices())

if __name__ == "__main__":
  config = {
    'gateway': {
      'BOOKS_API_ENDPOINT': 'http://localhost:3000',
      'USERS_API_ENDPOINT': 'http://localhost:3001',
      'READINGS_API_ENDPOINT': 'http://localhost:3002',
      'ADVICES_API_ENDPOINT': 'http://localhost:3003',
    },
    'seed': 0,
  }
  if len(sys.argv) > 1:
    configpath = sys.argv[1]
    with open(configpath) as file:
      config = yaml.load(file, Loader=yaml.Loader)
  cluster_payload = ClusterPayload(config)
  cluster_payload.load("./sims/dump.json")
  if cluster_payload.empty():
    cluster_payload.generate_new(seed=0)
  cluster_payload.dump("./sims/dump.json")
  cluster_payload.upsert()

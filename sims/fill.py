import os
import requests
import abc

BOOKS = []
# Alessandro Barbero
BOOKS += ["OL35730354W", "OL36889945W", "OL38657125W", "OL38790472W"]
# Michele Bulgakov
BOOKS += ["OL676009W", "OL260422W", "OL260421W", "OL676004W"]
# Federico Nietzsche
BOOKS += ["OL98175W", "OL98174W", "OL98152W", "OL40190325W"]
# Julius Evola
BOOKS += ["OL717052W", "OL717051W", "OL717048W", "OL717049W"]

USERS = [{"username": 'user%s' % idx,
          "password": 'user%s' % idx,
          "firstName": 'User %s' % idx,
          "lastName": 'Group',
          "gender": 'Male',
          "email": 'user%s@usermail.com' % idx
         } for idx in range(10)]

BOOKSHELFS = []
for faktor in range(1, 5):
  BOOKSHELFS += [
    {"userId": 'user%s' % idx, "bookId": BOOKS[abs(idx * faktor + 1) % len(BOOKS)], "read": False, "starred": False}
    for idx in range(10)
  ]

REVIEWS = []
for faktor in range(1, 5):
  REVIEWS += [
    {"userId": 'user%s' % idx, "bookId": BOOKS[abs((idx + 1) * faktor - 1) % len(BOOKS)], "score": 3, "comment": ""}
    for idx in range(10)
  ]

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

class BooksService(abc.ABC):
  def address(self, suffix: str):
    BASEURL = "http://localhost:3000"
    return "%s%s" % (BASEURL, suffix)

  @abc.abstractmethod
  def add_book(self, bookId: str) -> dict:
    pass

class UsersService(abc.ABC):
  def address(self, suffix: str):
    BASEURL = "http://localhost:3001"
    return "%s%s" % (BASEURL, suffix)

  @abc.abstractmethod
  def add_user(self, user: dict) -> dict:
    pass

class ReadingsService(abc.ABC):
  def address(self, suffix: str):
    BASEURL = "http://localhost:3002"
    return "%s%s" % (BASEURL, suffix)

  @abc.abstractmethod
  def add_book_to_shelf(self, book_to_shelf: dict) -> dict:
    pass

  @abc.abstractmethod
  def add_review(self, review: dict) -> dict:
    pass

class AdvicesService(abc.ABC):
  def address(self, suffix: str):
    BASEURL = "http://localhost:3003"
    return "%s%s" % (BASEURL, suffix)

  @abc.abstractmethod
  def compute_advices(self):
    pass

class BooksServiceImpl(BooksService):
  @tracert
  def add_book(self, bookId: str) -> dict:
    req = requests.post(self.address("/api/books"), json={"id": bookId})
    return req.json()

class UsersServiceImpl(UsersService):
  @tracert
  def add_user(self, user: dict) -> dict:
    preq = requests.get(self.address("/api/users/%s" % user["username"]))
    if preq.ok:
      return preq.json()
    req = requests.post(self.address("/api/users"), json=user)
    return req.json()

class ReadingsServiceImpl(ReadingsService):
  @tracert
  def add_book_to_shelf(self, book_to_shelf: dict) -> dict:
    req = requests.post(self.address("/api/bookshelf/%s" % book_to_shelf["userId"]), json=book_to_shelf)
    return req.json()

  @tracert
  def add_review(self, review: dict) -> dict:
    req = requests.post(self.address("/api/reviews"), json=review)
    return req.json()

class AdvicesServiceImpl(AdvicesService):
  @tracert
  def compute_advices(self):
    req = requests.post(self.address("/api/advices"))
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

class GatewayImpl(Gateway):
  def __init__(self) -> None:
    self._books = BooksServiceImpl()
    self._users = UsersServiceImpl()
    self._readings = ReadingsServiceImpl()
    self._advices = AdvicesServiceImpl()

  def books(self) -> BooksService:
    return self._books
  def users(self) -> UsersService:
    return self._users
  def readings(self) -> ReadingsService:
    return self._readings
  def advices(self) -> AdvicesService:
    return self._advices

def main():
  gateway = GatewayImpl()
  for bookId in BOOKS:
    print(gateway.books().add_book(bookId))
  for user in USERS:
    print(gateway.users().add_user(user))
  for book_to_shelf in BOOKSHELFS:
    print(gateway.readings().add_book_to_shelf(book_to_shelf))
  for review in REVIEWS:
    print(gateway.readings().add_review(review))
  print(gateway.advices().compute_advices())

if __name__ == "__main__":
  main()

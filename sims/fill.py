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

class BooksServiceImpl(BooksService):
  @tracert
  def add_book(self, bookId: str) -> dict:
    req = requests.post(self.address("/api/books"), json={"id": bookId})
    return req.json()

class Gateway(abc.ABC):
  @abc.abstractmethod
  def books(self) -> BooksService:
    pass

class GatewayImpl(Gateway):
  def __init__(self) -> None:
    self._books = BooksServiceImpl()

  def books(self) -> BooksService:
    return self._books

def main():
  gateway = GatewayImpl()
  for bookId in BOOKS:
    print(gateway.books().add_book(bookId))

if __name__ == "__main__":
  main()

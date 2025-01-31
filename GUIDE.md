# Introduction

This is the Cloud Computing project of group MTR:

- Refolli Francesco
- Toska Qazim
- Stefano Molari

The code for this project is available at [https://gitlab.com/frefolli/cloud-computing-project-unimib](https://gitlab.com/frefolli/cloud-computing-project-unimib).

## Other documents

A PDF presentation of the project can be found at `./slides.pdf`.

# Architecture

The cluster is composed of microservices which carry out books related services, caching service or administration services.
Authorization is enforced with JWT tokens which are required for almost all interactions (excluded most books-api endpoints and, of course, the frontend service).
Data is fractioned into multiple DBs where directly near to where needed or produced.
For microservices like advices-api, which requires data from other microservices, a series of HTTP calls are performed via (internal use only) "powerload" endpoints (which are strictly accessible only via a subset of JWTs released for API use only).
A JWT can be thus of three kind:
- User token (expires after 30 minutes, can access all endpoints which don't impact on other users, except POST books, of course)
- Admin User token (expires after 30 minutes, can access all endpoints except the powerload ones; this includes also job triggers)
- API token (expires after 5 minutes, can access only powerload endpoints or endpoints which don't require special things like the olcache service)

Tokens for users are released by `users-api` only via its `/api/login` endpoint. As an experimental feature, `/api/renew` takes an expiring token as input and returns a new token which extend it's validity time for other 30 minutes. This endpoint is principally thought to be used by our UI service which contains a Web Worker that checks if the user token is expiring in the next 5 minutes or otherwise sleep for other 5 minutes.
Since there was not time to extend this feature, if a user token expires accidentally, it is sufficient to reload the page to be taken to the Login page.

![Deployment](./images/deployment.png)

# Setup

From this point I assume you have downloaded a copy of the repository and that you are in the root of the project.
Follow one of the two setup processes:
- Native (NPM + NodeJS + Docker Compose)
- Kubernetes (Minikube + Kubernetes)

## Native

Execute `make` to setup all configuration files.
Then hit `make start` to start all services which will respond to those endpoints:

| Name | Endpoint |
| ---- | -------- |
| Books Service | [http://localhost:3000](http://localhost:3000) |
| Users Service | [http://localhost:3001](http://localhost:3001) |
| Readings Service | [http://localhost:3002](http://localhost:3002) |
| Advices Service | [http://localhost:3003](http://localhost:3003) |
| OlCache Service | [http://localhost:3004](http://localhost:3004) |
| Frontend Service | [http://localhost:5173](http://localhost:5173) |

## Kubernetes

Go to `./kubernetes` directory and read its README for its content.
TLDR: `./mk-start.sh`, then `./mk-build` and `./k8s-start.sh`.
K8s Endpoints:

- [http://frontend.bookly.info:80](http://frontend.bookly.info:80) (Frontend Service)
- [http://books.bookly.info:80](http://books.bookly.info:80)
- [http://users.bookly.info:80](http://users.bookly.info:80)
- [http://readings.bookly.info:80](http://readings.bookly.info:80)
- [http://advices.bookly.info:80](http://advices.bookly.info:80)

## Filling Up

If you want to load some demo data into the cluster use Python and:
- install packages listed in `./sims/requirements.txt`
- execute the script:
  - if you are running a native cluster: `python -m sims.fill`
  - if you are running a kubernetes cluster: `python -m sims.fill ./sims/kubernetes.yml`
- It will take some time to add books from OpenLibrary since their API is very slow (that's why we have a CACHE!!!!)

# UI

For debugging purposes there is already registred an admin account with (username: admin, password: admin), but you can create one you too.
These are some of the basic stuff you can do with our application.

## SignUp

![SignUp Page](./images/signup.png)

## Login

![Login Page](./images/login.png)

## Dashboard

![Dashboard Page](./images/dashboard.png)

## Search

Clicking on a book from Third Party will cause the system to import its data from OpenLibrary (this could take some time due to OL requests latency).

![Search Page](./images/search.png)

## Book View

![Book Page](./images/book.png)

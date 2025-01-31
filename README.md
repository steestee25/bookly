# cloud-computing-project-unimib

Repository contents summary:
- The [`./books-api`](./books-api) folder contains the `books-api` microservice that manages the data on books.
- The [`./books-postgres`](./books-postgres) folder contains the files to replicate the database of the `books-api` microservice.
- The [`./users-api`](./users-api) folder contains the `users-api` microservice that manages the data of the users.
- The [`./users-postgres`](./users-postgres) folder contains the files to replicate the database of the `users-api` microservice.
- The [`./readings-api`](./readings-api) folder contains the `readings-api` microservice that manages users' private virtual shelves, including readings and reviews.
- The [`./readings-postgres`](./readings-postgres) folder contains the files to replicate the `readings-api` microservice database.
- The [`./advices-api`](./advices-api) folder contains the `advices-api` microservice that manages reading suggestions.
- The [`./advices-postgres`](./advices-postgres) folder contains the files to replicate the `advices-api` microservice database.
- The [`./advices-redis`](./advices-redis) folder contains the files to replicate the `advices-api` microservice in-memory database (the BullMQ DB which is called that way for legacy reasons).
- The [`./olcache-api`](./olcache-api) folder contains the `olcache-api` microservice that manages reading suggestions.
- The [`./olcache-redis`](./olcache-redis) folder contains the files to replicate the `olcache-api` microservice in-memory database.
- The [`./frontend-ui`](./frontend-ui) folder contains the `frontend-ui` microservice that is responsible for managing the user interface and talking to other services.
- The [`./kubernetes`](./kubernetes) folder contains all the files for automation (of kubernetes and minikube) and for deploying services on the cluster.
- The [`./scrum`](./scrum) folder contains various files used for managing project processes.
- The [`./GUIDE.md`](./GUIDE.md) file contains a GUIDE on setup and running.
- The [`./slides.pdf`](./slides.pdf) file contains slides for the presentation.
- The [`./README.md`](./README.md) file is this repository manifest.

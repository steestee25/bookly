# Automation and Kubernetes

# Configurations

Configurations summary:
- The [`./ingress.yml`](./ingress.yml) file contains the service entry declaration for the super domain `bookly.info`, which are self explanatory:
  - `frontend.bookly.info`
  - `books.bookly.info`
  - `users.bookly.info`
  - `readings.bookly.info`
  - `advices.bookly.info`
  - (an ingress for the `olcache-api` isn't required as it's hidden behind the `books-api` abstraction)
- The [`./frontend-ui`](./frontend-ui) folder contains the configuration for the `frontend-ui` microservice.
- The [`./books-api`](./books-api) folder contains the configuration for the `books-api` microservice.
- The [`./books-postgres`](./books-postgres) folder contains the database configuration for the `books-api` microservice.
- The [`./users-api`](./users-api) folder contains the configuration for the `users-api` microservice.
- The [`./users-postgres`](./users-postgres) folder contains the database configuration for the `users-api` microservice.
- The [`./readings-api`](./readings-api) folder contains the configuration for the `readings-api` microservice.
- The [`./readings-postgres`](./readings-postgres) folder contains the database configuration for the `readings-api` microservice.
- The [`./advices-api`](./advices-api) folder contains the configuration for the `advices-api` microservice.
- The [`./advices-postgres`](./advices-postgres) folder contains the database configuration for the `advices-api` microservice.
- The [`./advices-redis`](./advices-redis) folder contains the Redis configuration for the `advices-api` microservice.
- The [`./olcache-api`](./olcache-api) folder contains the configuration for the `olcache-api` microservice.
- The [`./olcache-redis`](./olcache-redis) folder contains the Redis configuration for the `olcache-api` microservice.

# Scripts

Kubernetes could pull down the images from the registry, but we may have them available locally.
This is why it is possible to build the images inside the *minikube* environment, that is, the `eval $(minikube docker-env)` command is used to enter the environment and then it becomes possible to enter the subfolders and build the images.
For practical reasons, scripts have been created to automate the processes.

The following automation listings are defined:
- The [`./k8s-start.sh`](./k8s-start.sh) script loads all the services in the cluster by starting them.
- The [`./k8s-status.sh`](./k8s-status.sh) script displays the entry status.
- The [`./k8s-stop.sh`](./k8s-stop.sh) script removes all services from the cluster.
- The [`./mk-build.sh`](./mk-build.sh) script builds images in the minikube environment.
- The [`./mk-clean.sh`](./mk-clean.sh) script deletes the minikube instance.
- The [`./mk-start.sh`](./mk-start.sh) script initializes the minikube instance.
- The [`./mk-stop.sh`](./mk-stop.sh) script stops the minikube instance.
- The [`./mk-reset.sh`](./mk-reset.sh) script restarts minikube, deleting everything (including the image build phase).

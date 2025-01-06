# Automazione e Kubernetes

# Configurazioni

Riassunto delle configurazioni:
- Il fascicolo [`./ingress.yml`](./ingress.yml) contiene la dichiarazione dell'ingresso dei servizi per il super dominio `bookly.info`.
- La cartella [`./frontend-ui`](./frontend-ui) contiene la configurazione per il microservizio `frontend-ui`.
- La cartella [`./books-api`](./books-api) contiene la configurazione per il microservizio `books-api`.
- La cartella [`./books-postgres`](./books-postgres) contiene la configurazione della base di dati pel microservizio `books-api`.
- La cartella [`./users-api`](./users-api) contiene la configurazione per il microservizio `users-api`.
- La cartella [`./users-postgres`](./users-postgres) contiene la configurazione della base di dati pel microservizio `users-api`.
- La cartella [`./readings-api`](./readings-api) contiene la configurazione per il microservizio `readings-api`.
- La cartella [`./readings-postgres`](./readings-postgres) contiene la configurazione della base di dati pel microservizio `readings-api`.
- La cartella [`./advices-api`](./advices-api) contiene la configurazione per il microservizio `advices-api`.
- La cartella [`./advices-postgres`](./advices-postgres) contiene la configurazione della base di dati pel microservizio `advices-api`.
- La cartella [`./advices-redis`](./advices-redis) contiene la configurazione di Redis pel microservizio `advices-api`.

# Listati

Kubernetes non deve tirare giu' le immagini dal registro, ma deve averle a disposizione in locale. Ragion per cui e' necessario costruire le immagini dentro l'ambiente di *minikube*, ovvero si utilizza il comando `eval $(minikube docker-env)` per entrare nell'ambiente e quindi diventa possibile entrare nelle sotto cartelle e costruire le immagini. Per ragioni di praticita' sono stati creati degli script per automatizzare i processi. 

Sono definiti i seguenti listati di automazione:
 - Il listato [`./k8s-start.sh`](./k8s-start.sh) carica tutti i servizi nell'ammasso avviandoli.
 - Il listato [`./k8s-status.sh`](./k8s-status.sh) visualizza lo stato dell'ingresso.
 - Il listato [`./k8s-stop.sh`](./k8s-stop.sh) rimuove tutti i servizi dall'ammasso.
 - Il listato [`./mk-build.sh`](./mk-build.sh) costruisce le immagini nell'ambiente di minikube.
 - Il listato [`./mk-clean.sh`](./mk-clean.sh) elimina l'istanza di minikube.
 - Il listato [`./mk-start.sh`](./mk-start.sh) inizializza l'istanza di minikube.
 - Il listato [`./mk-stop.sh`](./mk-stop.sh) ferma l'istanza di minikube.
 - Il listato [`./mk-reset.sh`](./mk-reset.sh) riavvia minikube eliminando tutto quello che c'e' (include la fase di costruzione delle immagini).

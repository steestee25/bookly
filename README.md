# cloud-computing-project-unimib

Kubernetes non deve tirare giu' le immagini dal registro, ma deve averle a disposizione in locale. Ragion per cui e' necessario costruire le immagini dentro l'ambiente di *minikube*, ovvero si utilizza il comando `eval $(minikube docker-env)` per entrare nell'ambiente e quindi diventa possibile entrare nelle sotto cartelle e costruire le immagini. Per ragioni pratiche si e' creato uno script `./build.sh` che esegue automaticamente questi passi.
Per il medesimo discorso, si sono creati i file `k8s-start.sh` e `k8s-stop.sh` per far partire e distruggere il dislocamento dei servizi sull'ammasso di kubernetes.

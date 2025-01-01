@all:

start:
	docker-compose up -d

stop:
	docker-compose stop

reset:
	docker-compose down
	docker-compose up -d

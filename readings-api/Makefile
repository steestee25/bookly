@all:

start:
	npm run build
	npm start &> .log & echo $$! > .pid

attach:
	tail -f .log

stop:
	kill $$(cat .pid)
	rm .pid

restart: stop start

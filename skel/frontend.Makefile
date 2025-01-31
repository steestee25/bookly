@all:

start:
	npm run build
	npm run dev &> .log & echo $$! > .pid

attach:
	tail -f .log

stop:
	if [ -f .pid ]; then kill $$(cat .pid) && rm .pid; fi

restart: stop start

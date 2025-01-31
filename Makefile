@all: \
	frontend-ui/Makefile \
	books-api/Makefile \
	users-api/Makefile \
	readings-api/Makefile \
	advices-api/Makefile \
	olcache-api/Makefile \
	books-postgres/Makefile \
	users-postgres/Makefile \
	readings-postgres/Makefile \
	advices-postgres/Makefile \
	advices-redis/Makefile \
	olcache-redis/Makefile \
	books-api/.env \
	users-api/.env \
	readings-api/.env \
	advices-api/.env \
	olcache-api/.env \
	frontend-ui/.env \
	books-api/src/security.ts \
	readings-api/src/security.ts \
	advices-api/src/security.ts \
	olcache-api/src/security.ts \
	books-api/src/express.d.ts \
	readings-api/src/express.d.ts \
	advices-api/src/express.d.ts \
	olcache-api/src/express.d.ts

%-api/src/security.ts: ./users-api/src/security.ts
	cp ./users-api/src/security.ts $@
./users-api/src/security.ts:;

%-api/src/express.d.ts: ./users-api/src/express.d.ts
	cp ./users-api/src/express.d.ts $@
./users-api/src/express.d.ts:;

%-api/Makefile: ./skel/api.Makefile
	cp ./skel/api.Makefile $@

%-postgres/Makefile: ./skel/postgres.Makefile
	cp ./skel/postgres.Makefile $@

%-redis/Makefile: ./skel/redis.Makefile
	cp ./skel/redis.Makefile $@

%-api/.env: ./skel/%.env
	cp $^ $@

%-ui/.env: ./skel/%.env
	cp $^ $@

frontend-ui/Makefile: skel/frontend.Makefile
	cp skel/frontend.Makefile frontend-ui/Makefile

start:
	make -C advices-redis start
	make -C books-postgres start
	make -C olcache-redis start
	make -C users-postgres start
	make -C readings-postgres start
	make -C advices-postgres start
	make -C olcache-api start
	make -C books-api start
	make -C users-api start
	make -C readings-api start
	make -C advices-api start
	make -C frontend-ui start

stop:
	make -C books-postgres stop
	make -C olcache-redis stop
	make -C users-postgres stop
	make -C readings-postgres stop
	make -C advices-postgres stop
	make -C advices-redis stop
	make -C books-api stop
	make -C olcache-api stop
	make -C users-api stop
	make -C readings-api stop
	make -C advices-api stop
	make -C frontend-ui stop

restart:
	make -C books-postgres restart
	make -C olcache-redis restart
	make -C users-postgres restart
	make -C readings-postgres restart
	make -C advices-postgres restart
	make -C advices-redis restart
	make -C books-api restart
	make -C olcache-api restart
	make -C users-api restart
	make -C readings-api restart
	make -C advices-api restart
	make -C frontend-ui restart

reset:
	make -C books-api stop
	make -C olcache-api stop
	make -C users-api stop
	make -C readings-api stop
	make -C advices-api stop
	make -C frontend-ui stop
	make -C books-postgres reset
	make -C olcache-redis reset
	make -C users-postgres reset
	make -C readings-postgres reset
	make -C advices-postgres reset
	make -C advices-redis reset
	make -C books-api start
	make -C olcache-api start
	make -C users-api start
	make -C readings-api start
	make -C advices-api start
	make -C frontend-ui start

softreset:
	make -C books-api stop
	make -C olcache-api stop
	make -C users-api stop
	make -C readings-api stop
	make -C advices-api stop
	make -C frontend-ui stop
	# make -C books-postgres reset
	# make -C olcache-redis reset
	make -C users-postgres reset
	make -C readings-postgres reset
	make -C advices-postgres reset
	make -C advices-redis reset
	make -C books-api start
	make -C olcache-api start
	make -C users-api start
	make -C readings-api start
	make -C advices-api start
	make -C frontend-ui start

#pandoc GUIDE.md -f markdown-implicit_figures -o GUIDE.pdf

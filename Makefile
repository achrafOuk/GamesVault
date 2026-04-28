build: clean
	docker compose up


build-nocache: clean
	docker compose up --build

down: clean
	docker compose down -v --remove-orphans
	docker system prune -af --volumes

clean:
	rm -rf node_modules .turbo \
	**/*/node_modules **/*/dist **/*/build **/*/coverage **/*/.turbo **/*/.next  \
	**/*/.cache  **/*/logs  **/*/.pnpm-debug.log*

# optional: remove all containers, volumes, and networks (not just from compose)
nuke: clean
	-docker stop $$(docker ps -qa) 2>/dev/null
	-docker rm $$(docker ps -qa) 2>/dev/null
	-docker rmi -f $$(docker images -qa) 2>/dev/null
	-docker volume rm $$(docker volume ls -q) 2>/dev/null
	-docker network rm $$(docker network ls -q ) 2>/dev/null
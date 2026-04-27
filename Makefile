
up: 
	rm -rf **/*/node_modules **/*/dist **/*/build **/*/coverage **/*/.turbo **/*/.next **/*/.alchemy **/*/.nyc_output **/*/.cache **/*/.DS_Store **/*/logs **/*/npm-debug.log* **/*/yarn-debug.log* **/*/yarn-error.log* **/*/lerna-debug.log* **/*/.pnpm-debug.log*
	docker compose up

down:
	rm -rf **/*/node_modules **/*/dist **/*/build **/*/coverage **/*/.turbo **/*/.next **/*/.alchemy **/*/.nyc_output **/*/.cache **/*/.DS_Store **/*/logs **/*/npm-debug.log* **/*/yarn-debug.log* **/*/yarn-error.log* **/*/lerna-debug.log* **/*/.pnpm-debug.log*
	docker compose down -v --remove-orphans
	docker system prune -af --volumes
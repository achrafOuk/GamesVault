# ---------- Stage 1: Generate SSL certificate ----------
FROM alpine:3.20 AS certs

RUN apk add --no-cache openssl

# Create directory for certs
WORKDIR /certs

# Generate self-signed certificate
RUN openssl req -x509 -nodes -days 365 \
    -newkey rsa:2048 \
    -keyout server.key \
    -out server.crt \
    -subj "/C=US/ST=State/L=City/O=Dev/OU=Dev/CN=localhost"

# ---------- Stage 2: NGINX ----------
FROM nginx:alpine

# Copy SSL certs from previous stage
COPY --from=certs /certs/server.crt /etc/nginx/ssl/server.crt
COPY --from=certs /certs/server.key /etc/nginx/ssl/server.key

# Copy custom nginx config
COPY nginx/default.conf /etc/nginx/nginx.conf

EXPOSE 80 443

CMD ["nginx", "-g", "daemon off;"]
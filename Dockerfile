FROM nginx:1.27-alpine

LABEL org.opencontainers.image.title="Danny teach you to be an engineer"
LABEL org.opencontainers.image.licenses="MIT AND CC-BY-NC-SA-4.0"

COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY . /usr/share/nginx/html

EXPOSE 80


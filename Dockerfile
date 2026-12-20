FROM nginx:1.27-alpine

LABEL org.opencontainers.image.title="Danny teach you to be an engineer"
LABEL org.opencontainers.image.licenses="LicenseRef-Danny-Source-Available-1.0 AND LicenseRef-Danny-Educational-Content-1.0"

COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY . /usr/share/nginx/html

EXPOSE 80


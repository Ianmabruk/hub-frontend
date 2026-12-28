FROM nginx:1.27-alpine

RUN mkdir -p /var/cache/nginx/public && chown -R nginx:nginx /var/cache/nginx
COPY nginx.conf.template /etc/nginx/templates/default.conf.template

EXPOSE 80 443

# Football GM Online — PHP + Apache image (used by Coolify)
FROM php:8.3-apache
RUN docker-php-ext-install pdo_mysql \
 && a2enmod rewrite headers \
 && sed -ri 's/AllowOverride None/AllowOverride All/g' /etc/apache2/apache2.conf \
 && printf 'post_max_size=32M\nmemory_limit=256M\n' > /usr/local/etc/php/conf.d/fgm.ini \
 && echo "ServerName localhost" > /etc/apache2/conf-available/servername.conf && a2enconf servername
COPY public/ /var/www/html/
RUN mkdir -p /var/www/html/data && chown -R www-data:www-data /var/www/html/data
EXPOSE 80

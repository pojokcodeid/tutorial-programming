FROM docker.io/library/php:8.4-fpm-alpine

RUN apk add --no-cache \
    bash \
    curl \
    git \
    icu-dev \
    libpng-dev \
    libzip-dev \
    mariadb-client \
    oniguruma-dev \
    sqlite-dev \
    unzip \
    $PHPIZE_DEPS \
  && docker-php-ext-install -j"$(nproc)" \
    bcmath \
    gd \
    intl \
    mbstring \
    opcache \
    pcntl \
    pdo_mysql \
    pdo_sqlite \
    zip \
  && pecl install redis \
  && docker-php-ext-enable redis \
  && apk del $PHPIZE_DEPS

COPY --from=docker.io/library/composer:2 /usr/bin/composer /usr/bin/composer

COPY php/local.ini /usr/local/etc/php/conf.d/99-laravel.ini
COPY scripts/entrypoint.sh /usr/local/bin/laravel-entrypoint.sh
RUN chmod +x /usr/local/bin/laravel-entrypoint.sh

WORKDIR /var/www/html

ENTRYPOINT ["/usr/local/bin/laravel-entrypoint.sh"]
CMD ["php-fpm"]

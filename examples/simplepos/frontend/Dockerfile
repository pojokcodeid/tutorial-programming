# Multi-stage build: tahap pertama mengompilasi aset, tahap kedua
# menyajikannya lewat nginx. Hasil akhir tidak membawa node_modules
# sehingga image jauh lebih kecil dan attack surface lebih sedikit.
FROM node:24-alpine AS build
WORKDIR /app

# Salin manifest dulu agar lapisan dependency di-cache: perubahan source
# tidak memaksa npm ci berjalan ulang selama package-lock.json tidak berubah.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:1.27-alpine
# nginx.conf sudah berisi server { listen 80; root /usr/share/nginx/html; ... }
# termasuk fallback SPA dan proxy /api ke service "api" di compose network.
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

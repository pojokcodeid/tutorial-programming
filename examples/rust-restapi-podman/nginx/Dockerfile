# ============================================================
# Image Nginx untuk reverse proxy (pelajaran 17).
#
# Conf dibakar ke dalam image alih-alih di-bind dari host:
# `podman compose up` tetap jalan di mesin mana pun tanpa
# bergantung pada direktori host yang ikut ter-mount ke VM.
#
# Build:  podman build -t rust-restapi-proxy nginx/
# ============================================================
FROM docker.io/library/nginx:alpine

COPY reverse-proxy.conf /etc/nginx/conf.d/default.conf

# Docker Learning Lab (v0.8)

Entorno web pseudo-interactivo para aprender Docker de forma segura (sin ejecutar Docker real).

## Incluye

- Sidebar de modulos con progreso.
- Sidebar retráctil (desktop) para ganar espacio de lectura.
- Teoria por modulo: marco teorico, checklist y errores comunes.
- Panel de reto con pistas y solucion.
- Terminal simulada con historial de comandos.
- Progreso persistente con `localStorage`.
- Estado Docker simulado de imagenes, contenedores y volumenes.
- Modo pseudo-shell dentro del contenedor con prompt contextual.
- Editor/preview local para bind mount (`./html/index.html`).
- Editor de Dockerfile + build simulado (`docker build -t ... .`).
- Laboratorio de build context con `.dockerignore`.
- Laboratorio Python con `app.py`, `requirements.txt` y plantilla Dockerfile.
- Laboratorio Compose web (`docker-compose.yml`).
- Laboratorio Compose app + db con `.env`.
- Redes Docker simuladas (`docker network ls/create`).
- Limpieza de recursos simulada (`prune`).
- Modo de diagnostico guiado (`docker diagnose`).
- Teoria completa literal por modulo (0-24) cargada desde `theory-data.js`.

## Modulos incluidos

- `Modulo 0 - Introduccion al entorno`
- `Modulo 1 - Que es Docker`
- `Modulo 2 - Primer contenedor con hello-world`
- `Modulo 3 - Imagenes Docker`
- `Modulo 4 - Contenedores en ejecucion`
- `Modulo 5 - Puertos y acceso desde navegador`
- `Modulo 6 - Logs y diagnostico basico`
- `Modulo 7 - Entrar dentro de un contenedor`
- `Modulo 8 - Volumenes`
- `Modulo 9 - Bind mounts: conectar carpetas locales`
- `Modulo 10 - Dockerfile basico`
- `Modulo 11 - Build context y copia de archivos`
- `Modulo 12 - Imagenes para aplicaciones Python`
- `Modulo 13 - Docker Compose basico`
- `Modulo 14 - Compose con base de datos`
- `Modulo 15 - Redes Docker`
- `Modulo 16 - Variables de entorno y .env`
- `Modulo 17 - Limpieza y mantenimiento`
- `Modulo 18 - Errores frecuentes`
- `Modulo 19 - Proyecto guiado 1: web estatica con Nginx`
- `Modulo 20 - Proyecto guiado 2: app Python contenerizada`
- `Modulo 21 - Proyecto guiado 3: app + base de datos con Docker Compose`
- `Modulo 22 - Neo4j con Docker`
- `Modulo 23 - Buenas practicas`
- `Modulo 24 - Modo examen o reto final`

## Comandos soportados en v0.8

- `docker --version`
- `docker info`
- `docker run hello-world`
- `docker pull <imagen>`
- `docker images`
- `docker run <imagen>`
- `docker run --name <nombre> <imagen>`
- `docker run --name <nombre> -p <host:container> <imagen>`
- `docker run --name <nombre> -v <volumen:ruta> <imagen>`
- `docker run --name <nombre> -p <host:container> -v <volumen:ruta> <imagen>`
- `docker run --name <nombre> -p <host:container> -v ./html:/usr/share/nginx/html nginx`
- `docker ps`
- `docker ps -a`
- `docker stop <nombre>`
- `docker start <nombre>`
- `docker rm <nombre>`
- `docker logs <nombre>`
- `docker logs -f <nombre>`
- `docker inspect <nombre>`
- `docker exec -it <nombre> sh`
- `docker volume create <nombre>`
- `docker volume ls`
- `docker network ls`
- `docker network create <nombre>`
- `docker network inspect <nombre>`
- `docker run --name <nombre> --network <red> <imagen>`
- `docker build -t <nombre> .`
- `docker container prune`
- `docker image prune`
- `docker volume prune`
- `docker system prune`
- `docker system prune --volumes`
- `docker compose up -d`
- `docker compose ps`
- `docker compose logs <servicio>`
- `docker compose down`
- `docker diagnose list`
- `docker diagnose <caso>`
- `pwd`, `ls`, `cd`, `cat`, `exit` (solo en modo dentro de contenedor)
- `clear`

## Ejecucion local

Desde esta carpeta:

```bash
python3 -m http.server 8080
```

Abrir en navegador:

- `http://localhost:8080`

## Nota

La terminal es didactica: no ejecuta comandos del sistema ni usa Docker instalado.

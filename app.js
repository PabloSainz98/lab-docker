const STORAGE_KEY = "docker-learning-lab-v0.8";
const LEGACY_STORAGE_KEYS = ["docker-learning-lab-v0.7", "docker-learning-lab-v0.6"];

const DEFAULT_BIND_HTML = `<main style="font-family:system-ui;padding:24px">
  <h1>Docker Learning Lab</h1>
  <p>Esta pagina viene desde un bind mount simulado.</p>
</main>`;

const DEFAULT_DOCKERFILE = `FROM python:3.12-slim
WORKDIR /app
COPY app.py .
CMD ["python", "app.py"]`;

const DEFAULT_APP_PY = `print("Hola desde app.py en Docker Learning Lab")`;
const DEFAULT_REQUIREMENTS = "";
const DEFAULT_DOCKERIGNORE = "";
const PYTHON_DOCKERFILE_TEMPLATE = `FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app.py .
CMD ["python", "app.py"]`;
const COMPOSE_WEB_TEMPLATE = `services:
  web:
    image: nginx
    ports:
      - "8080:80"`;
const COMPOSE_APP_DB_TEMPLATE = `services:
  app:
    build: .
    depends_on:
      - db
    environment:
      DATABASE_HOST: \${DATABASE_HOST}
      DATABASE_USER: \${DATABASE_USER}
      DATABASE_PASSWORD: \${DATABASE_PASSWORD}

  db:
    image: postgres:16
    environment:
      POSTGRES_USER: \${DATABASE_USER}
      POSTGRES_PASSWORD: \${DATABASE_PASSWORD}
      POSTGRES_DB: \${DATABASE_NAME}
    volumes:
      - db_data:/var/lib/postgresql/data

volumes:
  db_data:`;
const COMPOSE_ENV_TEMPLATE = `DATABASE_HOST=localhost
DATABASE_USER=usuario
DATABASE_PASSWORD=password
DATABASE_NAME=midb`;
const DIAGNOSTIC_CASES = {
  "port-ocupado": {
    title: "Puerto ocupado",
    cause: "Otro contenedor/proceso ya usa el host port que intentas publicar.",
    fix: "Cambia el host port (ej: 8081:80) o para el contenedor que lo usa.",
  },
  "nombre-duplicado": {
    title: "Nombre de contenedor duplicado",
    cause: "Ya existe un contenedor con ese nombre.",
    fix: "Usa otro nombre o elimina el contenedor existente tras detenerlo.",
  },
  copy: {
    title: "COPY falla en build",
    cause: "El archivo no existe en el build context o fue excluido por .dockerignore.",
    fix: "Corrige la ruta de COPY y revisa .dockerignore.",
  },
  "db-localhost": {
    title: "Conexion app -> db en Compose falla",
    cause: "La app usa localhost en vez del nombre del servicio db.",
    fix: "Configura DATABASE_HOST=db y vuelve a levantar Compose.",
  },
  "se-apaga": {
    title: "Contenedor se para enseguida",
    cause: "El proceso principal termina y el contenedor pasa a exited.",
    fix: "Revisa CMD/ENTRYPOINT y consulta docker logs antes de borrar.",
  },
};
const MODULE_THEORY_RAW =
  typeof window !== "undefined" && window.MODULE_THEORY_RAW
    ? window.MODULE_THEORY_RAW
    : {};

function createDefaultLocalFiles() {
  return {
    "./html/index.html": DEFAULT_BIND_HTML,
    Dockerfile: DEFAULT_DOCKERFILE,
    "app.py": DEFAULT_APP_PY,
    "requirements.txt": DEFAULT_REQUIREMENTS,
    ".dockerignore": DEFAULT_DOCKERIGNORE,
    "docker-compose.yml": COMPOSE_WEB_TEMPLATE,
    ".env": COMPOSE_ENV_TEMPLATE,
  };
}

const modules = [
  {
    id: "module-0",
    title: "Modulo 0 - Introduccion al entorno",
    summary:
      "Conoce como usar este laboratorio: teoria, terminal simulada, retos y progreso.",
    difficulty: "Inicio",
    theory: {
      sections: [
        {
          title: "Que es este entorno",
          text:
            "Esta aplicacion es una simulacion didactica. Practicas comandos y decisiones de Docker sin tocar tu sistema real.",
        },
        {
          title: "Como avanzar por modulos",
          text:
            "Lee la teoria, prueba comandos sugeridos y completa el reto. El progreso se guarda automaticamente en localStorage.",
        },
      ],
      checklist: [
        "Identifico donde esta teoria, reto y terminal.",
        "Entiendo que el output es simulado, no real.",
        "Se como pasar al siguiente modulo.",
      ],
      pitfalls: [
        "Saltar directamente a comandos sin leer el objetivo.",
        "Confundir simulacion con ejecucion real de Docker.",
      ],
    },
    conceptCards: [
      {
        title: "Terminal simulada",
        text: "Puedes practicar sin riesgo.",
      },
      {
        title: "Feedback inmediato",
        text: "Cada comando valido tiene salida explicativa.",
      },
      {
        title: "Progreso local",
        text: "Tu avance se conserva al recargar.",
      },
    ],
    visualFlow: [
      "Leer objetivo",
      "Probar comando",
      "Ver feedback",
      "Comprobar reto",
    ],
    commandExamples: ["docker --version", "clear"],
    quiz: null,
    challenge: {
      objective:
        "Ejecuta `docker --version` para verificar que dominas la terminal de este entorno.",
      hints: [
        "Escribe el comando exactamente como aparece.",
        "Si quieres limpiar salida, usa `clear`.",
      ],
      solution: ["docker --version"],
      validate: ({ progress }) => {
        const used = progress["module-0"]?.usedCommands || [];
        return used.includes("docker --version");
      },
    },
  },
  {
    id: "module-1",
    title: "Modulo 1 - Que es Docker",
    summary:
      "Entiende conceptos base: Docker, imagen y contenedor. Ejecuta `docker info` y valida conceptos con quiz.",
    difficulty: "Inicio",
    theory: {
      sections: [
        {
          title: "Problema que resuelve Docker",
          text:
            "Permite ejecutar software en entornos consistentes. Reduce diferencias entre equipos y evita muchos 'en mi maquina funciona'.",
        },
        {
          title: "Imagen vs contenedor",
          text:
            "Imagen: plantilla inmutable. Contenedor: instancia en ejecucion (o creada) de esa imagen.",
        },
      ],
      checklist: [
        "Puedo explicar imagen y contenedor con mis palabras.",
        "Entiendo para que sirve `docker info`.",
      ],
      pitfalls: [
        "Pensar que imagen y contenedor son lo mismo.",
        "Creer que Docker Desktop y Docker Engine son exactamente iguales.",
      ],
    },
    conceptCards: [
      {
        title: "Docker",
        text: "Tecnologia para empaquetar y ejecutar apps en contenedores.",
      },
      {
        title: "Imagen",
        text: "Plantilla con dependencias y configuracion.",
      },
      {
        title: "Contenedor",
        text: "Instancia activa o creada a partir de una imagen.",
      },
      {
        title: "Docker Desktop",
        text: "Distribucion local para trabajar con Docker.",
      },
    ],
    visualFlow: ["Imagen", "docker run", "Contenedor"],
    commandExamples: ["docker --version", "docker info"],
    quiz: {
      question: "Selecciona la afirmacion correcta:",
      options: [
        "Una imagen ya es un proceso ejecutandose.",
        "Un contenedor es una instancia de una imagen.",
        "Docker Desktop es el unico componente de Docker.",
      ],
      answerIndex: 1,
      successMessage:
        "Correcto: imagen = plantilla, contenedor = instancia de la plantilla.",
      failureMessage:
        "Revisa la diferencia entre plantilla (imagen) e instancia (contenedor).",
    },
    challenge: {
      objective:
        "Ejecuta `docker info` para ver un resumen del entorno simulado.",
      hints: [
        "El comando correcto es `docker info`.",
        "Observa los contadores de imagenes y contenedores.",
      ],
      solution: ["docker info"],
      validate: ({ progress }) => {
        const used = progress["module-1"]?.usedCommands || [];
        return used.includes("docker info");
      },
    },
  },
  {
    id: "module-2",
    title: "Modulo 2 - Primer contenedor: hello-world",
    summary:
      "Simula el primer `docker run hello-world` y entiende cada paso interno del flujo.",
    difficulty: "Inicio",
    theory: {
      sections: [
        {
          title: "Que hace `docker run`",
          text:
            "Docker busca la imagen localmente. Si no existe, la descarga. Despues crea un contenedor y lo ejecuta.",
        },
        {
          title: "Flujo mental recomendado",
          text:
            "Buscar imagen -> descargar si falta -> crear contenedor -> ejecutar -> revisar salida.",
        },
      ],
      checklist: [
        "Entiendo por que Docker primero busca localmente.",
        "Entiendo la secuencia imagen -> contenedor.",
      ],
      pitfalls: [
        "Confundir descarga de imagen con creacion de contenedor.",
        "Pensar que un contenedor siempre queda en running.",
      ],
    },
    conceptCards: [
      {
        title: "Buscar imagen",
        text: "Docker intenta resolver primero en local.",
      },
      {
        title: "Descargar imagen",
        text: "Si no existe, se descarga del registro.",
      },
      {
        title: "Crear y ejecutar",
        text: "Se crea el contenedor y se lanza el proceso.",
      },
    ],
    visualFlow: [
      "docker run hello-world",
      "Buscar imagen",
      "Descargar",
      "Crear contenedor",
      "Ejecutar",
    ],
    commandExamples: ["docker run hello-world", "docker info", "clear"],
    quiz: null,
    challenge: {
      objective:
        "Ejecuta `docker run hello-world` y confirma que entiendes la secuencia de arranque.",
      hints: [
        "Escribe exactamente: `docker run hello-world`.",
        "Revisa la salida paso a paso del simulador.",
      ],
      solution: ["docker run hello-world"],
      validate: ({ dockerState, progress }) => {
        const used = progress["module-2"]?.usedCommands || [];
        return dockerState.helloWorldRuns > 0 && used.includes("docker run hello-world");
      },
    },
  },
  {
    id: "module-3",
    title: "Modulo 3 - Imagenes Docker",
    summary:
      "Aprende a listar imagenes y a descargar nuevas con `docker pull`.",
    difficulty: "Inicio",
    theory: {
      sections: [
        {
          title: "Que es una imagen",
          text:
            "Una imagen es una plantilla lista para crear contenedores. No es un proceso en ejecucion.",
        },
        {
          title: "Nombre y tag",
          text:
            "Normalmente usaras `nombre:tag`. Si no indicas tag, Docker asume `latest`.",
        },
      ],
      checklist: [
        "Se listar imagenes con `docker images`.",
        "Se descargar una imagen con `docker pull`.",
      ],
      pitfalls: [
        "Pensar que `latest` significa siempre la mejor version para produccion.",
        "Confundir nombre de imagen con version (tag).",
      ],
    },
    conceptCards: [
      {
        title: "docker images",
        text: "Lista imagenes locales disponibles.",
      },
      {
        title: "docker pull",
        text: "Descarga una imagen al entorno local.",
      },
      {
        title: "Tag",
        text: "Version o variante de una imagen (`python:3.12`).",
      },
    ],
    visualFlow: [
      "docker images",
      "docker pull nginx",
      "docker pull python:3.12",
      "docker images",
    ],
    commandExamples: [
      "docker images",
      "docker pull nginx",
      "docker pull python:3.12",
    ],
    quiz: {
      question: "En `python:3.12`, que representa `3.12`?",
      options: [
        "El nombre del contenedor",
        "El tag (version) de la imagen",
        "El puerto de la aplicacion",
      ],
      answerIndex: 1,
      successMessage: "Correcto: `3.12` es el tag.",
      failureMessage: "Pista: el tag identifica version o variante de una imagen.",
    },
    challenge: {
      objective:
        "Ejecuta `docker images`, descarga `nginx` y verifica que aparece en el listado.",
      hints: [
        "Orden sugerido: `docker images` -> `docker pull nginx` -> `docker images`.",
        "Si `nginx` aparece con tag `latest`, el reto esta completado.",
      ],
      solution: ["docker images", "docker pull nginx", "docker images"],
      validate: ({ dockerState, progress }) => {
        const used = progress["module-3"]?.usedCommands || [];
        return (
          dockerState.images.has("nginx:latest") &&
          used.includes("docker images") &&
          used.includes("docker pull nginx")
        );
      },
    },
  },
  {
    id: "module-4",
    title: "Modulo 4 - Contenedores en ejecucion",
    summary:
      "Practica crear, listar, parar, arrancar y borrar contenedores simulados.",
    difficulty: "Inicio",
    theory: {
      sections: [
        {
          title: "Imagen vs contenedor ejecutandose",
          text:
            "Tener una imagen no implica tener contenedores activos. Un contenedor se crea al ejecutar `docker run`.",
        },
        {
          title: "Estados frecuentes",
          text:
            "En esta fase trabajamos sobre todo con `running` y `exited`. `docker ps -a` te da visibilidad completa.",
        },
      ],
      checklist: [
        "Puedo crear un contenedor con nombre.",
        "Puedo listar activos con `docker ps` y todos con `docker ps -a`.",
        "Se que no puedo borrar un contenedor running.",
      ],
      pitfalls: [
        "Intentar borrar un contenedor sin detenerlo.",
        "Olvidar usar nombre y perder trazabilidad en pruebas.",
      ],
    },
    conceptCards: [
      {
        title: "docker run",
        text: "Crea y arranca un contenedor.",
      },
      {
        title: "docker ps / ps -a",
        text: "Consulta estado de contenedores.",
      },
      {
        title: "docker stop / start / rm",
        text: "Gestion del ciclo de vida del contenedor.",
      },
    ],
    visualFlow: [
      "docker run --name mi-nginx nginx",
      "docker ps",
      "docker stop mi-nginx",
      "docker ps -a",
      "docker rm mi-nginx",
    ],
    commandExamples: [
      "docker run --name mi-nginx nginx",
      "docker ps",
      "docker stop mi-nginx",
      "docker ps -a",
      "docker rm mi-nginx",
    ],
    quiz: null,
    challenge: {
      objective:
        "Crea `mi-nginx`, listalo en ejecucion, detenlo, revisalo en `ps -a` y luego borralo.",
      hints: [
        "Si no tienes la imagen, `docker run` la descargara automaticamente.",
        "Recuerda: para borrar, primero debe estar detenido.",
      ],
      solution: [
        "docker run --name mi-nginx nginx",
        "docker ps",
        "docker stop mi-nginx",
        "docker ps -a",
        "docker rm mi-nginx",
      ],
      validate: ({ dockerState, progress }) => {
        const used = progress["module-4"]?.usedCommands || [];
        const stillExists = dockerState.containers.some(
          (container) => container.name === "mi-nginx"
        );
        return (
          !stillExists &&
          used.includes("docker run --name mi-nginx nginx") &&
          used.includes("docker ps") &&
          used.includes("docker stop mi-nginx") &&
          used.includes("docker ps -a") &&
          used.includes("docker rm mi-nginx")
        );
      },
    },
  },
  {
    id: "module-5",
    title: "Modulo 5 - Puertos y acceso desde navegador",
    summary:
      "Entiende el mapeo de puertos (`-p`) y que pasa cuando un puerto local ya esta ocupado.",
    difficulty: "Inicio",
    theory: {
      sections: [
        {
          title: "Que significa `-p 8080:80`",
          text:
            "El primer puerto (8080) es del host. El segundo (80) es del contenedor. Accedes desde el navegador a `localhost:8080`.",
        },
        {
          title: "Puerto ocupado",
          text:
            "Si otro contenedor running ya usa el puerto local, Docker devuelve error y no arranca el nuevo contenedor.",
        },
      ],
      checklist: [
        "Puedo identificar puerto del host y puerto del contenedor.",
        "Se leer el mapeo de puertos en `docker ps`.",
        "Entiendo por que dos contenedores no pueden compartir el mismo host port a la vez.",
      ],
      pitfalls: [
        "Invertir el orden de puertos (host:container).",
        "Pensar que se entra por el puerto interno directamente en el navegador.",
      ],
    },
    conceptCards: [
      {
        title: "Host port",
        text: "Puerto local que expones en tu maquina.",
      },
      {
        title: "Container port",
        text: "Puerto interno donde escucha la app dentro del contenedor.",
      },
      {
        title: "Conflicto de puerto",
        text: "Ocurre cuando un host port ya esta en uso.",
      },
    ],
    visualFlow: [
      "docker run --name web -p 8080:80 nginx",
      "localhost:8080",
      "docker ps",
      "Ver mapeo de puertos",
    ],
    commandExamples: [
      "docker run --name web -p 8080:80 nginx",
      "docker ps",
      "docker run --name web2 -p 8080:80 nginx",
    ],
    quiz: {
      question: "En `-p 8080:80`, cual es el puerto del ordenador?",
      options: [
        "80",
        "8080",
        "Ambos son del contenedor",
      ],
      answerIndex: 1,
      successMessage: "Correcto: 8080 es host, 80 es contenedor.",
      failureMessage: "Pista: el formato es host:contenedor.",
    },
    challenge: {
      objective:
        "Lanza `web` con `-p 8080:80` y verifica en `docker ps` que el mapeo aparece.",
      hints: [
        "Usa: `docker run --name web -p 8080:80 nginx`.",
        "Despues ejecuta `docker ps` y revisa la columna PORTS.",
        "Extra: prueba lanzar otro con `-p 8080:80` para ver el error de puerto ocupado.",
      ],
      solution: [
        "docker run --name web -p 8080:80 nginx",
        "docker ps",
      ],
      validate: ({ dockerState, progress }) => {
        const used = progress["module-5"]?.usedCommands || [];
        const web = dockerState.containers.find(
          (container) =>
            container.name === "web" &&
            container.status === "running" &&
            container.portMap &&
            container.portMap.hostPort === "8080" &&
            container.portMap.containerPort === "80"
        );
        return (
          Boolean(web) &&
          used.includes("docker run --name web -p 8080:80 nginx") &&
          used.includes("docker ps")
        );
      },
    },
  },
  {
    id: "module-6",
    title: "Modulo 6 - Logs y diagnostico basico",
    summary:
      "Aprende a inspeccionar salida de contenedores y a diagnosticar errores simples antes de borrar recursos.",
    difficulty: "Inicio",
    theory: {
      sections: [
        {
          title: "Que son los logs",
          text:
            "Son la salida del proceso principal del contenedor. Suelen ser el primer lugar para entender por que algo no funciona.",
        },
        {
          title: "Primero observar, luego actuar",
          text:
            "Antes de borrar o recrear contenedores, revisa logs y estado (`docker ps`, `docker ps -a`) para no perder contexto.",
        },
      ],
      checklist: [
        "Se usar `docker logs <nombre>`.",
        "Entiendo para que sirve `docker logs -f <nombre>`.",
        "Interpreto un error de contenedor no encontrado.",
      ],
      pitfalls: [
        "Borrar contenedores sin mirar logs.",
        "Interpretar un log sin revisar tambien el estado del contenedor.",
      ],
    },
    conceptCards: [
      {
        title: "docker logs",
        text: "Muestra salida registrada del contenedor.",
      },
      {
        title: "docker logs -f",
        text: "Modo seguimiento continuo (simulado en este entorno).",
      },
      {
        title: "docker inspect",
        text: "Vista estructurada de metadatos del contenedor.",
      },
    ],
    visualFlow: [
      "docker logs web",
      "Detectar sintoma",
      "docker inspect web",
      "Tomar decision",
    ],
    commandExamples: [
      "docker logs web",
      "docker logs -f web",
      "docker inspect web",
    ],
    quiz: {
      question: "Que comando consultar primero para ver salida de un contenedor?",
      options: [
        "docker rmi <imagen>",
        "docker logs <nombre>",
        "docker volume ls",
      ],
      answerIndex: 1,
      successMessage: "Correcto: logs suele ser el primer paso de diagnostico.",
      failureMessage: "Pista: necesitas ver la salida del proceso del contenedor.",
    },
    challenge: {
      objective:
        "Consulta logs de `web` y usa tambien `docker logs -f web` para practicar diagnostico.",
      hints: [
        "Si no existe `web`, crealo: `docker run --name web -p 8080:80 nginx`.",
        "Luego ejecuta `docker logs web` y `docker logs -f web`.",
      ],
      solution: [
        "docker run --name web -p 8080:80 nginx",
        "docker logs web",
        "docker logs -f web",
      ],
      validate: ({ dockerState, progress }) => {
        const used = progress["module-6"]?.usedCommands || [];
        const webExists = dockerState.containers.some(
          (container) => container.name === "web"
        );
        return (
          webExists &&
          used.includes("docker logs web") &&
          used.includes("docker logs -f web")
        );
      },
    },
  },
  {
    id: "module-7",
    title: "Modulo 7 - Entrar dentro de un contenedor",
    summary:
      "Practica `docker exec -it` y comandos Linux basicos dentro del contenedor: `pwd`, `ls`, `cd`, `cat`, `exit`.",
    difficulty: "Intermedio",
    theory: {
      sections: [
        {
          title: "Que hace `docker exec -it`",
          text:
            "Te abre una shell dentro de un contenedor que ya existe y esta corriendo. `-it` activa modo interactivo para poder escribir comandos.",
        },
        {
          title: "Host vs interior del contenedor",
          text:
            "Fuera del contenedor administras Docker. Dentro del contenedor inspeccionas archivos y procesos de esa instancia.",
        },
      ],
      checklist: [
        "Se entrar con `docker exec -it <nombre> sh`.",
        "Reconozco que el prompt cambia cuando estoy dentro.",
        "Se volver al host usando `exit`.",
      ],
      pitfalls: [
        "Intentar entrar en un contenedor parado.",
        "Olvidar salir del contenedor y pensar que sigues en host.",
      ],
    },
    conceptCards: [
      {
        title: "docker exec -it",
        text: "Abre shell interactiva en contenedor running.",
      },
      {
        title: "Prompt contextual",
        text: "El prompt cambia para indicar si estas en host o en contenedor.",
      },
      {
        title: "Comandos internos",
        text: "En esta simulacion soportamos `pwd`, `ls`, `cd`, `cat`, `exit`.",
      },
    ],
    visualFlow: [
      "docker exec -it web sh",
      "pwd",
      "cd /usr/share/nginx/html",
      "cat index.html",
      "exit",
    ],
    commandExamples: [
      "docker exec -it web sh",
      "pwd",
      "ls",
      "cd /usr/share/nginx/html",
      "cat index.html",
      "exit",
    ],
    quiz: {
      question: "Que comando te devuelve al host desde el interior del contenedor?",
      options: [
        "docker ps",
        "exit",
        "docker stop",
      ],
      answerIndex: 1,
      successMessage: "Correcto: `exit` cierra la shell interna y vuelve al host.",
      failureMessage: "Pista: es un comando de shell, no un comando Docker.",
    },
    challenge: {
      objective:
        "Entra en `web`, revisa la ruta y lee `index.html`; despues vuelve al host.",
      hints: [
        "Si no existe `web`, crealo con `docker run --name web -p 8080:80 nginx`.",
        "Flujo sugerido: exec -> pwd -> cd -> cat -> exit.",
      ],
      solution: [
        "docker run --name web -p 8080:80 nginx",
        "docker exec -it web sh",
        "pwd",
        "cd /usr/share/nginx/html",
        "cat index.html",
        "exit",
      ],
      validate: ({ progress }) => {
        const used = progress["module-7"]?.usedCommands || [];
        return (
          used.includes("docker exec -it web sh") &&
          used.includes("pwd") &&
          used.includes("cd /usr/share/nginx/html") &&
          used.includes("cat index.html") &&
          used.includes("exit")
        );
      },
    },
  },
  {
    id: "module-8",
    title: "Modulo 8 - Volumenes",
    summary:
      "Aprende persistencia de datos con `docker volume create`, `docker volume ls` y contenedores que montan volumenes con `-v`.",
    difficulty: "Intermedio",
    theory: {
      sections: [
        {
          title: "Por que usar volumenes",
          text:
            "Los contenedores son efimeros: puedes borrarlos y recrearlos. Los volumenes separan los datos para que sobrevivan a ese ciclo.",
        },
        {
          title: "Que significa `-v datos:/ruta`",
          text:
            "Montas el volumen llamado `datos` dentro del contenedor en `/ruta`. Esa ruta queda respaldada por almacenamiento persistente.",
        },
      ],
      checklist: [
        "Puedo crear un volumen con `docker volume create`.",
        "Puedo listar volumenes con `docker volume ls`.",
        "Entiendo que borrar contenedor no borra volumen automaticamente.",
      ],
      pitfalls: [
        "Pensar que `docker rm` elimina tambien el volumen por defecto.",
        "No diferenciar datos de contenedor y datos persistentes.",
      ],
    },
    conceptCards: [
      {
        title: "Volumen",
        text: "Unidad de persistencia gestionada por Docker.",
      },
      {
        title: "Montaje con -v",
        text: "Conecta volumen y ruta interna del contenedor.",
      },
      {
        title: "Persistencia",
        text: "Borras contenedor, pero el volumen sigue disponible.",
      },
    ],
    visualFlow: [
      "docker volume create datos",
      "docker run --name db -v datos:/var/lib/postgresql/data postgres",
      "docker rm db",
      "docker volume ls",
    ],
    commandExamples: [
      "docker volume create datos",
      "docker volume ls",
      "docker run --name db -v datos:/var/lib/postgresql/data postgres",
      "docker stop db",
      "docker rm db",
      "docker volume ls",
    ],
    quiz: {
      question: "Que ocurre con un volumen al ejecutar `docker rm` sobre su contenedor?",
      options: [
        "Siempre se borra automaticamente.",
        "Permanece, salvo que lo elimines de forma explicita.",
        "Se convierte en imagen.",
      ],
      answerIndex: 1,
      successMessage: "Correcto: el volumen persiste hasta que lo eliminas.",
      failureMessage: "Pista: contenedor y volumen tienen ciclos de vida distintos.",
    },
    challenge: {
      objective:
        "Crea `datos`, arranca `db` montando ese volumen, borra el contenedor y comprueba que el volumen sigue.",
      hints: [
        "Comandos clave: `docker volume create datos`, `docker run --name db -v datos:/var/lib/postgresql/data postgres`, `docker rm db`, `docker volume ls`.",
        "Si `db` esta running, detenlo antes de borrarlo.",
      ],
      solution: [
        "docker volume create datos",
        "docker run --name db -v datos:/var/lib/postgresql/data postgres",
        "docker stop db",
        "docker rm db",
        "docker volume ls",
      ],
      validate: ({ dockerState, progress }) => {
        const used = progress["module-8"]?.usedCommands || [];
        const dbExists = dockerState.containers.some((container) => container.name === "db");
        return (
          dockerState.volumes.has("datos") &&
          !dbExists &&
          used.includes("docker volume create datos") &&
          used.includes("docker run --name db -v datos:/var/lib/postgresql/data postgres") &&
          used.includes("docker rm db") &&
          used.includes("docker volume ls")
        );
      },
    },
  },
  {
    id: "module-9",
    title: "Modulo 9 - Bind mounts: conectar carpetas locales",
    summary:
      "Monta `./html` dentro de Nginx, edita `index.html` y valida que el contenido se refleje en el contenedor.",
    difficulty: "Intermedio",
    theory: {
      sections: [
        {
          title: "Volumen vs bind mount",
          text:
            "Con volumen, Docker gestiona el almacenamiento. Con bind mount, conectas una ruta local concreta de tu proyecto.",
        },
        {
          title: "Caso real de desarrollo",
          text:
            "Editas archivos en tu editor local y el contenedor los usa al instante. Es el flujo tipico para desarrollo web.",
        },
      ],
      checklist: [
        "Entiendo la diferencia entre volumen y bind mount.",
        "Se leer `-v ./html:/usr/share/nginx/html`.",
        "Puedo verificar el archivo montado desde dentro del contenedor.",
      ],
      pitfalls: [
        "Montar una ruta local equivocada.",
        "Esperar persistencia de volumen cuando realmente usas bind mount local.",
      ],
    },
    conceptCards: [
      {
        title: "Ruta local",
        text: "`./html` representa una carpeta del host.",
      },
      {
        title: "Ruta interna",
        text: "`/usr/share/nginx/html` es donde Nginx lee el HTML.",
      },
      {
        title: "Edicion en caliente",
        text: "Cambias local y el contenedor ve esos cambios.",
      },
    ],
    visualFlow: [
      "Editar ./html/index.html",
      "docker run --name web-bind -p 8080:80 -v ./html:/usr/share/nginx/html nginx",
      "docker exec -it web-bind sh",
      "cat /usr/share/nginx/html/index.html",
    ],
    commandExamples: [
      "docker run --name web-bind -p 8080:80 -v ./html:/usr/share/nginx/html nginx",
      "docker exec -it web-bind sh",
      "cat /usr/share/nginx/html/index.html",
      "exit",
    ],
    quiz: {
      question: "En `-v ./html:/usr/share/nginx/html`, que parte corresponde al host?",
      options: [
        "/usr/share/nginx/html",
        "./html",
        "Ambas son del contenedor",
      ],
      answerIndex: 1,
      successMessage: "Correcto: `./html` es la ruta local del host.",
      failureMessage: "Pista: en `host:contenedor`, lo primero es host.",
    },
    challenge: {
      objective:
        "Edita `./html/index.html` desde el panel, monta bind mount en `web-bind` y comprueba su contenido dentro del contenedor.",
      hints: [
        "Guarda el HTML en el panel de laboratorio antes de lanzar el contenedor.",
        "Usa `docker run --name web-bind -p 8080:80 -v ./html:/usr/share/nginx/html nginx`.",
        "Verifica con `docker exec -it web-bind sh` y `cat /usr/share/nginx/html/index.html`.",
      ],
      solution: [
        "Editar y guardar ./html/index.html",
        "docker run --name web-bind -p 8080:80 -v ./html:/usr/share/nginx/html nginx",
        "docker exec -it web-bind sh",
        "cat /usr/share/nginx/html/index.html",
        "exit",
      ],
      validate: ({ dockerState, progress }) => {
        const used = progress["module-9"]?.usedCommands || [];
        const webWithBind = dockerState.containers.some(
          (container) =>
            container.name === "web-bind" &&
            container.status === "running" &&
            Array.isArray(container.volumeMounts) &&
            container.volumeMounts.some(
              (mount) =>
                mount.type === "bind" &&
                mount.source === "./html" &&
                mount.target === "/usr/share/nginx/html"
            )
        );
        return (
          webWithBind &&
          dockerState.localFiles["./html/index.html"] !== DEFAULT_BIND_HTML &&
          used.includes(
            "docker run --name web-bind -p 8080:80 -v ./html:/usr/share/nginx/html nginx"
          ) &&
          used.includes("docker exec -it web-bind sh") &&
          (used.includes("cat /usr/share/nginx/html/index.html") ||
            used.includes("cat index.html"))
        );
      },
    },
  },
  {
    id: "module-10",
    title: "Modulo 10 - Dockerfile basico",
    summary:
      "Edita un Dockerfile, valida `FROM` y `CMD`, construye imagen con `docker build` y ejecutala.",
    difficulty: "Intermedio",
    theory: {
      sections: [
        {
          title: "Que es un Dockerfile",
          text:
            "Es un guion declarativo para construir una imagen propia con pasos repetibles.",
        },
        {
          title: "Instrucciones minimas",
          text:
            "En esta fase validamos que exista `FROM` y `CMD`. Sin base (`FROM`) ni comando de arranque (`CMD`), el build queda incompleto.",
        },
      ],
      checklist: [
        "Se el rol de `FROM`.",
        "Se el rol de `CMD`.",
        "Puedo construir una imagen con `docker build -t <tag> .`.",
      ],
      pitfalls: [
        "Olvidar `FROM`.",
        "Construir imagen sin comando de ejecucion (`CMD`).",
      ],
    },
    conceptCards: [
      {
        title: "FROM",
        text: "Define la imagen base.",
      },
      {
        title: "COPY",
        text: "Copia archivos al contexto interno de la imagen.",
      },
      {
        title: "CMD",
        text: "Comando por defecto al ejecutar el contenedor.",
      },
    ],
    visualFlow: [
      "Editar Dockerfile",
      "docker build -t mi-python .",
      "docker images",
      "docker run mi-python",
    ],
    commandExamples: [
      "docker build -t mi-python .",
      "docker images",
      "docker run mi-python",
    ],
    quiz: {
      question: "Que instruccion es obligatoria para indicar la imagen base?",
      options: [
        "RUN",
        "FROM",
        "EXPOSE",
      ],
      answerIndex: 1,
      successMessage: "Correcto: todo Dockerfile empieza con una base (`FROM`).",
      failureMessage: "Pista: sin imagen base no hay build util.",
    },
    challenge: {
      objective:
        "Asegura un Dockerfile valido, construye `mi-python` y ejecuta la imagen.",
      hints: [
        "Verifica que el Dockerfile tenga `FROM` y `CMD`.",
        "Comando build: `docker build -t mi-python .`.",
        "Luego ejecuta `docker run mi-python`.",
      ],
      solution: [
        "Editar y guardar Dockerfile con FROM y CMD",
        "docker build -t mi-python .",
        "docker run mi-python",
      ],
      validate: ({ dockerState, progress }) => {
        const used = progress["module-10"]?.usedCommands || [];
        const dockerfile = dockerState.localFiles["Dockerfile"] || "";
        const hasFrom = /^\s*FROM\s+/im.test(dockerfile);
        const hasCmd = /^\s*CMD\s+/im.test(dockerfile);
        return (
          hasFrom &&
          hasCmd &&
          dockerState.images.has("mi-python:latest") &&
          used.includes("docker build -t mi-python .") &&
          used.includes("docker run mi-python")
        );
      },
    },
  },
  {
    id: "module-11",
    title: "Modulo 11 - Build context y copia de archivos",
    summary:
      "Entiende que archivos entran al build y como `.dockerignore` afecta a `COPY`.",
    difficulty: "Intermedio",
    theory: {
      sections: [
        {
          title: "Que es el build context",
          text:
            "Cuando ejecutas `docker build -t app .`, Docker solo puede copiar archivos que estan dentro del contexto (`.`) y no filtrados por `.dockerignore`.",
        },
        {
          title: "Errores tipicos de COPY",
          text:
            "Si `COPY` apunta a un archivo inexistente o ignorado, el build falla con error de contexto.",
        },
      ],
      checklist: [
        "Puedo identificar el contexto en `docker build -t app .`.",
        "Se cuando usar `.dockerignore`.",
        "Puedo corregir una ruta `COPY` incorrecta.",
      ],
      pitfalls: [
        "Ignorar con `.dockerignore` un archivo que luego necesitas copiar.",
        "Pensar que Docker puede copiar archivos fuera del contexto.",
      ],
    },
    conceptCards: [
      {
        title: "Contexto",
        text: "Conjunto de archivos enviados al daemon durante build.",
      },
      {
        title: "COPY",
        text: "Solo funciona con fuentes presentes en el contexto.",
      },
      {
        title: ".dockerignore",
        text: "Reduce contexto y evita copiar basura innecesaria.",
      },
    ],
    visualFlow: [
      "Editar Dockerfile y .dockerignore",
      "docker build -t app-context .",
      "Revisar errores o exito",
      "Ajustar COPY si hace falta",
    ],
    commandExamples: [
      "docker build -t app-context .",
      "docker images",
    ],
    quiz: {
      question: "Que pasa si `COPY` referencia un archivo ignorado por `.dockerignore`?",
      options: [
        "Docker lo copia igual.",
        "El build falla por archivo no disponible en contexto.",
        "Docker lo descarga de internet.",
      ],
      answerIndex: 1,
      successMessage: "Correcto: para Docker, ese archivo no existe en el contexto.",
      failureMessage: "Pista: `.dockerignore` afecta directamente a `COPY`.",
    },
    challenge: {
      objective:
        "Configura `Dockerfile` y `.dockerignore`, construye `app-context` y verifica build exitoso.",
      hints: [
        "Asegura un `COPY` a archivos que realmente existan en el contexto.",
        "Anade al menos una regla simple en `.dockerignore`.",
        "Ejecuta `docker build -t app-context .`.",
      ],
      solution: [
        "Editar y guardar Dockerfile + .dockerignore",
        "docker build -t app-context .",
        "docker images",
      ],
      validate: ({ dockerState, progress }) => {
        const used = progress["module-11"]?.usedCommands || [];
        const dockerfile = dockerState.localFiles.Dockerfile || "";
        const dockerignore = dockerState.localFiles[".dockerignore"] || "";
        const hasCopy = /^\s*COPY\s+app\.py\s+\./im.test(dockerfile);
        return (
          hasCopy &&
          dockerignore.trim().length > 0 &&
          dockerState.images.has("app-context:latest") &&
          used.includes("docker build -t app-context .")
        );
      },
    },
  },
  {
    id: "module-12",
    title: "Modulo 12 - Imagenes para aplicaciones Python",
    summary:
      "Crea una imagen Python con `requirements.txt` y observa cache basica de capas.",
    difficulty: "Intermedio",
    theory: {
      sections: [
        {
          title: "Orden de capas",
          text:
            "Copiar primero `requirements.txt` permite reutilizar la capa de dependencias cuando no cambian.",
        },
        {
          title: "Build y run",
          text:
            "El flujo base es: editar archivos -> `docker build -t app-python .` -> `docker run app-python`.",
        },
      ],
      checklist: [
        "Se editar `app.py` y `requirements.txt`.",
        "Entiendo por que se copia `requirements.txt` antes del codigo.",
        "Puedo construir y ejecutar una imagen Python.",
      ],
      pitfalls: [
        "Instalar dependencias despues de copiar todo el codigo y perder cache.",
        "Olvidar `CMD` para ejecutar la app.",
      ],
    },
    conceptCards: [
      {
        title: "requirements.txt",
        text: "Define dependencias Python de la imagen.",
      },
      {
        title: "RUN pip install",
        text: "Crea una capa cacheable de dependencias.",
      },
      {
        title: "CMD",
        text: "Arranca la app al hacer `docker run`.",
      },
    ],
    visualFlow: [
      "Editar app.py / requirements.txt / Dockerfile",
      "docker build -t app-python .",
      "docker run app-python",
      "Reconstruir y observar cache",
    ],
    commandExamples: [
      "docker build -t app-python .",
      "docker run app-python",
      "docker build -t app-python .",
    ],
    quiz: {
      question: "Que archivo suele copiarse primero para mejorar cache en apps Python?",
      options: [
        "app.py",
        "requirements.txt",
        "README.md",
      ],
      answerIndex: 1,
      successMessage: "Correcto: asi se cachea mejor la instalacion de dependencias.",
      failureMessage: "Pista: piensa en la capa de `pip install`.",
    },
    challenge: {
      objective:
        "Prepara archivos Python, construye `app-python` y ejecuta la imagen.",
      hints: [
        "Usa la plantilla Python en el laboratorio y guarda.",
        "Ejecuta `docker build -t app-python .`.",
        "Luego ejecuta `docker run app-python`.",
      ],
      solution: [
        "Guardar app.py / requirements.txt / Dockerfile",
        "docker build -t app-python .",
        "docker run app-python",
      ],
      validate: ({ dockerState, progress }) => {
        const used = progress["module-12"]?.usedCommands || [];
        const dockerfile = dockerState.localFiles.Dockerfile || "";
        const requirements = dockerState.localFiles["requirements.txt"] || "";
        const hasReqCopy = /^\s*COPY\s+requirements\.txt\s+\./im.test(dockerfile);
        const hasPipInstall = /^\s*RUN\s+pip\s+install/im.test(dockerfile);
        return (
          requirements.trim().length > 0 &&
          hasReqCopy &&
          hasPipInstall &&
          dockerState.images.has("app-python:latest") &&
          used.includes("docker build -t app-python .") &&
          used.includes("docker run app-python")
        );
      },
    },
  },
  {
    id: "module-13",
    title: "Modulo 13 - Docker Compose basico",
    summary:
      "Aprende a levantar servicios con `docker compose up -d`, listarlos y apagarlos.",
    difficulty: "Intermedio",
    theory: {
      sections: [
        {
          title: "Que aporta Docker Compose",
          text:
            "Permite describir varios servicios en un solo `docker-compose.yml` y gestionarlos como un proyecto.",
        },
        {
          title: "Flujo minimo",
          text:
            "`docker compose up -d` levanta servicios, `docker compose ps` muestra estado y `docker compose down` desmonta el proyecto.",
        },
      ],
      checklist: [
        "Puedo definir un servicio `web` en YAML.",
        "Se ejecutar `docker compose up -d`.",
        "Se apagar todo con `docker compose down`.",
      ],
      pitfalls: [
        "Pensar que Compose reemplaza Docker: en realidad lo orquesta.",
        "No validar la estructura basica del YAML antes de levantar.",
      ],
    },
    conceptCards: [
      {
        title: "Servicio",
        text: "Unidad declarada en Compose (ej: web, db, app).",
      },
      {
        title: "Compose file",
        text: "Archivo YAML con servicios, puertos y configuracion.",
      },
      {
        title: "Proyecto",
        text: "Conjunto de servicios gestionados juntos.",
      },
    ],
    visualFlow: [
      "Editar docker-compose.yml",
      "docker compose up -d",
      "docker compose ps",
      "docker compose down",
    ],
    commandExamples: [
      "docker compose up -d",
      "docker compose ps",
      "docker compose down",
    ],
    quiz: {
      question: "Que comando levanta los servicios en segundo plano?",
      options: [
        "docker compose ps",
        "docker compose up -d",
        "docker compose down",
      ],
      answerIndex: 1,
      successMessage: "Correcto: `up -d` inicia servicios en background.",
      failureMessage: "Pista: `ps` solo lista y `down` apaga.",
    },
    challenge: {
      objective:
        "Define un servicio `web`, levantalo con Compose, revisa estado y baja el proyecto.",
      hints: [
        "Usa el laboratorio para editar `docker-compose.yml`.",
        "Ejecuta `docker compose up -d` y luego `docker compose ps`.",
        "Termina con `docker compose down`.",
      ],
      solution: [
        "Editar y guardar docker-compose.yml con servicio web",
        "docker compose up -d",
        "docker compose ps",
        "docker compose down",
      ],
      validate: ({ dockerState, progress }) => {
        const used = progress["module-13"]?.usedCommands || [];
        return (
          used.includes("docker compose up -d") &&
          used.includes("docker compose ps") &&
          used.includes("docker compose down") &&
          !dockerState.compose.active
        );
      },
    },
  },
  {
    id: "module-14",
    title: "Modulo 14 - Compose con base de datos",
    summary:
      "Levanta `app` + `db`, usa `.env` y entiende por que en Compose se usa `db` en vez de `localhost`.",
    difficulty: "Intermedio",
    theory: {
      sections: [
        {
          title: "Arquitectura app + db",
          text:
            "En Compose, cada servicio tiene nombre resoluble por red interna. Para conectar desde app a db, el host correcto es `db`.",
        },
        {
          title: "Variables de entorno",
          text:
            "Puedes parametrizar el YAML con `${VARIABLE}` y resolverlas desde `.env`.",
        },
      ],
      checklist: [
        "Se configurar `DATABASE_HOST` en `app`.",
        "Entiendo que `localhost` dentro de app no apunta a db.",
        "Puedo diagnosticar con `docker compose logs app`.",
      ],
      pitfalls: [
        "Usar `localhost` en la app y romper la conexion a db.",
        "Olvidar definir variables necesarias en `.env`.",
      ],
    },
    conceptCards: [
      {
        title: "depends_on",
        text: "Define orden basico de arranque entre servicios.",
      },
      {
        title: "DATABASE_HOST=db",
        text: "La app alcanza la base por nombre de servicio.",
      },
      {
        title: "Compose logs",
        text: "Primer punto para diagnosticar conectividad.",
      },
    ],
    visualFlow: [
      "Editar docker-compose.yml y .env",
      "docker compose up -d",
      "docker compose ps",
      "docker compose logs app",
      "docker compose down",
    ],
    commandExamples: [
      "docker compose up -d",
      "docker compose ps",
      "docker compose logs app",
      "docker compose down",
    ],
    quiz: {
      question: "Dentro del servicio app, que host debe usar para hablar con Postgres?",
      options: [
        "localhost",
        "db",
        "127.0.0.1",
      ],
      answerIndex: 1,
      successMessage: "Correcto: `db` es el nombre del servicio en la red Compose.",
      failureMessage: "Pista: en Compose usas nombres de servicio, no localhost.",
    },
    challenge: {
      objective:
        "Levanta `app` + `db` con Compose usando `DATABASE_HOST=db`, valida logs y baja el proyecto.",
      hints: [
        "En el laboratorio puedes cargar plantilla app+db.",
        "Asegura `DATABASE_HOST=db` en `.env`.",
        "Ejecuta `docker compose logs app` para validar conexion simulada.",
      ],
      solution: [
        "Guardar docker-compose.yml + .env con DATABASE_HOST=db",
        "docker compose up -d",
        "docker compose ps",
        "docker compose logs app",
        "docker compose down",
      ],
      validate: ({ dockerState, progress }) => {
        const used = progress["module-14"]?.usedCommands || [];
        const envContent = dockerState.localFiles[".env"] || "";
        const hostIsDb = /^DATABASE_HOST\s*=\s*db\s*$/im.test(envContent);
        return (
          hostIsDb &&
          used.includes("docker compose up -d") &&
          used.includes("docker compose ps") &&
          used.includes("docker compose logs app") &&
          used.includes("docker compose down") &&
          !dockerState.compose.active
        );
      },
    },
  },
  {
    id: "module-15",
    title: "Modulo 15 - Redes Docker",
    summary:
      "Crea redes, conecta contenedores por nombre y entiende comunicacion interna vs puertos publicados.",
    difficulty: "Intermedio",
    theory: {
      sections: [
        {
          title: "Que es una red Docker",
          text:
            "Una red permite que contenedores se descubran por nombre y se comuniquen de forma aislada.",
        },
        {
          title: "Bridge y redes personalizadas",
          text:
            "Por defecto existe `bridge`, pero en proyectos reales conviene crear redes con nombre explicito.",
        },
      ],
      checklist: [
        "Puedo listar redes con `docker network ls`.",
        "Puedo crear una red con `docker network create mi-red`.",
        "Puedo lanzar contenedores en una red concreta.",
      ],
      pitfalls: [
        "Asumir que todos los contenedores se ven por nombre sin compartir red.",
        "Confundir red interna con puertos publicados al host.",
      ],
    },
    conceptCards: [
      {
        title: "Red bridge",
        text: "Red local de Docker para comunicacion entre contenedores.",
      },
      {
        title: "Nombre de servicio",
        text: "Si comparten red, se resuelven por nombre.",
      },
      {
        title: "Aislamiento",
        text: "Contenedores en redes distintas no se ven igual.",
      },
    ],
    visualFlow: [
      "docker network ls",
      "docker network create mi-red",
      "docker run --name app --network mi-red nginx",
      "docker run --name db --network mi-red postgres",
    ],
    commandExamples: [
      "docker network ls",
      "docker network create mi-red",
      "docker run --name app --network mi-red nginx",
      "docker run --name db --network mi-red postgres",
    ],
    quiz: {
      question: "Para que dos contenedores se resuelvan por nombre, que necesitan compartir?",
      options: [
        "El mismo volumen",
        "La misma red",
        "La misma imagen",
      ],
      answerIndex: 1,
      successMessage: "Correcto: la resolucion por nombre depende de la red.",
      failureMessage: "Pista: piensa en conectividad interna, no en almacenamiento.",
    },
    challenge: {
      objective:
        "Crea `mi-red` y lanza `app` y `db` conectados a esa red.",
      hints: [
        "Primero ejecuta `docker network create mi-red`.",
        "Luego usa `docker run --name app --network mi-red nginx`.",
        "Repite con `db` y `postgres`.",
      ],
      solution: [
        "docker network create mi-red",
        "docker run --name app --network mi-red nginx",
        "docker run --name db --network mi-red postgres",
      ],
      validate: ({ dockerState, progress }) => {
        const used = progress["module-15"]?.usedCommands || [];
        const hasNetwork =
          dockerState.networks && typeof dockerState.networks.has === "function"
            ? dockerState.networks.has("mi-red")
            : false;
        const appInNetwork = dockerState.containers.some(
          (container) => container.name === "app" && (container.network || "bridge") === "mi-red"
        );
        const dbInNetwork = dockerState.containers.some(
          (container) => container.name === "db" && (container.network || "bridge") === "mi-red"
        );
        return (
          hasNetwork &&
          appInNetwork &&
          dbInNetwork &&
          used.includes("docker network create mi-red") &&
          used.includes("docker run --name app --network mi-red nginx") &&
          used.includes("docker run --name db --network mi-red postgres")
        );
      },
    },
  },
  {
    id: "module-16",
    title: "Modulo 16 - Variables de entorno y .env",
    summary:
      "Configura variables en Compose con `.env`, evita secretos hardcodeados y valida valores resueltos.",
    difficulty: "Intermedio",
    theory: {
      sections: [
        {
          title: "Variables de entorno",
          text:
            "Permiten parametrizar configuraciones sin fijar valores sensibles directamente en el compose.",
        },
        {
          title: "Buenas practicas basicas",
          text:
            "Usa `${VARIABLE}` en YAML, define valores en `.env` y evita poner passwords literales en el compose.",
        },
      ],
      checklist: [
        "Se definir valores en `.env`.",
        "Puedo usar `${VARIABLE}` en `docker-compose.yml`.",
        "Entiendo por que `DATABASE_HOST` debe ser `db` en Compose.",
      ],
      pitfalls: [
        "Dejar `DATABASE_HOST=localhost` en app+db.",
        "Hardcodear contrasenas en YAML.",
      ],
    },
    conceptCards: [
      {
        title: "${VARIABLE}",
        text: "Interpolacion de valores desde `.env`.",
      },
      {
        title: ".env",
        text: "Fuente de configuracion por entorno.",
      },
      {
        title: "Secretos",
        text: "Evita ponerlos en texto plano dentro del compose.",
      },
    ],
    visualFlow: [
      "Editar docker-compose.yml",
      "Editar .env",
      "docker compose up -d",
      "docker compose logs app",
    ],
    commandExamples: [
      "docker compose up -d",
      "docker compose ps",
      "docker compose logs app",
      "docker compose down",
    ],
    quiz: {
      question: "Dentro de Compose, cual suele ser el host correcto para la base de datos?",
      options: [
        "localhost",
        "db",
        "0.0.0.0",
      ],
      answerIndex: 1,
      successMessage: "Correcto: usa el nombre del servicio (`db`).",
      failureMessage: "Pista: localhost apunta al propio contenedor app.",
    },
    challenge: {
      objective:
        "Configura compose + .env sin warnings de entorno, levanta servicios y valida logs.",
      hints: [
        "Usa la plantilla app+db del laboratorio.",
        "Cambia a `DATABASE_HOST=db` en `.env`.",
        "Evita passwords hardcodeados en compose y ejecuta `docker compose logs app`.",
      ],
      solution: [
        "Guardar compose/.env con placeholders y DATABASE_HOST=db",
        "docker compose up -d",
        "docker compose ps",
        "docker compose logs app",
        "docker compose down",
      ],
      validate: ({ dockerState, progress }) => {
        const used = progress["module-16"]?.usedCommands || [];
        const composeContent = dockerState.localFiles["docker-compose.yml"] || "";
        const envContent = dockerState.localFiles[".env"] || "";
        const warnings = analyzeComposeEnvUsage(composeContent, envContent);
        const hostIsDb = /^DATABASE_HOST\s*=\s*db\s*$/im.test(envContent);
        return (
          hostIsDb &&
          warnings.length === 0 &&
          used.includes("docker compose up -d") &&
          used.includes("docker compose ps") &&
          used.includes("docker compose logs app") &&
          used.includes("docker compose down")
        );
      },
    },
  },
  {
    id: "module-17",
    title: "Modulo 17 - Limpieza y mantenimiento",
    summary:
      "Aprende a limpiar recursos no usados con prune sin perder datos importantes por accidente.",
    difficulty: "Intermedio",
    theory: {
      sections: [
        {
          title: "Cuando limpiar",
          text:
            "Tras pruebas, suelen quedar contenedores detenidos, imagenes sin uso y redes/volumenes huerfanos.",
        },
        {
          title: "Riesgo principal",
          text:
            "`docker system prune --volumes` tambien puede borrar volumenes no usados. Revisa antes de ejecutar.",
        },
      ],
      checklist: [
        "Se usar `docker container prune`.",
        "Se usar `docker image prune`.",
        "Entiendo que `--volumes` es mas agresivo.",
      ],
      pitfalls: [
        "Borrar volumenes sin verificar si guardaban datos importantes.",
        "Limpiar sin revisar estado de contenedores.",
      ],
    },
    conceptCards: [
      {
        title: "Container prune",
        text: "Elimina contenedores en estado exited.",
      },
      {
        title: "Image prune",
        text: "Limpia imagenes no referenciadas por contenedores.",
      },
      {
        title: "System prune",
        text: "Limpieza combinada; con `--volumes` incluye volumenes.",
      },
    ],
    visualFlow: [
      "docker ps -a",
      "docker container prune",
      "docker image prune",
      "docker system prune --volumes",
    ],
    commandExamples: [
      "docker container prune",
      "docker image prune",
      "docker volume prune",
      "docker system prune --volumes",
    ],
    quiz: {
      question: "Que comando es mas agresivo para datos persistentes?",
      options: [
        "docker ps -a",
        "docker system prune --volumes",
        "docker image prune",
      ],
      answerIndex: 1,
      successMessage: "Correcto: con `--volumes` puedes perder datos persistentes no usados.",
      failureMessage: "Pista: busca el flag que menciona volumenes.",
    },
    challenge: {
      objective:
        "Ejecuta limpieza selectiva y termina con `docker system prune --volumes` dejando el entorno sin huerfanos.",
      hints: [
        "Lanza primero `docker container prune` e `docker image prune`.",
        "Si quieres, revisa recursos con `docker info` antes y despues.",
        "Finaliza con `docker system prune --volumes`.",
      ],
      solution: [
        "docker container prune",
        "docker image prune",
        "docker system prune --volumes",
      ],
      validate: ({ dockerState, progress }) => {
        const used = progress["module-17"]?.usedCommands || [];
        const noExited = dockerState.containers.every((container) => container.status === "running");
        const orphanVolume = [...dockerState.volumes].some(
          (volumeName) =>
            !dockerState.containers.some((container) =>
              (container.volumeMounts || []).some(
                (mount) => mount.type === "volume" && mount.source === volumeName
              )
            )
        );
        const orphanNetwork = [...dockerState.networks].some(
          (networkName) =>
            networkName !== "bridge" &&
            !dockerState.containers.some(
              (container) => (container.network || "bridge") === networkName
            )
        );
        return (
          noExited &&
          !orphanVolume &&
          !orphanNetwork &&
          used.includes("docker container prune") &&
          used.includes("docker image prune") &&
          used.includes("docker system prune --volumes")
        );
      },
    },
  },
  {
    id: "module-18",
    title: "Modulo 18 - Errores frecuentes",
    summary:
      "Practica diagnostico guiado de errores habituales: puertos, nombres duplicados, COPY y Compose.",
    difficulty: "Intermedio",
    theory: {
      sections: [
        {
          title: "Diagnosticar antes de actuar",
          text:
            "Evita borrar a ciegas. Primero identifica sintoma, causa probable y siguiente accion.",
        },
        {
          title: "Errores tipicos en Docker",
          text:
            "Puerto ocupado, nombre duplicado, imagen faltante, COPY incorrecto y host mal configurado en Compose.",
        },
      ],
      checklist: [
        "Puedo reconocer un error de puerto ocupado.",
        "Puedo interpretar un fallo de COPY.",
        "Se proponer una accion concreta para resolver cada caso.",
      ],
      pitfalls: [
        "Aplicar siempre la misma solucion para errores distintos.",
        "No mirar logs ni mensaje exacto del error.",
      ],
    },
    conceptCards: [
      {
        title: "Sintoma",
        text: "Lo que ves en terminal/logs.",
      },
      {
        title: "Causa raiz",
        text: "Motivo tecnico real detras del fallo.",
      },
      {
        title: "Siguiente paso",
        text: "Accion minima para validar o resolver.",
      },
    ],
    visualFlow: [
      "Leer error",
      "Relacionar causa",
      "Probar correccion",
      "Revalidar comando",
    ],
    commandExamples: [
      "docker diagnose list",
      "docker diagnose port-ocupado",
      "docker diagnose nombre-duplicado",
      "docker diagnose copy",
      "docker diagnose db-localhost",
    ],
    quiz: {
      question: "Que deberias hacer antes de borrar contenedores al fallar una app?",
      options: [
        "Ejecutar prune directamente",
        "Leer el error y revisar logs",
        "Reinstalar Docker",
      ],
      answerIndex: 1,
      successMessage: "Correcto: diagnosticar primero evita perder contexto.",
      failureMessage: "Pista: borrar sin analizar suele ocultar la causa.",
    },
    challenge: {
      objective:
        "Resuelve al menos 4 casos de diagnostico con el modo guiado.",
      hints: [
        "Empieza por `docker diagnose list`.",
        "Prueba: `port-ocupado`, `nombre-duplicado`, `copy` y `db-localhost`.",
      ],
      solution: [
        "docker diagnose list",
        "docker diagnose port-ocupado",
        "docker diagnose nombre-duplicado",
        "docker diagnose copy",
        "docker diagnose db-localhost",
      ],
      validate: ({ dockerState, progress }) => {
        const used = progress["module-18"]?.usedCommands || [];
        const solved =
          dockerState.diagnosticsSolved instanceof Set
            ? dockerState.diagnosticsSolved
            : new Set(dockerState.diagnosticsSolved || []);
        return (
          solved.has("port-ocupado") &&
          solved.has("nombre-duplicado") &&
          solved.has("copy") &&
          solved.has("db-localhost") &&
          used.includes("docker diagnose list")
        );
      },
    },
  },
  {
    id: "module-19",
    title: "Modulo 19 - Proyecto guiado 1: web estatica con Nginx",
    summary:
      "Proyecto completo: crea contenido HTML, montalo con bind mount y sirvelo con Nginx en localhost.",
    difficulty: "Proyecto",
    theory: {
      sections: [
        {
          title: "Objetivo del proyecto",
          text:
            "Aplicar en un flujo realista lo visto en puertos, bind mounts y terminal interna del contenedor.",
        },
        {
          title: "Criterio de exito",
          text:
            "Debes tener un contenedor Nginx funcionando con `./html` montado y contenido verificable desde dentro.",
        },
      ],
      checklist: [
        "He editado y guardado `./html/index.html`.",
        "He levantado Nginx con `-p 8080:80` y bind mount.",
        "He validado el archivo con `docker exec` + `cat`.",
      ],
      pitfalls: [
        "Olvidar guardar el archivo antes de levantar el contenedor.",
        "Montar una ruta distinta a `./html:/usr/share/nginx/html`.",
      ],
    },
    conceptCards: [
      {
        title: "Proyecto guiado",
        text: "Secuencia completa de pasos con verificacion final.",
      },
      {
        title: "Bind mount",
        text: "Conecta tu carpeta local con el docroot de Nginx.",
      },
      {
        title: "Validacion interna",
        text: "Confirma dentro del contenedor que el archivo esperado existe.",
      },
    ],
    visualFlow: [
      "Editar ./html/index.html",
      "docker run --name web-proyecto -p 8080:80 -v ./html:/usr/share/nginx/html nginx",
      "docker exec -it web-proyecto sh",
      "cat /usr/share/nginx/html/index.html",
      "exit",
    ],
    commandExamples: [
      "docker run --name web-proyecto -p 8080:80 -v ./html:/usr/share/nginx/html nginx",
      "docker ps",
      "docker exec -it web-proyecto sh",
      "cat /usr/share/nginx/html/index.html",
      "exit",
    ],
    quiz: null,
    challenge: {
      objective:
        "Completa el proyecto Nginx: contenido local, contenedor web-proyecto y validacion interna del index.",
      hints: [
        "Edita y guarda `index.html` en el laboratorio.",
        "Levanta `web-proyecto` con bind mount y puerto 8080.",
        "Entra con `docker exec -it web-proyecto sh` y lee el archivo con `cat`.",
      ],
      solution: [
        "Guardar ./html/index.html",
        "docker run --name web-proyecto -p 8080:80 -v ./html:/usr/share/nginx/html nginx",
        "docker ps",
        "docker exec -it web-proyecto sh",
        "cat /usr/share/nginx/html/index.html",
        "exit",
      ],
      validate: ({ dockerState, progress }) => {
        const used = progress["module-19"]?.usedCommands || [];
        const htmlContent = dockerState.localFiles["./html/index.html"] || "";
        const projectContainer = dockerState.containers.find(
          (container) => container.name === "web-proyecto" && container.status === "running"
        );
        const hasBindMount = Boolean(
          projectContainer &&
            Array.isArray(projectContainer.volumeMounts) &&
            projectContainer.volumeMounts.some(
              (mount) =>
                mount.type === "bind" &&
                mount.source === "./html" &&
                mount.target === "/usr/share/nginx/html"
            )
        );
        return (
          htmlContent.trim().length > 0 &&
          hasBindMount &&
          used.includes(
            "docker run --name web-proyecto -p 8080:80 -v ./html:/usr/share/nginx/html nginx"
          ) &&
          used.includes("docker exec -it web-proyecto sh") &&
          (used.includes("cat /usr/share/nginx/html/index.html") || used.includes("cat index.html")) &&
          used.includes("exit")
        );
      },
    },
  },
];

function buildTheoryOnlyModule(rawEntry) {
  return {
    id: rawEntry.id,
    title: rawEntry.title,
    rawTheoryMarkdown: rawEntry.markdown,
    summary: "Teoria integrada literalmente desde los apuntes del curso.",
    difficulty: "Teoria",
    theory: {
      sections: [
        {
          title: "Contenido",
          text: "Usa el bloque \"Teoria completa (literal)\" para leer el tema completo.",
        },
      ],
      checklist: [
        "He leido la teoria completa del modulo.",
        "He identificado ideas clave del tema.",
      ],
      pitfalls: [
        "Pasar al siguiente modulo sin revisar ejemplos y comandos del tema.",
      ],
    },
    conceptCards: [
      {
        title: "Teoria literal",
        text: "Este modulo usa texto exacto de tus archivos markdown.",
      },
    ],
    visualFlow: [
      "Abrir teoria completa",
      "Revisar comandos del tema",
      "Consolidar idea clave",
    ],
    commandExamples: ["docker info"],
    quiz: null,
    challenge: {
      objective: "Lee la teoria y ejecuta `docker info` para marcar el modulo.",
      hints: [
        "Abre el bloque de teoria completa para revisar el contenido literal.",
        "Luego ejecuta `docker info` en la terminal simulada.",
      ],
      solution: ["docker info"],
      validate: ({ progress }) => {
        const used = progress[rawEntry.id]?.usedCommands || [];
        return used.includes("docker info");
      },
    },
  };
}

function hydrateModulesWithRawTheory() {
  const existingIds = new Set(modules.map((module) => module.id));

  modules.forEach((module) => {
    const raw = MODULE_THEORY_RAW[module.id];
    if (!raw) return;
    module.rawTheoryMarkdown = raw.markdown;
  });

  Object.values(MODULE_THEORY_RAW)
    .sort((a, b) => a.number - b.number)
    .forEach((rawEntry) => {
      if (existingIds.has(rawEntry.id)) return;
      modules.push(buildTheoryOnlyModule(rawEntry));
      existingIds.add(rawEntry.id);
    });
}

hydrateModulesWithRawTheory();

const moduleIndexById = Object.fromEntries(
  modules.map((module, index) => [module.id, index])
);

const appShellEl = document.querySelector(".app-shell");
const moduleListEl = document.getElementById("moduleList");
const overallProgressLabelEl = document.getElementById("overallProgressLabel");
const overallProgressFillEl = document.getElementById("overallProgressFill");
const resetProgressBtn = document.getElementById("resetProgressBtn");
const toggleSidebarBtn = document.getElementById("toggleSidebarBtn");

const moduleBadgeEl = document.getElementById("moduleBadge");
const lessonTitleEl = document.getElementById("lessonTitle");
const lessonSummaryEl = document.getElementById("lessonSummary");
const nextModuleBtn = document.getElementById("nextModuleBtn");

const theorySectionsEl = document.getElementById("theorySections");
const fullTheoryContainerEl = document.getElementById("fullTheoryContainer");
const fullTheoryRichEl = document.getElementById("fullTheoryRich");
const mentalChecklistEl = document.getElementById("mentalChecklist");
const commonMistakesEl = document.getElementById("commonMistakes");
const conceptCardsEl = document.getElementById("conceptCards");
const visualFlowEl = document.getElementById("visualFlow");
const commandExamplesEl = document.getElementById("commandExamples");

const quizPanelEl = document.getElementById("quizPanel");
const quizQuestionEl = document.getElementById("quizQuestion");
const quizOptionsEl = document.getElementById("quizOptions");
const quizFeedbackEl = document.getElementById("quizFeedback");

const challengeObjectiveEl = document.getElementById("challengeObjective");
const challengeHintsEl = document.getElementById("challengeHints");
const checkChallengeBtn = document.getElementById("checkChallengeBtn");
const showSolutionBtn = document.getElementById("showSolutionBtn");
const challengeSolutionEl = document.getElementById("challengeSolution");
const challengeFeedbackEl = document.getElementById("challengeFeedback");

const quickCommandsEl = document.getElementById("quickCommands");
const terminalOutputEl = document.getElementById("terminalOutput");
const terminalFormEl = document.getElementById("terminalForm");
const terminalInputEl = document.getElementById("terminalInput");
const terminalPromptEl = document.querySelector(".prompt");
const labPanelEl = document.getElementById("labPanel");
const labTitleEl = document.getElementById("labTitle");
const labSummaryEl = document.getElementById("labSummary");
const bindLabBlockEl = document.getElementById("bindLabBlock");
const bindHtmlEditorEl = document.getElementById("bindHtmlEditor");
const saveBindHtmlBtn = document.getElementById("saveBindHtmlBtn");
const bindLabStatusEl = document.getElementById("bindLabStatus");
const bindHtmlPreviewEl = document.getElementById("bindHtmlPreview");
const dockerfileLabBlockEl = document.getElementById("dockerfileLabBlock");
const dockerfileEditorEl = document.getElementById("dockerfileEditor");
const saveDockerfileBtn = document.getElementById("saveDockerfileBtn");
const dockerfileLabStatusEl = document.getElementById("dockerfileLabStatus");
const contextLabBlockEl = document.getElementById("contextLabBlock");
const contextDockerfileEditorEl = document.getElementById("contextDockerfileEditor");
const dockerignoreEditorEl = document.getElementById("dockerignoreEditor");
const saveContextLabBtn = document.getElementById("saveContextLabBtn");
const contextLabStatusEl = document.getElementById("contextLabStatus");
const contextFileTreeEl = document.getElementById("contextFileTree");
const pythonLabBlockEl = document.getElementById("pythonLabBlock");
const pythonAppEditorEl = document.getElementById("pythonAppEditor");
const pythonRequirementsEditorEl = document.getElementById("pythonRequirementsEditor");
const pythonDockerfileEditorEl = document.getElementById("pythonDockerfileEditor");
const usePythonTemplateBtn = document.getElementById("usePythonTemplateBtn");
const savePythonLabBtn = document.getElementById("savePythonLabBtn");
const pythonLabStatusEl = document.getElementById("pythonLabStatus");
const composeLabBlockEl = document.getElementById("composeLabBlock");
const composeEditorEl = document.getElementById("composeEditor");
const useComposeWebTemplateBtn = document.getElementById("useComposeWebTemplateBtn");
const saveComposeBtn = document.getElementById("saveComposeBtn");
const composeLabStatusEl = document.getElementById("composeLabStatus");
const composeDbLabBlockEl = document.getElementById("composeDbLabBlock");
const composeDbEditorEl = document.getElementById("composeDbEditor");
const composeEnvEditorEl = document.getElementById("composeEnvEditor");
const useComposeDbTemplateBtn = document.getElementById("useComposeDbTemplateBtn");
const saveComposeDbBtn = document.getElementById("saveComposeDbBtn");
const composeDbLabStatusEl = document.getElementById("composeDbLabStatus");

function createDefaultState() {
  const moduleProgress = {};
  modules.forEach((module) => {
    moduleProgress[module.id] = {
      usedCommands: [],
      challengeCompleted: false,
      quizPassed: false,
      completed: false,
    };
  });

  return {
    activeModuleId: modules[0].id,
    moduleProgress,
    terminalHistory: [],
    docker: {
      images: [],
      containers: [],
      volumes: [],
      networks: ["bridge"],
      localFiles: createDefaultLocalFiles(),
      builtImages: {},
      lastBuildMessage: "",
      buildCache: {
        pipLayerKeys: [],
      },
      compose: {
        active: false,
        projectName: "learning-lab",
        containers: [],
      },
      helloWorldRuns: 0,
      diagnosticsSolved: [],
      nextContainerId: 1,
      nextAutoName: 1,
      currentContext: "host",
      currentContainer: null,
      currentPath: "/",
    },
    ui: {
      sidebarCollapsed: false,
    },
  };
}

function loadState() {
  // Defensive load: if localStorage is missing fields or corrupted,
  // we keep the app usable with safe defaults.
  const fallback = createDefaultState();
  const raw =
    localStorage.getItem(STORAGE_KEY) ||
    LEGACY_STORAGE_KEYS.map((key) => localStorage.getItem(key)).find(Boolean) ||
    "";
  if (!raw) return fallback;

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return fallback;

    const merged = createDefaultState();

    if (moduleIndexById[parsed.activeModuleId] !== undefined) {
      merged.activeModuleId = parsed.activeModuleId;
    }

    if (parsed.moduleProgress && typeof parsed.moduleProgress === "object") {
      modules.forEach((module) => {
        const incoming = parsed.moduleProgress[module.id];
        if (!incoming || typeof incoming !== "object") return;

        merged.moduleProgress[module.id] = {
          usedCommands: Array.isArray(incoming.usedCommands)
            ? incoming.usedCommands.filter((item) => typeof item === "string")
            : [],
          challengeCompleted: Boolean(incoming.challengeCompleted),
          quizPassed: Boolean(incoming.quizPassed),
          completed: Boolean(incoming.completed),
        };
      });
    }

    if (parsed.terminalHistory && Array.isArray(parsed.terminalHistory)) {
      merged.terminalHistory = parsed.terminalHistory.filter(
        (entry) => typeof entry === "string"
      );
    }

    if (parsed.docker && typeof parsed.docker === "object") {
      merged.docker.images = Array.isArray(parsed.docker.images)
        ? parsed.docker.images.filter((item) => typeof item === "string")
        : [];

      merged.docker.volumes = Array.isArray(parsed.docker.volumes)
        ? parsed.docker.volumes.filter((item) => typeof item === "string")
        : [];

      merged.docker.networks = Array.isArray(parsed.docker.networks)
        ? parsed.docker.networks
            .filter((item) => typeof item === "string")
            .filter((name, index, list) => list.indexOf(name) === index)
        : ["bridge"];
      if (!merged.docker.networks.includes("bridge")) {
        merged.docker.networks.unshift("bridge");
      }

      if (parsed.docker.localFiles && typeof parsed.docker.localFiles === "object") {
        Object.entries(parsed.docker.localFiles).forEach(([path, content]) => {
          if (typeof path !== "string" || typeof content !== "string") return;
          merged.docker.localFiles[path] = content;
        });
      }

      if (parsed.docker.builtImages && typeof parsed.docker.builtImages === "object") {
        merged.docker.builtImages = Object.fromEntries(
          Object.entries(parsed.docker.builtImages)
            .filter(
              ([key, value]) =>
                typeof key === "string" &&
                value &&
                typeof value === "object" &&
                typeof value.mode === "string"
            )
            .map(([key, value]) => [
              key,
              {
                mode: value.mode,
                output: Array.isArray(value.output)
                  ? value.output.filter((line) => typeof line === "string")
                  : [],
              },
            ])
        );
      }

      if (typeof parsed.docker.lastBuildMessage === "string") {
        merged.docker.lastBuildMessage = parsed.docker.lastBuildMessage;
      }

      if (parsed.docker.buildCache && typeof parsed.docker.buildCache === "object") {
        merged.docker.buildCache = {
          pipLayerKeys: Array.isArray(parsed.docker.buildCache.pipLayerKeys)
            ? parsed.docker.buildCache.pipLayerKeys.filter((key) => typeof key === "string")
            : [],
        };
      }

      if (parsed.docker.compose && typeof parsed.docker.compose === "object") {
        merged.docker.compose = {
          active: Boolean(parsed.docker.compose.active),
          projectName:
            typeof parsed.docker.compose.projectName === "string"
              ? parsed.docker.compose.projectName
              : "learning-lab",
          containers: Array.isArray(parsed.docker.compose.containers)
            ? parsed.docker.compose.containers.filter((name) => typeof name === "string")
            : [],
        };
      }

      merged.docker.containers = Array.isArray(parsed.docker.containers)
        ? parsed.docker.containers
            .filter(
              (container) =>
                container &&
                typeof container === "object" &&
                typeof container.id === "string" &&
                typeof container.image === "string" &&
                typeof container.status === "string"
            )
            .map((container) => ({
              ...container,
              name:
                typeof container.name === "string" && container.name
                  ? container.name
                  : container.id,
              portMap:
                container.portMap &&
                typeof container.portMap === "object" &&
                typeof container.portMap.hostPort === "string" &&
                typeof container.portMap.containerPort === "string"
                  ? {
                      hostPort: container.portMap.hostPort,
                      containerPort: container.portMap.containerPort,
                    }
                  : null,
              volumeMounts: Array.isArray(container.volumeMounts)
                ? container.volumeMounts
                    .filter(
                      (mount) =>
                        mount &&
                        typeof mount === "object" &&
                        typeof mount.source === "string" &&
                        typeof mount.target === "string" &&
                        typeof mount.type === "string"
                    )
                    .map((mount) => ({
                      source: mount.source,
                      target: mount.target,
                      type: mount.type,
                    }))
                : [],
              logs: Array.isArray(container.logs)
                ? container.logs.filter((line) => typeof line === "string")
                : [],
              network:
                typeof container.network === "string" && container.network
                  ? container.network
                  : "bridge",
              composeService:
                typeof container.composeService === "string" ? container.composeService : undefined,
              composeProject:
                typeof container.composeProject === "string" ? container.composeProject : undefined,
            }))
        : [];

      if (typeof parsed.docker.helloWorldRuns === "number") {
        merged.docker.helloWorldRuns = Math.max(0, parsed.docker.helloWorldRuns);
      }

      merged.docker.diagnosticsSolved = Array.isArray(parsed.docker.diagnosticsSolved)
        ? parsed.docker.diagnosticsSolved.filter((item) => typeof item === "string")
        : [];

      if (typeof parsed.docker.nextContainerId === "number") {
        merged.docker.nextContainerId = Math.max(1, Math.floor(parsed.docker.nextContainerId));
      } else {
        merged.docker.nextContainerId = merged.docker.containers.length + 1;
      }

      if (typeof parsed.docker.nextAutoName === "number") {
        merged.docker.nextAutoName = Math.max(1, Math.floor(parsed.docker.nextAutoName));
      } else {
        merged.docker.nextAutoName = merged.docker.containers.length + 1;
      }

      if (parsed.docker.currentContext === "container" || parsed.docker.currentContext === "host") {
        merged.docker.currentContext = parsed.docker.currentContext;
      }

      if (typeof parsed.docker.currentContainer === "string" || parsed.docker.currentContainer === null) {
        merged.docker.currentContainer = parsed.docker.currentContainer;
      }

      if (typeof parsed.docker.currentPath === "string" && parsed.docker.currentPath.startsWith("/")) {
        merged.docker.currentPath = parsed.docker.currentPath;
      }
    }

    if (parsed.ui && typeof parsed.ui === "object") {
      merged.ui.sidebarCollapsed = Boolean(parsed.ui.sidebarCollapsed);
    }

    return merged;
  } catch {
    return fallback;
  }
}

let appState = loadState();
const runtime = {
  history: appState.terminalHistory.slice(),
  historyIndex: appState.terminalHistory.length,
  docker: {
    images: new Set(appState.docker.images),
    volumes: new Set(appState.docker.volumes),
    networks: new Set(
      Array.isArray(appState.docker.networks) && appState.docker.networks.length
        ? appState.docker.networks
        : ["bridge"]
    ),
    containers: appState.docker.containers.slice(),
    localFiles: { ...appState.docker.localFiles },
    builtImages: { ...appState.docker.builtImages },
    lastBuildMessage: appState.docker.lastBuildMessage,
    buildCache: {
      pipLayerKeys: Array.isArray(appState.docker.buildCache?.pipLayerKeys)
        ? appState.docker.buildCache.pipLayerKeys.slice()
        : [],
    },
    compose: {
      active: Boolean(appState.docker.compose?.active),
      projectName:
        typeof appState.docker.compose?.projectName === "string"
          ? appState.docker.compose.projectName
          : "learning-lab",
      containers: Array.isArray(appState.docker.compose?.containers)
        ? appState.docker.compose.containers.slice()
        : [],
    },
    helloWorldRuns: appState.docker.helloWorldRuns,
    diagnosticsSolved: new Set(
      Array.isArray(appState.docker.diagnosticsSolved)
        ? appState.docker.diagnosticsSolved
        : []
    ),
    nextContainerId: appState.docker.nextContainerId,
    nextAutoName: appState.docker.nextAutoName,
    currentContext: appState.docker.currentContext,
    currentContainer: appState.docker.currentContainer,
    currentPath: appState.docker.currentPath,
  },
};

function findContainerByName(name) {
  return runtime.docker.containers.find((container) => container.name === name);
}

function forceHostContext() {
  runtime.docker.currentContext = "host";
  runtime.docker.currentContainer = null;
  runtime.docker.currentPath = "/";
}

function syncShellContext() {
  if (runtime.docker.currentContext === "container") {
    const container = runtime.docker.currentContainer
      ? findContainerByName(runtime.docker.currentContainer)
      : null;
    if (!container || container.status !== "running") {
      forceHostContext();
    }
  }
}

function getPromptLabel() {
  if (runtime.docker.currentContext === "container" && runtime.docker.currentContainer) {
    return `${runtime.docker.currentContainer}:${runtime.docker.currentPath}#`;
  }
  return "$";
}

function refreshTerminalPrompt() {
  if (!terminalPromptEl) return;
  terminalPromptEl.textContent = getPromptLabel();
}

syncShellContext();

function saveState() {
  appState.terminalHistory = runtime.history.slice();
  appState.docker.images = [...runtime.docker.images];
  appState.docker.volumes = [...runtime.docker.volumes];
  appState.docker.networks = [...runtime.docker.networks];
  appState.docker.containers = runtime.docker.containers.slice();
  appState.docker.localFiles = { ...runtime.docker.localFiles };
  appState.docker.builtImages = { ...runtime.docker.builtImages };
  appState.docker.lastBuildMessage = runtime.docker.lastBuildMessage;
  appState.docker.buildCache = {
    pipLayerKeys: runtime.docker.buildCache.pipLayerKeys.slice(),
  };
  appState.docker.compose = {
    active: runtime.docker.compose.active,
    projectName: runtime.docker.compose.projectName,
    containers: runtime.docker.compose.containers.slice(),
  };
  appState.docker.helloWorldRuns = runtime.docker.helloWorldRuns;
  appState.docker.diagnosticsSolved = [...runtime.docker.diagnosticsSolved];
  appState.docker.nextContainerId = runtime.docker.nextContainerId;
  appState.docker.nextAutoName = runtime.docker.nextAutoName;
  appState.docker.currentContext = runtime.docker.currentContext;
  appState.docker.currentContainer = runtime.docker.currentContainer;
  appState.docker.currentPath = runtime.docker.currentPath;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
}

function getActiveModule() {
  return modules[moduleIndexById[appState.activeModuleId]];
}

function normalizeCommand(value) {
  return value.trim().replace(/\s+/g, " ");
}

function createTerminalLine(text, className = "") {
  const line = document.createElement("p");
  line.className = `term-line ${className}`.trim();
  line.textContent = text;
  terminalOutputEl.appendChild(line);
  terminalOutputEl.scrollTop = terminalOutputEl.scrollHeight;
}

function clearTerminal() {
  terminalOutputEl.innerHTML = "";
}

function seedTerminal() {
  if (terminalOutputEl.childElementCount > 0) return;
  createTerminalLine("Bienvenido a Docker Learning Lab v0.8.");
  createTerminalLine(
    "Comandos clave: docker run/ps/logs/inspect, docker exec -it, docker volume/network/prune, docker build/context, docker compose, docker diagnose, clear",
    "term-hint"
  );
  refreshTerminalPrompt();
}

function trackCommandInActiveModule(command) {
  const progress = appState.moduleProgress[appState.activeModuleId];
  if (!progress.usedCommands.includes(command)) {
    progress.usedCommands.push(command);
  }
}

function evaluateModule(moduleId, announceInTerminal = false) {
  const module = modules[moduleIndexById[moduleId]];
  const progress = appState.moduleProgress[moduleId];
  const wasCompleted = progress.completed;
  const wasChallenge = progress.challengeCompleted;

  const challengeComplete = module.challenge.validate({
    progress: appState.moduleProgress,
    dockerState: runtime.docker,
  });

  progress.challengeCompleted = progress.challengeCompleted || Boolean(challengeComplete);
  const quizReady = module.quiz ? progress.quizPassed : true;
  progress.completed = progress.challengeCompleted && quizReady;

  if (announceInTerminal && !wasChallenge && progress.challengeCompleted) {
    createTerminalLine(`Reto completado: ${module.title}`, "term-hint");
  }

  if (announceInTerminal && !wasCompleted && progress.completed) {
    createTerminalLine(`Modulo completado: ${module.title}`, "term-hint");
  }
}

function evaluateAllModules(announceInTerminal = false) {
  modules.forEach((module) => evaluateModule(module.id, announceInTerminal));
}

function updateOverallProgress() {
  const completed = modules.filter(
    (module) => appState.moduleProgress[module.id].completed
  ).length;
  const percent = Math.round((completed / modules.length) * 100);
  overallProgressLabelEl.textContent = `Progreso ${percent}%`;
  overallProgressFillEl.style.width = `${percent}%`;
}

function renderModuleList() {
  moduleListEl.innerHTML = "";
  modules.forEach((module) => {
    const progress = appState.moduleProgress[module.id];
    const li = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "module-item";

    if (module.id === appState.activeModuleId) {
      button.classList.add("active");
    }
    if (progress.completed) {
      button.classList.add("completed");
    }

    const status = progress.completed
      ? "Completado"
      : module.id === appState.activeModuleId
      ? "En curso"
      : "Pendiente";

    button.innerHTML = `<h3>${module.title}</h3><p>${status}</p>`;
    button.addEventListener("click", () => setActiveModule(module.id));
    li.appendChild(button);
    moduleListEl.appendChild(li);
  });
}

function renderTheoryList(targetEl, items) {
  targetEl.innerHTML = "";
  items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    targetEl.appendChild(li);
  });
}

function appendInlineMarkdown(targetEl, text) {
  const parts = String(text).split(/`([^`]+)`/g);
  parts.forEach((part, index) => {
    if (!part) return;
    if (index % 2 === 1) {
      const code = document.createElement("code");
      code.textContent = part;
      targetEl.appendChild(code);
      return;
    }
    targetEl.appendChild(document.createTextNode(part));
  });
}

function isMarkdownBoundary(line) {
  const trimmed = line.trim();
  if (!trimmed) return true;
  if (/^#{1,3}\s+/.test(trimmed)) return true;
  if (/^```/.test(trimmed)) return true;
  if (/^-\s+/.test(trimmed)) return true;
  if (/^\d+\.\s+/.test(trimmed)) return true;
  if (/^---+$/.test(trimmed)) return true;
  return false;
}

function renderRawTheoryMarkdown(markdown) {
  const fragment = document.createDocumentFragment();
  if (!markdown) return fragment;

  const lines = String(markdown).replace(/\r\n/g, "\n").split("\n");
  let i = 0;
  let skippedMainTitle = false;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      i += 1;
      continue;
    }

    if (/^```/.test(trimmed)) {
      i += 1;
      const codeLines = [];
      while (i < lines.length && !/^```/.test(lines[i].trim())) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      const pre = document.createElement("pre");
      const code = document.createElement("code");
      code.textContent = codeLines.join("\n").trimEnd();
      pre.appendChild(code);
      fragment.appendChild(pre);
      continue;
    }

    const h1Match = trimmed.match(/^#\s+(.+)$/);
    if (h1Match) {
      // We already show the module title in the page header.
      if (!skippedMainTitle) {
        skippedMainTitle = true;
      } else {
        const h3 = document.createElement("h3");
        appendInlineMarkdown(h3, h1Match[1]);
        fragment.appendChild(h3);
      }
      i += 1;
      continue;
    }

    const h2Match = trimmed.match(/^##\s+(.+)$/);
    if (h2Match) {
      const h4 = document.createElement("h4");
      appendInlineMarkdown(h4, h2Match[1]);
      fragment.appendChild(h4);
      i += 1;
      continue;
    }

    const h3Match = trimmed.match(/^###\s+(.+)$/);
    if (h3Match) {
      const h5 = document.createElement("h5");
      appendInlineMarkdown(h5, h3Match[1]);
      fragment.appendChild(h5);
      i += 1;
      continue;
    }

    if (/^-\s+/.test(trimmed)) {
      const ul = document.createElement("ul");
      while (i < lines.length) {
        const row = lines[i].trim();
        const listMatch = row.match(/^-\s+(.+)$/);
        if (!listMatch) break;
        const li = document.createElement("li");
        appendInlineMarkdown(li, listMatch[1]);
        ul.appendChild(li);
        i += 1;
      }
      fragment.appendChild(ul);
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const ol = document.createElement("ol");
      while (i < lines.length) {
        const row = lines[i].trim();
        const listMatch = row.match(/^\d+\.\s+(.+)$/);
        if (!listMatch) break;
        const li = document.createElement("li");
        appendInlineMarkdown(li, listMatch[1]);
        ol.appendChild(li);
        i += 1;
      }
      fragment.appendChild(ol);
      continue;
    }

    const paragraphLines = [];
    while (i < lines.length && !isMarkdownBoundary(lines[i])) {
      paragraphLines.push(lines[i].trim());
      i += 1;
    }
    if (paragraphLines.length) {
      const p = document.createElement("p");
      appendInlineMarkdown(p, paragraphLines.join(" "));
      fragment.appendChild(p);
      continue;
    }

    i += 1;
  }

  return fragment;
}

function renderTheory(module) {
  if (fullTheoryContainerEl && fullTheoryRichEl) {
    if (module.rawTheoryMarkdown) {
      fullTheoryContainerEl.hidden = false;
      fullTheoryRichEl.innerHTML = "";
      fullTheoryRichEl.appendChild(renderRawTheoryMarkdown(module.rawTheoryMarkdown));
    } else {
      fullTheoryContainerEl.hidden = true;
      fullTheoryRichEl.innerHTML = "";
    }
  }

  theorySectionsEl.innerHTML = "";
  module.theory.sections.forEach((section) => {
    const article = document.createElement("article");
    article.className = "theory-card";
    article.innerHTML = `<h4>${section.title}</h4><p>${section.text}</p>`;
    theorySectionsEl.appendChild(article);
  });

  renderTheoryList(mentalChecklistEl, module.theory.checklist);
  renderTheoryList(commonMistakesEl, module.theory.pitfalls);
}

function renderConceptCards(module) {
  conceptCardsEl.innerHTML = "";
  module.conceptCards.forEach((card) => {
    const article = document.createElement("article");
    article.className = "concept-card";
    article.innerHTML = `<h4>${card.title}</h4><p>${card.text}</p>`;
    conceptCardsEl.appendChild(article);
  });
}

function renderFlow(module) {
  visualFlowEl.innerHTML = "";
  module.visualFlow.forEach((step) => {
    const span = document.createElement("span");
    span.className = "flow-step";
    span.textContent = step;
    visualFlowEl.appendChild(span);
  });
}

function renderCommandExamples(module) {
  commandExamplesEl.innerHTML = "";
  module.commandExamples.forEach((command) => {
    const code = document.createElement("code");
    code.className = "command-example";
    code.textContent = command;
    commandExamplesEl.appendChild(code);
  });
}

function renderQuickCommands(module) {
  quickCommandsEl.innerHTML = "";
  const quick = [
    ...new Set([
      ...module.commandExamples,
      "docker --version",
      "docker info",
      "docker images",
      "docker ps",
      "docker ps -a",
      "clear",
    ]),
  ];
  quick.forEach((command) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chip";
    button.textContent = command;
    button.addEventListener("click", () => {
      terminalInputEl.value = command;
      terminalInputEl.focus();
    });
    quickCommandsEl.appendChild(button);
  });
}

function renderQuiz(module) {
  quizFeedbackEl.textContent = "";

  if (!module.quiz) {
    quizPanelEl.hidden = true;
    quizQuestionEl.textContent = "";
    quizOptionsEl.innerHTML = "";
    return;
  }

  quizPanelEl.hidden = false;
  quizQuestionEl.textContent = module.quiz.question;
  quizOptionsEl.innerHTML = "";

  module.quiz.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "quiz-option";
    button.textContent = option;
    button.addEventListener("click", () => {
      const progress = appState.moduleProgress[module.id];
      if (index === module.quiz.answerIndex) {
        progress.quizPassed = true;
        quizFeedbackEl.textContent = module.quiz.successMessage;
        evaluateAllModules(true);
        updateOverallProgress();
        renderModuleList();
        renderChallengeStatus();
        saveState();
        return;
      }

      quizFeedbackEl.textContent = module.quiz.failureMessage;
    });
    quizOptionsEl.appendChild(button);
  });
}

function renderChallengeStatus() {
  const module = getActiveModule();
  const progress = appState.moduleProgress[module.id];
  const needsQuiz = Boolean(module.quiz);

  if (progress.completed) {
    challengeFeedbackEl.textContent = "Modulo completado.";
    return;
  }

  if (progress.challengeCompleted && needsQuiz && !progress.quizPassed) {
    challengeFeedbackEl.textContent = "Reto completado. Falta aprobar el quiz.";
    return;
  }

  challengeFeedbackEl.textContent = "Reto pendiente.";
}

function renderChallenge(module) {
  challengeObjectiveEl.textContent = module.challenge.objective;
  challengeHintsEl.innerHTML = "";
  module.challenge.hints.forEach((hint) => {
    const li = document.createElement("li");
    li.textContent = hint;
    challengeHintsEl.appendChild(li);
  });

  challengeSolutionEl.hidden = true;
  showSolutionBtn.textContent = "Mostrar solución";
  challengeSolutionEl.textContent = module.challenge.solution.join("\n");
  renderChallengeStatus();
}

function refreshBindPreview() {
  if (!bindHtmlPreviewEl) return;
  bindHtmlPreviewEl.srcdoc = runtime.docker.localFiles["./html/index.html"] || "";
}

function normalizeContextPath(path) {
  if (!path) return "";
  return path.replace(/^\.\/+/, "").replace(/^\/+/, "");
}

function parseDockerignorePatterns(content) {
  return (content || "")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));
}

function matchesDockerignore(path, pattern) {
  const normalizedPath = normalizeContextPath(path);
  const normalizedPattern = pattern.replace(/^\.\/+/, "");

  if (normalizedPattern.endsWith("/")) {
    const prefix = normalizedPattern.slice(0, -1);
    return normalizedPath === prefix || normalizedPath.startsWith(`${prefix}/`);
  }

  if (normalizedPattern.startsWith("*.")) {
    const suffix = normalizedPattern.slice(1);
    return normalizedPath.endsWith(suffix);
  }

  if (normalizedPattern.includes("*")) {
    const escaped = normalizedPattern
      .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
      .replace(/\*/g, ".*");
    const regex = new RegExp(`^${escaped}$`);
    return regex.test(normalizedPath);
  }

  return normalizedPath === normalizedPattern || normalizedPath.startsWith(`${normalizedPattern}/`);
}

function getBuildContextSnapshot() {
  const files = Object.entries(runtime.docker.localFiles).map(([path, content]) => ({
    path: normalizeContextPath(path),
    content: String(content),
  }));
  const patterns = parseDockerignorePatterns(runtime.docker.localFiles[".dockerignore"] || "");

  const includedFiles = [];
  const ignoredFiles = [];
  files.forEach((file) => {
    const ignored = patterns.some((pattern) => matchesDockerignore(file.path, pattern));
    if (ignored) {
      ignoredFiles.push(file.path);
    } else {
      includedFiles.push(file);
    }
  });

  includedFiles.sort((a, b) => a.path.localeCompare(b.path));
  ignoredFiles.sort((a, b) => a.localeCompare(b));

  return {
    includedFiles,
    ignoredFiles,
    patterns,
  };
}

function renderContextTree() {
  if (!contextFileTreeEl) return;
  const snapshot = getBuildContextSnapshot();
  const lines = ["Incluidos:"];
  if (snapshot.includedFiles.length === 0) {
    lines.push("- (vacio)");
  } else {
    snapshot.includedFiles.forEach((file) => lines.push(`- ${file.path}`));
  }
  lines.push("");
  lines.push("Ignorados por .dockerignore:");
  if (snapshot.ignoredFiles.length === 0) {
    lines.push("- (ninguno)");
  } else {
    snapshot.ignoredFiles.forEach((path) => lines.push(`- ${path}`));
  }
  contextFileTreeEl.textContent = lines.join("\n");
}

function stripWrappingQuotes(value) {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseEnvFile(content) {
  const env = {};
  (content || "").split("\n").forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) return;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim();
    if (!key) return;
    env[key] = stripWrappingQuotes(value);
  });
  return env;
}

function interpolateComposeValue(value, env) {
  return value.replace(/\$\{([A-Z0-9_]+)\}/gi, (_, key) =>
    Object.prototype.hasOwnProperty.call(env, key) ? env[key] : ""
  );
}

function analyzeComposeEnvUsage(composeContent, envContent) {
  const env = parseEnvFile(envContent || "");
  const warnings = [];
  const compose = composeContent || "";
  const placeholders = [...compose.matchAll(/\$\{([A-Z0-9_]+)\}/gi)].map((match) => match[1]);
  const uniquePlaceholders = [...new Set(placeholders)];

  uniquePlaceholders.forEach((key) => {
    if (Object.prototype.hasOwnProperty.call(env, key) && String(env[key]).trim() !== "") return;
    warnings.push(`Falta valor para \${${key}} en .env.`);
  });

  const hardcodedSecretLines = compose
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /password|secret|token/i.test(line))
    .filter((line) => !/\$\{[A-Z0-9_]+\}/i.test(line))
    .filter((line) => line.includes(":"));
  if (hardcodedSecretLines.length) {
    warnings.push("Hay posibles secretos hardcodeados en docker-compose.yml.");
  }

  if (/DATABASE_HOST\s*=\s*localhost\s*$/im.test(envContent || "")) {
    warnings.push("DATABASE_HOST=localhost puede romper la conexion app->db en Compose.");
  }

  return warnings;
}

function parseMountSpec(rawMount) {
  const clean = stripWrappingQuotes(rawMount);
  const parts = clean.split(":");
  if (parts.length < 2) return null;
  const source = parts[0].trim();
  const target = `/${parts.slice(1).join(":").trim().replace(/^\/+/, "")}`;
  if (!source || !target || target === "/") return null;
  const type = source.startsWith("./") ? "bind" : "volume";
  return { source, target, type };
}

function parsePortSpec(rawPort) {
  const clean = stripWrappingQuotes(rawPort);
  const parts = clean.split(":");
  if (parts.length !== 2) return null;
  const host = parts[0].trim();
  const container = parts[1].trim();
  if (!/^\d+$/.test(host) || !/^\d+$/.test(container)) return null;
  return { hostPort: host, containerPort: container };
}

function parseComposeServices(composeContent, envContent) {
  const env = parseEnvFile(envContent || "");
  const lines = (composeContent || "").replace(/\t/g, "  ").split("\n");
  const services = {};
  const topVolumes = [];
  const errors = [];

  let inServices = false;
  let inVolumes = false;

  for (let i = 0; i < lines.length; ) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      i += 1;
      continue;
    }

    if (/^services:\s*$/i.test(trimmed)) {
      inServices = true;
      inVolumes = false;
      i += 1;
      continue;
    }

    if (/^volumes:\s*$/i.test(trimmed)) {
      inVolumes = true;
      inServices = false;
      i += 1;
      continue;
    }

    if (inVolumes) {
      const volumeMatch = line.match(/^\s{2}([a-zA-Z0-9._-]+)\s*:/);
      if (volumeMatch) {
        topVolumes.push(volumeMatch[1]);
      }
      i += 1;
      continue;
    }

    if (!inServices) {
      i += 1;
      continue;
    }

    const serviceMatch = line.match(/^\s{2}([a-zA-Z0-9._-]+):\s*$/);
    if (!serviceMatch) {
      i += 1;
      continue;
    }

    const serviceName = serviceMatch[1];
    const service = {
      name: serviceName,
      image: "",
      build: "",
      ports: [],
      environment: {},
      dependsOn: [],
      volumeMounts: [],
    };

    i += 1;
    while (i < lines.length) {
      const inner = lines[i];
      const innerTrimmed = inner.trim();
      if (!innerTrimmed || innerTrimmed.startsWith("#")) {
        i += 1;
        continue;
      }
      if (/^\s{2}[a-zA-Z0-9._-]+:\s*$/.test(inner) || /^volumes:\s*$/i.test(innerTrimmed)) {
        break;
      }

      const imageMatch = inner.match(/^\s{4}image:\s*(.+)\s*$/i);
      if (imageMatch) {
        service.image = interpolateComposeValue(stripWrappingQuotes(imageMatch[1]), env);
        i += 1;
        continue;
      }

      const buildMatch = inner.match(/^\s{4}build:\s*(.+)\s*$/i);
      if (buildMatch) {
        service.build = interpolateComposeValue(stripWrappingQuotes(buildMatch[1]), env);
        i += 1;
        continue;
      }

      if (/^\s{4}ports:\s*$/i.test(inner)) {
        i += 1;
        while (i < lines.length) {
          const listLine = lines[i];
          const listMatch = listLine.match(/^\s{6}-\s*(.+)\s*$/);
          if (!listMatch) break;
          service.ports.push(interpolateComposeValue(stripWrappingQuotes(listMatch[1]), env));
          i += 1;
        }
        continue;
      }

      if (/^\s{4}depends_on:\s*$/i.test(inner)) {
        i += 1;
        while (i < lines.length) {
          const depLine = lines[i];
          const depMatch = depLine.match(/^\s{6}-\s*([a-zA-Z0-9._-]+)\s*$/);
          if (!depMatch) break;
          service.dependsOn.push(depMatch[1]);
          i += 1;
        }
        continue;
      }

      if (/^\s{4}environment:\s*$/i.test(inner)) {
        i += 1;
        while (i < lines.length) {
          const envLine = lines[i];
          const kvMatch = envLine.match(/^\s{6}([A-Za-z0-9_]+):\s*(.+)\s*$/);
          const listMatch = envLine.match(/^\s{6}-\s*([A-Za-z0-9_]+)=(.*)\s*$/);
          if (!kvMatch && !listMatch) break;
          if (kvMatch) {
            service.environment[kvMatch[1]] = interpolateComposeValue(
              stripWrappingQuotes(kvMatch[2]),
              env
            );
          } else if (listMatch) {
            service.environment[listMatch[1]] = interpolateComposeValue(
              stripWrappingQuotes(listMatch[2]),
              env
            );
          }
          i += 1;
        }
        continue;
      }

      if (/^\s{4}volumes:\s*$/i.test(inner)) {
        i += 1;
        while (i < lines.length) {
          const volLine = lines[i];
          const volMatch = volLine.match(/^\s{6}-\s*(.+)\s*$/);
          if (!volMatch) break;
          const mount = parseMountSpec(interpolateComposeValue(volMatch[1], env));
          if (mount) service.volumeMounts.push(mount);
          i += 1;
        }
        continue;
      }

      i += 1;
    }

    if (!service.image && !service.build) {
      errors.push(`Servicio ${service.name}: falta image o build.`);
    }
    service.ports.forEach((port) => {
      if (!parsePortSpec(port)) {
        errors.push(`Servicio ${service.name}: puerto invalido '${port}'.`);
      }
    });
    services[serviceName] = service;
  }

  const serviceNames = Object.keys(services);
  if (!serviceNames.length) {
    errors.push("No se detectaron servicios en docker-compose.yml.");
  }

  serviceNames.forEach((name) => {
    services[name].dependsOn.forEach((dependency) => {
      if (!services[dependency]) {
        errors.push(`Servicio ${name}: depends_on referencia '${dependency}' inexistente.`);
      }
    });
  });

  return {
    services,
    serviceNames,
    volumes: topVolumes,
    env,
    errors,
  };
}

function removeActiveComposeContainers() {
  const composeNames = new Set(runtime.docker.compose.containers);
  if (!composeNames.size) return;
  runtime.docker.containers = runtime.docker.containers.filter(
    (container) => !composeNames.has(container.name)
  );
}

function syncComposeStateAfterContainerChanges() {
  if (!runtime.docker.compose.containers.length) {
    runtime.docker.compose.active = false;
    return;
  }

  const existingNames = new Set(runtime.docker.containers.map((container) => container.name));
  runtime.docker.compose.containers = runtime.docker.compose.containers.filter((name) =>
    existingNames.has(name)
  );
  if (!runtime.docker.compose.containers.length) {
    runtime.docker.compose.active = false;
  }
}

function getUsedImageRefs() {
  return new Set(runtime.docker.containers.map((container) => container.image));
}

function getUsedVolumeNames() {
  const used = new Set();
  runtime.docker.containers.forEach((container) => {
    (container.volumeMounts || []).forEach((mount) => {
      if (mount.type === "volume") {
        used.add(mount.source);
      }
    });
  });
  return used;
}

function getUsedNetworkNames() {
  const used = new Set(["bridge"]);
  runtime.docker.containers.forEach((container) => {
    used.add(container.network || "bridge");
  });
  return used;
}

function pruneExitedContainers() {
  const removable = runtime.docker.containers.filter((container) => container.status !== "running");
  if (!removable.length) return [];

  const removableNames = new Set(removable.map((container) => container.name));
  runtime.docker.containers = runtime.docker.containers.filter(
    (container) => !removableNames.has(container.name)
  );

  if (
    runtime.docker.currentContainer &&
    removableNames.has(runtime.docker.currentContainer)
  ) {
    forceHostContext();
    refreshTerminalPrompt();
  }
  syncComposeStateAfterContainerChanges();
  return removable.map((container) => container.name);
}

function pruneUnusedImages() {
  const used = getUsedImageRefs();
  const removed = [];
  [...runtime.docker.images].forEach((imageRef) => {
    if (used.has(imageRef)) return;
    runtime.docker.images.delete(imageRef);
    delete runtime.docker.builtImages[imageRef];
    removed.push(imageRef);
  });
  return removed;
}

function pruneUnusedVolumes() {
  const used = getUsedVolumeNames();
  const removed = [];
  [...runtime.docker.volumes].forEach((volume) => {
    if (used.has(volume)) return;
    runtime.docker.volumes.delete(volume);
    removed.push(volume);
  });
  return removed;
}

function pruneUnusedNetworks() {
  const used = getUsedNetworkNames();
  const removed = [];
  [...runtime.docker.networks].forEach((networkName) => {
    if (networkName === "bridge" || used.has(networkName)) return;
    runtime.docker.networks.delete(networkName);
    removed.push(networkName);
  });
  return removed;
}

function orderedComposeServiceNames(serviceNames) {
  return [...serviceNames].sort((a, b) => {
    if (a === "db" && b !== "db") return -1;
    if (b === "db" && a !== "db") return 1;
    return a.localeCompare(b);
  });
}

function createComposeServiceLogs(service, allServices) {
  const logs = [];
  logs.push(`[${service.name}] Service booting via Docker Compose`);
  if (service.name === "app") {
    const host = service.environment.DATABASE_HOST || "";
    if (!host) {
      logs.push("[app] ERROR: DATABASE_HOST no definido");
    } else if (host === "localhost" || host === "127.0.0.1") {
      logs.push(
        "[app] ERROR: DATABASE_HOST=localhost no conecta a db dentro de Compose. Usa DATABASE_HOST=db"
      );
    } else if (!allServices.includes(host)) {
      logs.push(`[app] ERROR: servicio de base de datos '${host}' no existe en Compose`);
    } else {
      logs.push(`[app] Connected to database service '${host}'`);
      logs.push("[app] API started");
    }
    return logs;
  }

  if (service.name === "db" || (service.image || "").startsWith("postgres")) {
    logs.push("[db] PostgreSQL starting...");
    logs.push("[db] database system is ready to accept connections");
    return logs;
  }

  logs.push(`[${service.name}] Service started`);
  return logs;
}

function renderLabPanel(module) {
  if (!labPanelEl) return;

  const isBindModule = module.id === "module-9" || module.id === "module-19";
  const isDockerfileModule = module.id === "module-10";
  const isContextModule = module.id === "module-11";
  const isPythonModule = module.id === "module-12";
  const isComposeModule = module.id === "module-13";
  const isComposeDbModule = module.id === "module-14" || module.id === "module-16";

  if (
    !isBindModule &&
    !isDockerfileModule &&
    !isContextModule &&
    !isPythonModule &&
    !isComposeModule &&
    !isComposeDbModule
  ) {
    labPanelEl.hidden = true;
    return;
  }

  labPanelEl.hidden = false;
  bindLabBlockEl.hidden = !isBindModule;
  dockerfileLabBlockEl.hidden = !isDockerfileModule;
  contextLabBlockEl.hidden = !isContextModule;
  pythonLabBlockEl.hidden = !isPythonModule;
  composeLabBlockEl.hidden = !isComposeModule;
  composeDbLabBlockEl.hidden = !isComposeDbModule;

  if (isBindModule) {
    if (module.id === "module-19") {
      labTitleEl.textContent = "Proyecto guiado: web estatica con Nginx";
      labSummaryEl.textContent =
        "Edita index.html, montalo con bind mount y valida la entrega como flujo completo de proyecto.";
    } else {
      labTitleEl.textContent = "Laboratorio de Bind Mount";
      labSummaryEl.textContent =
        "Edita el archivo local y comprueba como viaja al contenedor mediante un bind mount.";
    }
    bindHtmlEditorEl.value = runtime.docker.localFiles["./html/index.html"] || "";
    bindLabStatusEl.textContent = "";
    refreshBindPreview();
  }

  if (isDockerfileModule) {
    labTitleEl.textContent = "Laboratorio de Dockerfile";
    labSummaryEl.textContent =
      "Ajusta el Dockerfile y luego ejecuta `docker build -t <nombre> .` en la terminal simulada.";
    dockerfileEditorEl.value = runtime.docker.localFiles.Dockerfile || "";
    dockerfileLabStatusEl.textContent = runtime.docker.lastBuildMessage || "";
  }

  if (isContextModule) {
    labTitleEl.textContent = "Laboratorio de Build Context";
    labSummaryEl.textContent =
      "Edita Dockerfile y .dockerignore para controlar que archivos entran en el build.";
    contextDockerfileEditorEl.value = runtime.docker.localFiles.Dockerfile || "";
    dockerignoreEditorEl.value = runtime.docker.localFiles[".dockerignore"] || "";
    contextLabStatusEl.textContent = runtime.docker.lastBuildMessage || "";
    renderContextTree();
  }

  if (isPythonModule) {
    labTitleEl.textContent = "Laboratorio de App Python";
    labSummaryEl.textContent =
      "Edita app.py, requirements.txt y Dockerfile; luego construye y ejecuta `app-python`.";
    pythonAppEditorEl.value = runtime.docker.localFiles["app.py"] || "";
    pythonRequirementsEditorEl.value = runtime.docker.localFiles["requirements.txt"] || "";
    pythonDockerfileEditorEl.value = runtime.docker.localFiles.Dockerfile || "";
    pythonLabStatusEl.textContent = runtime.docker.lastBuildMessage || "";
  }

  if (isComposeModule) {
    labTitleEl.textContent = "Laboratorio de Docker Compose";
    labSummaryEl.textContent =
      "Edita `docker-compose.yml` para un servicio web y practica el ciclo up/ps/down.";
    composeEditorEl.value = runtime.docker.localFiles["docker-compose.yml"] || "";
    composeLabStatusEl.textContent = runtime.docker.lastBuildMessage || "";
  }

  if (isComposeDbModule) {
    if (module.id === "module-16") {
      labTitleEl.textContent = "Laboratorio de variables y .env";
      labSummaryEl.textContent =
        "Practica interpolacion de variables, evita secretos hardcodeados y valida valores resueltos.";
    } else {
      labTitleEl.textContent = "Laboratorio Compose app + db";
      labSummaryEl.textContent =
        "Configura `docker-compose.yml` y `.env` para conectar app con db por nombre de servicio.";
    }
    composeDbEditorEl.value = runtime.docker.localFiles["docker-compose.yml"] || "";
    composeEnvEditorEl.value = runtime.docker.localFiles[".env"] || "";
    composeDbLabStatusEl.textContent = runtime.docker.lastBuildMessage || "";
  }
}

function renderHeader(module) {
  const index = moduleIndexById[module.id] + 1;
  moduleBadgeEl.textContent = `Modulo ${index} de ${modules.length} · ${module.difficulty}`;
  lessonTitleEl.textContent = module.title;
  lessonSummaryEl.textContent = module.summary;

  if (index >= modules.length) {
    nextModuleBtn.disabled = true;
    nextModuleBtn.textContent = "Ultimo modulo";
  } else {
    nextModuleBtn.disabled = false;
    nextModuleBtn.textContent = "Siguiente modulo";
  }
}

function renderActiveModule() {
  const module = getActiveModule();
  renderHeader(module);
  renderTheory(module);
  renderConceptCards(module);
  renderFlow(module);
  renderCommandExamples(module);
  renderQuickCommands(module);
  renderQuiz(module);
  renderChallenge(module);
  renderLabPanel(module);
}

function applySidebarState() {
  const collapsed = Boolean(appState.ui.sidebarCollapsed);
  appShellEl.classList.toggle("sidebar-collapsed", collapsed);
  toggleSidebarBtn.textContent = collapsed ? "Mostrar modulos" : "Ocultar modulos";
}

function handleResponsiveSidebar() {
  // On narrow layouts we keep the sidebar visible to avoid hidden navigation.
  const isMobileLayout = window.matchMedia("(max-width: 1080px)").matches;
  if (isMobileLayout) {
    toggleSidebarBtn.disabled = true;
    toggleSidebarBtn.textContent = "Panel fijo en movil";
    appShellEl.classList.remove("sidebar-collapsed");
    return;
  }

  toggleSidebarBtn.disabled = false;
  applySidebarState();
}

function renderAll() {
  evaluateAllModules(false);
  updateOverallProgress();
  renderModuleList();
  renderActiveModule();
  handleResponsiveSidebar();
  saveState();
}

function setActiveModule(moduleId) {
  if (moduleId === appState.activeModuleId) return;
  appState.activeModuleId = moduleId;
  renderAll();
  createTerminalLine(`Modulo activo: ${getActiveModule().title}`, "term-hint");
}

function goToNextModule() {
  const currentIndex = moduleIndexById[appState.activeModuleId];
  if (currentIndex >= modules.length - 1) return;
  setActiveModule(modules[currentIndex + 1].id);
}

function buildDockerInfoLines() {
  const runningCount = runtime.docker.containers.filter(
    (container) => container.status === "running"
  ).length;

  return [
    "Client:",
    " Context:    simulated-desktop",
    " Debug Mode: false",
    "Server:",
    ` Images:     ${runtime.docker.images.size}`,
    ` Containers: ${runtime.docker.containers.length}`,
    ` Volumes:    ${runtime.docker.volumes.size}`,
    ` Networks:   ${runtime.docker.networks.size}`,
    ` Running:    ${runningCount}`,
    ` Hello-world runs: ${runtime.docker.helloWorldRuns}`,
    ` Diagnosticos: ${runtime.docker.diagnosticsSolved.size}`,
    ` Shell context: ${runtime.docker.currentContext}`,
    ` Compose active: ${runtime.docker.compose.active ? "yes" : "no"}`,
  ];
}

function normalizeImageRef(imageRef) {
  return imageRef.includes(":") ? imageRef : `${imageRef}:latest`;
}

function splitImageRef(imageRef) {
  const idx = imageRef.lastIndexOf(":");
  if (idx === -1) {
    return { repository: imageRef, tag: "latest" };
  }
  return {
    repository: imageRef.slice(0, idx),
    tag: imageRef.slice(idx + 1),
  };
}

function createContainerId() {
  const id = `sim${String(runtime.docker.nextContainerId).padStart(5, "0")}`;
  runtime.docker.nextContainerId += 1;
  return id;
}

function createAutoContainerName() {
  const name = `container-${runtime.docker.nextAutoName}`;
  runtime.docker.nextAutoName += 1;
  return name;
}

function simulatePullIfMissing(imageRef) {
  if (runtime.docker.images.has(imageRef)) return;
  createTerminalLine(`Unable to find image '${imageRef}' locally`);
  createTerminalLine(`Pulling from library/${splitImageRef(imageRef).repository}`);
  createTerminalLine(`Status: Downloaded newer image for ${imageRef}`);
  runtime.docker.images.add(imageRef);
}

function formatContainerPorts(container) {
  if (!container.portMap) return "-";
  return `${container.portMap.hostPort}->${container.portMap.containerPort}/tcp`;
}

function formatContainerMounts(container) {
  if (!Array.isArray(container.volumeMounts) || !container.volumeMounts.length) return "-";
  return container.volumeMounts
    .map((mount) => `${mount.source}:${mount.target}`)
    .join(", ");
}

function formatContainerNetwork(container) {
  return container.network || "bridge";
}

function isHostPortBusy(hostPort, ignoreContainerName = null) {
  return runtime.docker.containers.some(
    (container) =>
      container.name !== ignoreContainerName &&
      container.status === "running" &&
      container.portMap &&
      container.portMap.hostPort === hostPort
  );
}

function ensureNamedVolumes(volumeMounts) {
  volumeMounts.forEach((mount) => {
    if (mount.type !== "volume") return;
    if (!runtime.docker.volumes.has(mount.source)) {
      runtime.docker.volumes.add(mount.source);
      createTerminalLine(`Created volume ${mount.source}`, "term-hint");
    }
  });
}

function buildContainerLogs(name, imageRef, portMap, volumeMounts = []) {
  const logs = [];
  logs.push(`[${name}] Container created from ${imageRef}`);
  volumeMounts.forEach((mount) => {
    logs.push(`[${name}] Mounted volume ${mount.source} -> ${mount.target}`);
  });
  if (imageRef.startsWith("nginx")) {
    logs.push(`[${name}] Nginx starting...`);
    logs.push(`[${name}] Listening on 0.0.0.0:${portMap ? portMap.containerPort : "80"}`);
    logs.push(`[${name}] Ready to serve requests`);
  } else if (imageRef.startsWith("python")) {
    logs.push(`[${name}] Python app booting...`);
    logs.push(`[${name}] Application started`);
  } else {
    logs.push(`[${name}] Service started`);
  }
  return logs;
}

function createContainerRecord({
  containerName,
  imageRef,
  portMap = null,
  volumeMounts = [],
  networkName = "bridge",
}) {
  runtime.docker.networks.add(networkName);
  simulatePullIfMissing(imageRef);
  ensureNamedVolumes(volumeMounts);

  let containerStatus = "running";
  let containerLogs = buildContainerLogs(containerName, imageRef, portMap, volumeMounts);
  const builtImageMeta = runtime.docker.builtImages[imageRef];
  if (builtImageMeta && builtImageMeta.mode === "oneshot") {
    containerStatus = "exited";
    containerLogs = [
      `[${containerName}] Running image built from Dockerfile`,
      ...(Array.isArray(builtImageMeta.output) ? builtImageMeta.output : []),
      `[${containerName}] Process finished`,
    ];
  }

  const container = {
    id: createContainerId(),
    name: containerName,
    image: imageRef,
    status: containerStatus,
    portMap,
    volumeMounts,
    logs: containerLogs,
    network: networkName,
  };
  runtime.docker.containers.push(container);
  return container;
}

function normalizePathForContainer(currentPath, rawPath) {
  const basePath = rawPath.startsWith("/") ? rawPath : `${currentPath}/${rawPath}`;
  const parts = basePath.split("/");
  const resolved = [];
  parts.forEach((part) => {
    if (!part || part === ".") return;
    if (part === "..") {
      resolved.pop();
      return;
    }
    resolved.push(part);
  });
  return `/${resolved.join("/")}`;
}

function buildContainerShellModel(container) {
  const directories = new Map();
  const files = new Map();
  const safeMounts = Array.isArray(container.volumeMounts) ? container.volumeMounts : [];

  const addDirectory = (path, entries) => {
    directories.set(path, entries);
  };

  if (container.image.startsWith("nginx")) {
    addDirectory("/", ["usr", "var", "etc"]);
    addDirectory("/usr", ["share"]);
    addDirectory("/usr/share", ["nginx"]);
    addDirectory("/usr/share/nginx", ["html"]);

    const htmlEntries = ["index.html"];
    const htmlMount = safeMounts.find((mount) => mount.target === "/usr/share/nginx/html");
    if (htmlMount && htmlMount.type === "bind" && htmlMount.source === "./html") {
      htmlEntries.push("README_BIND.txt");
      files.set(
        "/usr/share/nginx/html/index.html",
        runtime.docker.localFiles["./html/index.html"] || DEFAULT_BIND_HTML
      );
      files.set(
        "/usr/share/nginx/html/README_BIND.txt",
        "Bind mount activo desde ./html"
      );
    } else if (htmlMount && runtime.docker.volumes.has(htmlMount.source)) {
      htmlEntries.push("README_VOLUME.txt");
      files.set(
        "/usr/share/nginx/html/index.html",
        `<h1>Contenido servido desde volumen ${htmlMount.source}</h1>`
      );
      files.set(
        "/usr/share/nginx/html/README_VOLUME.txt",
        `Volumen ${htmlMount.source} montado en /usr/share/nginx/html`
      );
    } else {
      files.set(
        "/usr/share/nginx/html/index.html",
        "<h1>Welcome to nginx in Docker Learning Lab</h1>"
      );
    }
    addDirectory("/usr/share/nginx/html", htmlEntries);
    return { directories, files };
  }

  if (container.image.startsWith("postgres")) {
    addDirectory("/", ["var", "docker-entrypoint-initdb.d"]);
    addDirectory("/var", ["lib"]);
    addDirectory("/var/lib", ["postgresql"]);
    addDirectory("/var/lib/postgresql", ["data"]);
    addDirectory("/var/lib/postgresql/data", ["PG_VERSION", "base", "global"]);
    files.set("/var/lib/postgresql/data/PG_VERSION", "16");
    return { directories, files };
  }

  addDirectory("/", ["app", "tmp"]);
  addDirectory("/app", ["README.txt"]);
  addDirectory("/tmp", []);
  files.set("/app/README.txt", `Container ${container.name} from ${container.image}`);
  return { directories, files };
}

function runInContainerContext(command) {
  const container = runtime.docker.currentContainer
    ? findContainerByName(runtime.docker.currentContainer)
    : null;

  if (!container || container.status !== "running") {
    forceHostContext();
    refreshTerminalPrompt();
    createTerminalLine(
      "La sesion interna se cerro porque el contenedor ya no esta en running.",
      "term-error"
    );
    return;
  }

  if (command === "exit") {
    createTerminalLine(`Saliendo de ${container.name}...`, "term-hint");
    forceHostContext();
    refreshTerminalPrompt();
    return;
  }

  if (command.startsWith("docker ")) {
    createTerminalLine("docker: command not found (simulado dentro del contenedor)", "term-error");
    createTerminalLine("Usa `exit` para volver al host.", "term-hint");
    return;
  }

  if (command === "pwd") {
    createTerminalLine(runtime.docker.currentPath);
    return;
  }

  const model = buildContainerShellModel(container);

  const lsMatch = command.match(/^ls(?: (.+))?$/);
  if (lsMatch) {
    const target = lsMatch[1]
      ? normalizePathForContainer(runtime.docker.currentPath, lsMatch[1])
      : runtime.docker.currentPath;
    if (!model.directories.has(target)) {
      createTerminalLine(`ls: cannot access '${lsMatch[1] || target}': No such file or directory`, "term-error");
      return;
    }
    const entries = model.directories.get(target) || [];
    createTerminalLine(entries.length ? entries.join("  ") : "(vacio)");
    return;
  }

  const cdMatch = command.match(/^cd(?: (.+))?$/);
  if (cdMatch) {
    const rawTarget = cdMatch[1] || "/";
    const target = normalizePathForContainer(runtime.docker.currentPath, rawTarget);
    if (!model.directories.has(target)) {
      createTerminalLine(`cd: ${rawTarget}: No such file or directory`, "term-error");
      return;
    }
    runtime.docker.currentPath = target;
    refreshTerminalPrompt();
    return;
  }

  const catMatch = command.match(/^cat (.+)$/);
  if (catMatch) {
    const target = normalizePathForContainer(runtime.docker.currentPath, catMatch[1]);
    if (!model.files.has(target)) {
      createTerminalLine(`cat: ${catMatch[1]}: No such file or directory`, "term-error");
      return;
    }
    model.files
      .get(target)
      .split("\n")
      .forEach((line) => createTerminalLine(line));
    return;
  }

  createTerminalLine(`sh: ${command}: not found`, "term-error");
}

function extractDockerfileBuildData() {
  const dockerfile = runtime.docker.localFiles.Dockerfile || "";
  const lines = dockerfile.split("\n");
  const fromLine = lines.find((line) => /^\s*FROM\s+/i.test(line));
  const cmdLine = lines.find((line) => /^\s*CMD\s+/i.test(line));
  const runLines = lines.filter((line) => /^\s*RUN\s+/i.test(line)).map((line) => line.trim());
  const copyLines = lines.filter((line) => /^\s*COPY\s+/i.test(line)).map((line) => line.trim());

  const copyInstructions = copyLines
    .map((line) => {
      const body = line.replace(/^\s*COPY\s+/i, "").trim();
      if (!body || body.startsWith("[")) return null;
      const tokens = body.split(/\s+/);
      if (tokens.length < 2) return null;
      const destination = tokens[tokens.length - 1];
      const sources = tokens.slice(0, -1).map((source) => normalizeContextPath(source));
      return { line, sources, destination };
    })
    .filter(Boolean);

  return {
    dockerfile,
    lines,
    fromLine: fromLine ? fromLine.trim() : "",
    cmdLine: cmdLine ? cmdLine.trim() : "",
    runLines,
    copyInstructions,
  };
}

function pathPatternToRegex(pattern) {
  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
  return new RegExp(`^${escaped}$`);
}

function findMissingCopySources(copyInstructions, contextSnapshot) {
  const includedPaths = contextSnapshot.includedFiles.map((file) => file.path);
  const missing = [];

  copyInstructions.forEach((instruction) => {
    instruction.sources.forEach((source) => {
      if (!source || source === ".") return;
      const sourceWithoutSlash = source.replace(/\/+$/, "");

      let exists = false;
      if (source.includes("*")) {
        const regex = pathPatternToRegex(source);
        exists = includedPaths.some((path) => regex.test(path));
      } else if (includedPaths.includes(sourceWithoutSlash)) {
        exists = true;
      } else {
        exists = includedPaths.some((path) => path.startsWith(`${sourceWithoutSlash}/`));
      }

      if (exists) return;

      const ignored = contextSnapshot.ignoredFiles.some(
        (path) => path === sourceWithoutSlash || path.startsWith(`${sourceWithoutSlash}/`)
      );
      missing.push({
        source: sourceWithoutSlash,
        reason: ignored ? "ignored" : "missing",
      });
    });
  });

  return missing;
}

function extractPythonRuntimeOutput() {
  const appPy = runtime.docker.localFiles["app.py"] || DEFAULT_APP_PY;
  const printMatch = appPy.match(/print\((["'`])([\s\S]*?)\1\)/);
  if (!printMatch) return "Python app executed successfully.";
  return printMatch[2];
}

function simulateBuildOutput(tag) {
  const { fromLine, cmdLine, runLines, copyInstructions } = extractDockerfileBuildData();
  const imageRef = normalizeImageRef(tag);
  const missing = [];
  if (!fromLine) missing.push("FROM");
  if (!cmdLine) missing.push("CMD");

  if (missing.length) {
    createTerminalLine("Build failed: Dockerfile incompleto.", "term-error");
    missing.forEach((instruction) =>
      createTerminalLine(`Falta instruccion obligatoria: ${instruction}`, "term-error")
    );
    runtime.docker.lastBuildMessage = `Build fallido: faltan ${missing.join(" y ")}`;
    return;
  }

  const contextSnapshot = getBuildContextSnapshot();
  const contextSizeBytes = contextSnapshot.includedFiles.reduce(
    (sum, file) => sum + file.content.length,
    0
  );
  createTerminalLine(
    `Sending build context to Docker daemon ${Math.max(1, Math.round(contextSizeBytes / 1024))}kB`
  );

  const missingSources = findMissingCopySources(copyInstructions, contextSnapshot);
  if (missingSources.length) {
    createTerminalLine("Build failed during COPY.", "term-error");
    missingSources.forEach((item) => {
      const reasonText =
        item.reason === "ignored" ? "excluido por .dockerignore" : "no existe en contexto";
      createTerminalLine(
        `COPY failed: ${item.source} (${reasonText})`,
        "term-error"
      );
    });
    runtime.docker.lastBuildMessage = "Build fallido: error en COPY/contexto.";
    return;
  }

  createTerminalLine(`[1/5] ${fromLine}`);
  createTerminalLine("[2/5] Resolviendo contexto y COPY (simulado)");

  const hasPipInstall = runLines.some((line) => /pip\s+install/i.test(line));
  const hasRequirementsCopy = copyInstructions.some((instruction) =>
    instruction.sources.includes("requirements.txt")
  );

  if (hasPipInstall && hasRequirementsCopy) {
    const requirementsContent = runtime.docker.localFiles["requirements.txt"] || "";
    const cacheKey = `${fromLine}|${requirementsContent}`;
    if (runtime.docker.buildCache.pipLayerKeys.includes(cacheKey)) {
      createTerminalLine("[3/5] RUN pip install ... (using cache)");
    } else {
      createTerminalLine("[3/5] RUN pip install ...");
      createTerminalLine("Installing dependencies from requirements.txt (simulado)");
      runtime.docker.buildCache.pipLayerKeys.push(cacheKey);
    }
  } else {
    createTerminalLine("[3/5] RUN layer (sin pip install cacheable)");
  }

  createTerminalLine("[4/5] Empaquetando capa de aplicacion");
  createTerminalLine(`[5/5] ${cmdLine}`);
  createTerminalLine("Successfully built simulated-layered-image");
  createTerminalLine(`Successfully tagged ${imageRef}`);

  const isPythonCmd = /python/i.test(cmdLine);
  const runtimeOutput = extractPythonRuntimeOutput();
  runtime.docker.builtImages[imageRef] = {
    mode: isPythonCmd ? "oneshot" : "service",
    output: isPythonCmd ? [runtimeOutput] : ["Container started from built image."],
  };
  runtime.docker.images.add(imageRef);
  runtime.docker.lastBuildMessage = `Build correcto: ${imageRef}`;
}

function runCommand(command) {
  createTerminalLine(`${getPromptLabel()} ${command}`, "term-command");

  if (command === "clear") {
    clearTerminal();
    createTerminalLine("Terminal limpia.", "term-hint");
    refreshTerminalPrompt();
    return;
  }

  if (runtime.docker.currentContext === "container") {
    runInContainerContext(command);
    return;
  }

  if (command === "docker --version") {
    createTerminalLine("Docker version 27.1.1, build simulated");
    createTerminalLine("Tip: ahora prueba `docker info`.", "term-hint");
    return;
  }

  if (command === "docker info") {
    buildDockerInfoLines().forEach((line) => createTerminalLine(line));
    return;
  }

  if (command === "docker run hello-world") {
    const imageRef = "hello-world:latest";
    if (!runtime.docker.images.has(imageRef)) {
      createTerminalLine("Unable to find image 'hello-world:latest' locally");
      createTerminalLine("latest: Pulling from library/hello-world");
      createTerminalLine("Digest: sha256:simulated-hello-world");
      createTerminalLine("Status: Downloaded newer image for hello-world:latest");
      runtime.docker.images.add(imageRef);
    } else {
      createTerminalLine("Using cached image: hello-world:latest");
    }

    runtime.docker.helloWorldRuns += 1;
    runtime.docker.containers.push({
      id: createContainerId(),
      name: `hello-world-run-${runtime.docker.helloWorldRuns}`,
      image: imageRef,
      status: "exited",
      portMap: null,
      volumeMounts: [],
      network: "bridge",
      logs: [
        "Hello from Docker!",
        "This message shows that your installation appears to be working correctly.",
      ],
    });

    createTerminalLine("");
    createTerminalLine("Hello from Docker!");
    createTerminalLine("This message shows that your installation appears to be working correctly.");
    createTerminalLine(
      "Flujo: buscar imagen -> descargar -> crear contenedor -> ejecutar.",
      "term-hint"
    );
    return;
  }

  const pullMatch = command.match(/^docker pull ([a-zA-Z0-9._/:-]+)$/);
  if (pullMatch) {
    const imageRef = normalizeImageRef(pullMatch[1]);
    createTerminalLine(`Using default tag: ${splitImageRef(imageRef).tag}`);
    if (runtime.docker.images.has(imageRef)) {
      createTerminalLine(`Status: Image is up to date for ${imageRef}`);
    } else {
      createTerminalLine(`Pulling from library/${splitImageRef(imageRef).repository}`);
      createTerminalLine(`Status: Downloaded newer image for ${imageRef}`);
      runtime.docker.images.add(imageRef);
    }
    return;
  }

  if (command === "docker images") {
    createTerminalLine("REPOSITORY        TAG       IMAGE ID       CREATED         SIZE");
    if (!runtime.docker.images.size) {
      createTerminalLine("(sin imagenes locales)");
      return;
    }
    [...runtime.docker.images].forEach((imageRef) => {
      const { repository, tag } = splitImageRef(imageRef);
      createTerminalLine(
        `${repository.padEnd(16)} ${tag.padEnd(9)} pseudo${repository.length}ab   2 min ago      188MB`
      );
    });
    return;
  }

  const buildMatch = command.match(/^docker build -t ([a-zA-Z0-9._/-]+(?::[a-zA-Z0-9._-]+)?) \.$/);
  if (buildMatch) {
    simulateBuildOutput(buildMatch[1]);
    return;
  }

  if (command === "docker compose up -d") {
    const composeContent = runtime.docker.localFiles["docker-compose.yml"] || "";
    const envContent = runtime.docker.localFiles[".env"] || "";
    const parsed = parseComposeServices(composeContent, envContent);

    if (parsed.errors.length) {
      createTerminalLine("Compose parse/validation failed:", "term-error");
      parsed.errors.forEach((error) => createTerminalLine(`- ${error}`, "term-error"));
      runtime.docker.lastBuildMessage = "Compose fallido: revisa YAML/contexto.";
      return;
    }

    const serviceNames = orderedComposeServiceNames(parsed.serviceNames);
    const composePorts = [];
    serviceNames.forEach((name) => {
      const service = parsed.services[name];
      if (!service.ports.length) return;
      const port = parsePortSpec(service.ports[0]);
      if (port) composePorts.push({ service: name, ...port });
    });

    const duplicatePort = composePorts.find((entry, index) =>
      composePorts.some((other, otherIndex) => otherIndex > index && other.hostPort === entry.hostPort)
    );
    if (duplicatePort) {
      createTerminalLine(
        `Compose error: host port ${duplicatePort.hostPort} repetido entre servicios.`,
        "term-error"
      );
      return;
    }

    removeActiveComposeContainers();

    const blockedPort = composePorts.find((entry) => isHostPortBusy(entry.hostPort));
    if (blockedPort) {
      createTerminalLine(
        `Compose error: host port ${blockedPort.hostPort} ya ocupado (servicio ${blockedPort.service}).`,
        "term-error"
      );
      return;
    }

    parsed.volumes.forEach((volumeName) => runtime.docker.volumes.add(volumeName));
    Object.values(parsed.services).forEach((service) => {
      service.volumeMounts
        .filter((mount) => mount.type === "volume")
        .forEach((mount) => runtime.docker.volumes.add(mount.source));
    });

    const createdNames = [];
    const composeNetwork = `${runtime.docker.compose.projectName}_default`;
    runtime.docker.networks.add(composeNetwork);
    createTerminalLine(`Creating network "${composeNetwork}" ... done`);

    serviceNames.forEach((serviceName) => {
      const service = parsed.services[serviceName];
      const imageRef = service.image
        ? normalizeImageRef(service.image)
        : normalizeImageRef(`${service.name}:compose-local`);

      if (service.image) {
        simulatePullIfMissing(imageRef);
      } else {
        runtime.docker.images.add(imageRef);
        runtime.docker.builtImages[imageRef] = {
          mode: "service",
          output: [`Service ${service.name} built from compose build context.`],
        };
      }

      const portMap = service.ports.length ? parsePortSpec(service.ports[0]) : null;
      const container = createContainerRecord({
        containerName: `compose-${service.name}`,
        imageRef,
        portMap,
        volumeMounts: service.volumeMounts,
        networkName: composeNetwork,
      });
      container.composeService = service.name;
      container.composeProject = runtime.docker.compose.projectName;
      container.logs = createComposeServiceLogs(service, parsed.serviceNames);
      createdNames.push(container.name);
      createTerminalLine(`Creating ${container.name} ... done`);
    });

    runtime.docker.compose.active = true;
    runtime.docker.compose.containers = createdNames;
    runtime.docker.lastBuildMessage = `Compose activo con ${createdNames.length} servicio(s).`;
    return;
  }

  if (command === "docker compose ps") {
    if (!runtime.docker.compose.active || !runtime.docker.compose.containers.length) {
      createTerminalLine("(no compose project running)");
      return;
    }

    createTerminalLine("NAME                SERVICE    STATUS     PORTS");
    runtime.docker.compose.containers.forEach((name) => {
      const container = findContainerByName(name);
      if (!container) return;
      createTerminalLine(
        `${container.name.padEnd(19)} ${(container.composeService || "-").padEnd(10)} ${container.status.padEnd(
          10
        )} ${formatContainerPorts(container)}`
      );
    });
    return;
  }

  const composeLogsMatch = command.match(/^docker compose logs ([a-zA-Z0-9._-]+)$/);
  if (composeLogsMatch) {
    const serviceName = composeLogsMatch[1];
    if (!runtime.docker.compose.active) {
      createTerminalLine("No compose project is running.", "term-error");
      return;
    }
    const containerName = runtime.docker.compose.containers.find((name) => {
      const container = findContainerByName(name);
      return container && container.composeService === serviceName;
    });
    if (!containerName) {
      createTerminalLine(`No such compose service: ${serviceName}`, "term-error");
      return;
    }
    const container = findContainerByName(containerName);
    (container.logs || []).forEach((line) => createTerminalLine(line));
    return;
  }

  if (command === "docker compose down") {
    if (!runtime.docker.compose.active) {
      createTerminalLine("No compose project is running.", "term-hint");
      return;
    }
    removeActiveComposeContainers();
    runtime.docker.networks.delete(`${runtime.docker.compose.projectName}_default`);
    runtime.docker.compose.active = false;
    runtime.docker.compose.containers = [];
    runtime.docker.lastBuildMessage = "Compose apagado.";
    createTerminalLine(
      `Removing network "${runtime.docker.compose.projectName}_default" ... done`
    );
    createTerminalLine("Compose project stopped.");
    return;
  }

  const volumeCreateMatch = command.match(/^docker volume create ([a-zA-Z0-9._-]+)$/);
  if (volumeCreateMatch) {
    const volumeName = volumeCreateMatch[1];
    if (runtime.docker.volumes.has(volumeName)) {
      createTerminalLine(volumeName);
      createTerminalLine("Volume already exists.", "term-hint");
      return;
    }
    runtime.docker.volumes.add(volumeName);
    createTerminalLine(volumeName);
    return;
  }

  if (command === "docker volume ls") {
    createTerminalLine("DRIVER    VOLUME NAME");
    if (!runtime.docker.volumes.size) {
      createTerminalLine("(sin volumenes)");
      return;
    }
    [...runtime.docker.volumes]
      .sort((a, b) => a.localeCompare(b))
      .forEach((volumeName) => createTerminalLine(`local     ${volumeName}`));
    return;
  }

  if (command === "docker network ls") {
    createTerminalLine("NETWORK ID     NAME                  DRIVER    SCOPE");
    [...runtime.docker.networks]
      .sort((a, b) => a.localeCompare(b))
      .forEach((name, index) => {
        const id = `net${String(index + 1).padStart(5, "0")}`;
        createTerminalLine(`${id.padEnd(13)} ${name.padEnd(21)} bridge    local`);
      });
    return;
  }

  const networkCreateMatch = command.match(/^docker network create ([a-zA-Z0-9._-]+)$/);
  if (networkCreateMatch) {
    const networkName = networkCreateMatch[1];
    if (runtime.docker.networks.has(networkName)) {
      createTerminalLine(`Error response from daemon: network with name ${networkName} already exists`, "term-error");
      return;
    }
    runtime.docker.networks.add(networkName);
    createTerminalLine(networkName);
    return;
  }

  const networkInspectMatch = command.match(/^docker network inspect ([a-zA-Z0-9._-]+)$/);
  if (networkInspectMatch) {
    const networkName = networkInspectMatch[1];
    if (!runtime.docker.networks.has(networkName)) {
      createTerminalLine(`Error: network ${networkName} not found`, "term-error");
      return;
    }
    const connected = runtime.docker.containers
      .filter((container) => (container.network || "bridge") === networkName)
      .map((container) => container.name);
    createTerminalLine("[");
    createTerminalLine(`  { "Name": "${networkName}", "Driver": "bridge", "Containers": ${connected.length} }`);
    createTerminalLine("]");
    if (connected.length) {
      createTerminalLine(`Conectados: ${connected.join(", ")}`, "term-hint");
    }
    return;
  }

  if (command === "docker container prune") {
    const removed = pruneExitedContainers();
    if (!removed.length) {
      createTerminalLine("No exited containers to prune.");
      return;
    }
    removed.forEach((name) => createTerminalLine(`Deleted Containers: ${name}`));
    createTerminalLine(`Total reclaimed containers: ${removed.length}`, "term-hint");
    return;
  }

  if (command === "docker image prune") {
    const removed = pruneUnusedImages();
    if (!removed.length) {
      createTerminalLine("No unused images to prune.");
      return;
    }
    removed.forEach((imageRef) => createTerminalLine(`Deleted Images: ${imageRef}`));
    createTerminalLine(`Total reclaimed images: ${removed.length}`, "term-hint");
    return;
  }

  if (command === "docker volume prune") {
    const removed = pruneUnusedVolumes();
    if (!removed.length) {
      createTerminalLine("No unused volumes to prune.");
      return;
    }
    removed.forEach((volumeName) => createTerminalLine(`Deleted Volumes: ${volumeName}`));
    createTerminalLine(`Total reclaimed volumes: ${removed.length}`, "term-hint");
    return;
  }

  if (command === "docker system prune" || command === "docker system prune --volumes") {
    const removeVolumes = command.endsWith("--volumes");
    const removedContainers = pruneExitedContainers();
    const removedImages = pruneUnusedImages();
    const removedNetworks = pruneUnusedNetworks();
    const removedVolumes = removeVolumes ? pruneUnusedVolumes() : [];

    if (
      !removedContainers.length &&
      !removedImages.length &&
      !removedNetworks.length &&
      !removedVolumes.length
    ) {
      createTerminalLine("Nothing to prune.");
      return;
    }

    removedContainers.forEach((name) => createTerminalLine(`Deleted Containers: ${name}`));
    removedImages.forEach((imageRef) => createTerminalLine(`Deleted Images: ${imageRef}`));
    removedNetworks.forEach((networkName) => createTerminalLine(`Deleted Networks: ${networkName}`));
    removedVolumes.forEach((volumeName) => createTerminalLine(`Deleted Volumes: ${volumeName}`));
    createTerminalLine("System prune completed.", "term-hint");
    return;
  }

  if (command === "docker diagnose list") {
    createTerminalLine("Casos disponibles:");
    Object.keys(DIAGNOSTIC_CASES).forEach((key) => createTerminalLine(`- ${key}`));
    return;
  }

  const diagnoseMatch = command.match(/^docker diagnose ([a-z0-9-]+)$/);
  if (diagnoseMatch) {
    const key = diagnoseMatch[1];
    const diagnostic = DIAGNOSTIC_CASES[key];
    if (!diagnostic) {
      createTerminalLine(`Caso desconocido: ${key}`, "term-error");
      createTerminalLine("Usa `docker diagnose list` para ver opciones.", "term-hint");
      return;
    }
    runtime.docker.diagnosticsSolved.add(key);
    createTerminalLine(`Diagnostico: ${diagnostic.title}`);
    createTerminalLine(`Causa probable: ${diagnostic.cause}`);
    createTerminalLine(`Siguiente paso: ${diagnostic.fix}`, "term-hint");
    return;
  }

  if (command === "docker ps" || command === "docker ps -a") {
    const showAll = command === "docker ps -a";
    const rows = runtime.docker.containers.filter((container) =>
      showAll ? true : container.status === "running"
    );

    createTerminalLine(
      "CONTAINER ID   IMAGE               STATUS     PORTS               NETWORK         VOLUMES                    NAMES"
    );
    if (!rows.length) {
      createTerminalLine("(no hay contenedores en este filtro)");
      return;
    }

    rows.forEach((container) => {
      createTerminalLine(
        `${container.id.padEnd(14)} ${container.image.padEnd(19)} ${container.status.padEnd(10)} ${formatContainerPorts(
          container
        ).padEnd(19)} ${formatContainerNetwork(container).padEnd(15)} ${formatContainerMounts(
          container
        ).padEnd(26)} ${container.name}`
      );
    });
    return;
  }

  const runNamePortBindMatch = command.match(
    /^docker run --name ([a-zA-Z0-9._-]+) -p ([0-9]+):([0-9]+) -v (\.\/[a-zA-Z0-9._/-]+):([a-zA-Z0-9/_-]+) ([a-zA-Z0-9._/:-]+)$/
  );
  if (runNamePortBindMatch) {
    const containerName = runNamePortBindMatch[1];
    const hostPort = runNamePortBindMatch[2];
    const containerPort = runNamePortBindMatch[3];
    const bindSource = runNamePortBindMatch[4];
    const mountTarget = `/${runNamePortBindMatch[5].replace(/^\/+/, "")}`;
    const imageRef = normalizeImageRef(runNamePortBindMatch[6]);

    if (findContainerByName(containerName)) {
      createTerminalLine(
        `Conflict: container name "${containerName}" already exists.`,
        "term-error"
      );
      return;
    }

    if (isHostPortBusy(hostPort)) {
      createTerminalLine(
        `Bind for 0.0.0.0:${hostPort} failed: port is already allocated`,
        "term-error"
      );
      return;
    }

    const container = createContainerRecord({
      containerName,
      imageRef,
      portMap: { hostPort, containerPort },
      volumeMounts: [{ source: bindSource, target: mountTarget, type: "bind" }],
    });
    createTerminalLine(container.id);
    createTerminalLine(`Bind mount activo: ${bindSource} -> ${mountTarget}`, "term-hint");
    createTerminalLine(`Web disponible en http://localhost:${hostPort}`, "term-hint");
    return;
  }

  const runNameBindPortMatch = command.match(
    /^docker run --name ([a-zA-Z0-9._-]+) -v (\.\/[a-zA-Z0-9._/-]+):([a-zA-Z0-9/_-]+) -p ([0-9]+):([0-9]+) ([a-zA-Z0-9._/:-]+)$/
  );
  if (runNameBindPortMatch) {
    const containerName = runNameBindPortMatch[1];
    const bindSource = runNameBindPortMatch[2];
    const mountTarget = `/${runNameBindPortMatch[3].replace(/^\/+/, "")}`;
    const hostPort = runNameBindPortMatch[4];
    const containerPort = runNameBindPortMatch[5];
    const imageRef = normalizeImageRef(runNameBindPortMatch[6]);

    if (findContainerByName(containerName)) {
      createTerminalLine(
        `Conflict: container name "${containerName}" already exists.`,
        "term-error"
      );
      return;
    }

    if (isHostPortBusy(hostPort)) {
      createTerminalLine(
        `Bind for 0.0.0.0:${hostPort} failed: port is already allocated`,
        "term-error"
      );
      return;
    }

    const container = createContainerRecord({
      containerName,
      imageRef,
      portMap: { hostPort, containerPort },
      volumeMounts: [{ source: bindSource, target: mountTarget, type: "bind" }],
    });
    createTerminalLine(container.id);
    createTerminalLine(`Bind mount activo: ${bindSource} -> ${mountTarget}`, "term-hint");
    createTerminalLine(`Web disponible en http://localhost:${hostPort}`, "term-hint");
    return;
  }

  const runNamePortVolumeMatch = command.match(
    /^docker run --name ([a-zA-Z0-9._-]+) -p ([0-9]+):([0-9]+) -v ([a-zA-Z0-9._-]+):([a-zA-Z0-9/_-]+) ([a-zA-Z0-9._/:-]+)$/
  );
  if (runNamePortVolumeMatch) {
    const containerName = runNamePortVolumeMatch[1];
    const hostPort = runNamePortVolumeMatch[2];
    const containerPort = runNamePortVolumeMatch[3];
    const volumeName = runNamePortVolumeMatch[4];
    const mountTarget = `/${runNamePortVolumeMatch[5].replace(/^\/+/, "")}`;
    const imageRef = normalizeImageRef(runNamePortVolumeMatch[6]);

    if (findContainerByName(containerName)) {
      createTerminalLine(
        `Conflict: container name "${containerName}" already exists.`,
        "term-error"
      );
      return;
    }

    if (isHostPortBusy(hostPort)) {
      createTerminalLine(
        `Bind for 0.0.0.0:${hostPort} failed: port is already allocated`,
        "term-error"
      );
      return;
    }

    const container = createContainerRecord({
      containerName,
      imageRef,
      portMap: { hostPort, containerPort },
      volumeMounts: [{ source: volumeName, target: mountTarget, type: "volume" }],
    });
    createTerminalLine(container.id);
    createTerminalLine(`Web disponible en http://localhost:${hostPort}`, "term-hint");
    return;
  }

  const runNameVolumePortMatch = command.match(
    /^docker run --name ([a-zA-Z0-9._-]+) -v ([a-zA-Z0-9._-]+):([a-zA-Z0-9/_-]+) -p ([0-9]+):([0-9]+) ([a-zA-Z0-9._/:-]+)$/
  );
  if (runNameVolumePortMatch) {
    const containerName = runNameVolumePortMatch[1];
    const volumeName = runNameVolumePortMatch[2];
    const mountTarget = `/${runNameVolumePortMatch[3].replace(/^\/+/, "")}`;
    const hostPort = runNameVolumePortMatch[4];
    const containerPort = runNameVolumePortMatch[5];
    const imageRef = normalizeImageRef(runNameVolumePortMatch[6]);

    if (findContainerByName(containerName)) {
      createTerminalLine(
        `Conflict: container name "${containerName}" already exists.`,
        "term-error"
      );
      return;
    }

    if (isHostPortBusy(hostPort)) {
      createTerminalLine(
        `Bind for 0.0.0.0:${hostPort} failed: port is already allocated`,
        "term-error"
      );
      return;
    }

    const container = createContainerRecord({
      containerName,
      imageRef,
      portMap: { hostPort, containerPort },
      volumeMounts: [{ source: volumeName, target: mountTarget, type: "volume" }],
    });
    createTerminalLine(container.id);
    createTerminalLine(`Web disponible en http://localhost:${hostPort}`, "term-hint");
    return;
  }

  const runNameNetworkMatch = command.match(
    /^docker run --name ([a-zA-Z0-9._-]+) --network ([a-zA-Z0-9._-]+) ([a-zA-Z0-9._/:-]+)$/
  );
  if (runNameNetworkMatch) {
    const containerName = runNameNetworkMatch[1];
    const networkName = runNameNetworkMatch[2];
    const imageRef = normalizeImageRef(runNameNetworkMatch[3]);

    if (findContainerByName(containerName)) {
      createTerminalLine(`Conflict: container name "${containerName}" already exists.`, "term-error");
      return;
    }
    if (!runtime.docker.networks.has(networkName)) {
      createTerminalLine(`Error response from daemon: network ${networkName} not found`, "term-error");
      return;
    }

    const container = createContainerRecord({
      containerName,
      imageRef,
      portMap: null,
      volumeMounts: [],
      networkName,
    });
    createTerminalLine(container.id);
    createTerminalLine(`Conectado a red ${networkName}.`, "term-hint");
    return;
  }

  const runNetworkNameMatch = command.match(
    /^docker run --network ([a-zA-Z0-9._-]+) --name ([a-zA-Z0-9._-]+) ([a-zA-Z0-9._/:-]+)$/
  );
  if (runNetworkNameMatch) {
    const networkName = runNetworkNameMatch[1];
    const containerName = runNetworkNameMatch[2];
    const imageRef = normalizeImageRef(runNetworkNameMatch[3]);

    if (findContainerByName(containerName)) {
      createTerminalLine(`Conflict: container name "${containerName}" already exists.`, "term-error");
      return;
    }
    if (!runtime.docker.networks.has(networkName)) {
      createTerminalLine(`Error response from daemon: network ${networkName} not found`, "term-error");
      return;
    }

    const container = createContainerRecord({
      containerName,
      imageRef,
      portMap: null,
      volumeMounts: [],
      networkName,
    });
    createTerminalLine(container.id);
    createTerminalLine(`Conectado a red ${networkName}.`, "term-hint");
    return;
  }

  const runWithNameAndVolumeMatch = command.match(
    /^docker run --name ([a-zA-Z0-9._-]+) -v ([a-zA-Z0-9._-]+):([a-zA-Z0-9/_-]+) ([a-zA-Z0-9._/:-]+)$/
  );
  if (runWithNameAndVolumeMatch) {
    const containerName = runWithNameAndVolumeMatch[1];
    const volumeName = runWithNameAndVolumeMatch[2];
    const mountTarget = `/${runWithNameAndVolumeMatch[3].replace(/^\/+/, "")}`;
    const imageRef = normalizeImageRef(runWithNameAndVolumeMatch[4]);

    if (findContainerByName(containerName)) {
      createTerminalLine(
        `Conflict: container name "${containerName}" already exists.`,
        "term-error"
      );
      return;
    }

    const container = createContainerRecord({
      containerName,
      imageRef,
      volumeMounts: [{ source: volumeName, target: mountTarget, type: "volume" }],
    });
    createTerminalLine(container.id);
    createTerminalLine(
      `Volumen ${volumeName} montado en ${mountTarget}.`,
      "term-hint"
    );
    return;
  }

  const runWithNameAndPortMatch = command.match(
    /^docker run --name ([a-zA-Z0-9._-]+) -p ([0-9]+):([0-9]+) ([a-zA-Z0-9._/:-]+)$/
  );
  if (runWithNameAndPortMatch) {
    const containerName = runWithNameAndPortMatch[1];
    const hostPort = runWithNameAndPortMatch[2];
    const containerPort = runWithNameAndPortMatch[3];
    const imageRef = normalizeImageRef(runWithNameAndPortMatch[4]);

    if (findContainerByName(containerName)) {
      createTerminalLine(
        `Conflict: container name "${containerName}" already exists.`,
        "term-error"
      );
      return;
    }

    if (isHostPortBusy(hostPort)) {
      createTerminalLine(
        `Bind for 0.0.0.0:${hostPort} failed: port is already allocated`,
        "term-error"
      );
      return;
    }

    const container = createContainerRecord({
      containerName,
      imageRef,
      portMap: { hostPort, containerPort },
      volumeMounts: [],
    });
    createTerminalLine(container.id);
    createTerminalLine(
      `Web disponible en http://localhost:${hostPort}`,
      "term-hint"
    );
    return;
  }

  const runWithPortMatch = command.match(
    /^docker run -p ([0-9]+):([0-9]+) ([a-zA-Z0-9._/:-]+)$/
  );
  if (runWithPortMatch) {
    const hostPort = runWithPortMatch[1];
    const containerPort = runWithPortMatch[2];
    const imageRef = normalizeImageRef(runWithPortMatch[3]);

    if (isHostPortBusy(hostPort)) {
      createTerminalLine(
        `Bind for 0.0.0.0:${hostPort} failed: port is already allocated`,
        "term-error"
      );
      return;
    }

    const containerName = createAutoContainerName();
    const container = createContainerRecord({
      containerName,
      imageRef,
      portMap: { hostPort, containerPort },
      volumeMounts: [],
    });
    createTerminalLine(container.id);
    createTerminalLine(
      `Web disponible en http://localhost:${hostPort}`,
      "term-hint"
    );
    return;
  }

  const runWithNameMatch = command.match(
    /^docker run --name ([a-zA-Z0-9._-]+) ([a-zA-Z0-9._/:-]+)$/
  );
  if (runWithNameMatch) {
    const containerName = runWithNameMatch[1];
    const imageRef = normalizeImageRef(runWithNameMatch[2]);

    if (findContainerByName(containerName)) {
      createTerminalLine(
        `Conflict: container name "${containerName}" already exists.`,
        "term-error"
      );
      return;
    }

    const container = createContainerRecord({
      containerName,
      imageRef,
      portMap: null,
      volumeMounts: [],
    });
    createTerminalLine(container.id);
    return;
  }

  const runSimpleMatch = command.match(/^docker run ([a-zA-Z0-9._/:-]+)$/);
  if (runSimpleMatch) {
    const imageRef = normalizeImageRef(runSimpleMatch[1]);
    const containerName = createAutoContainerName();
    const container = createContainerRecord({
      containerName,
      imageRef,
      portMap: null,
      volumeMounts: [],
    });
    createTerminalLine(container.id);
    return;
  }

  const execMatch = command.match(/^docker exec -it ([a-zA-Z0-9._-]+) (sh|bash)$/);
  if (execMatch) {
    const container = findContainerByName(execMatch[1]);
    if (!container) {
      createTerminalLine(`No such container: ${execMatch[1]}`, "term-error");
      return;
    }
    if (container.status !== "running") {
      createTerminalLine(
        `Container ${container.name} is not running. Start it first.`,
        "term-error"
      );
      return;
    }
    runtime.docker.currentContext = "container";
    runtime.docker.currentContainer = container.name;
    runtime.docker.currentPath = "/";
    createTerminalLine(`Entrando en ${container.name} con ${execMatch[2]}...`, "term-hint");
    refreshTerminalPrompt();
    return;
  }

  const stopMatch = command.match(/^docker stop ([a-zA-Z0-9._-]+)$/);
  if (stopMatch) {
    const container = findContainerByName(stopMatch[1]);
    if (!container) {
      createTerminalLine(`No such container: ${stopMatch[1]}`, "term-error");
      return;
    }
    if (container.status === "exited") {
      createTerminalLine(`${container.name}`);
      createTerminalLine("Container already stopped.", "term-hint");
      return;
    }
    container.status = "exited";
    container.logs.push(`[${container.name}] Container stopped`);
    if (runtime.docker.currentContainer === container.name) {
      forceHostContext();
      refreshTerminalPrompt();
    }
    createTerminalLine(container.name);
    return;
  }

  const startMatch = command.match(/^docker start ([a-zA-Z0-9._-]+)$/);
  if (startMatch) {
    const container = findContainerByName(startMatch[1]);
    if (!container) {
      createTerminalLine(`No such container: ${startMatch[1]}`, "term-error");
      return;
    }
    if (
      container.portMap &&
      isHostPortBusy(container.portMap.hostPort) &&
      container.status !== "running"
    ) {
      createTerminalLine(
        `Bind for 0.0.0.0:${container.portMap.hostPort} failed: port is already allocated`,
        "term-error"
      );
      return;
    }
    container.status = "running";
    container.logs.push(`[${container.name}] Container started`);
    createTerminalLine(container.name);
    return;
  }

  const rmMatch = command.match(/^docker rm ([a-zA-Z0-9._-]+)$/);
  if (rmMatch) {
    const index = runtime.docker.containers.findIndex(
      (container) => container.name === rmMatch[1]
    );
    if (index === -1) {
      createTerminalLine(`No such container: ${rmMatch[1]}`, "term-error");
      return;
    }
    if (runtime.docker.containers[index].status === "running") {
      createTerminalLine(
        `Error: cannot remove running container ${rmMatch[1]}. Stop it first.`,
        "term-error"
      );
      return;
    }
    const [removed] = runtime.docker.containers.splice(index, 1);
    syncComposeStateAfterContainerChanges();
    if (runtime.docker.currentContainer === removed.name) {
      forceHostContext();
      refreshTerminalPrompt();
    }
    createTerminalLine(rmMatch[1]);
    return;
  }

  const logsFollowMatch = command.match(/^docker logs -f ([a-zA-Z0-9._-]+)$/);
  if (logsFollowMatch) {
    const container = findContainerByName(logsFollowMatch[1]);
    if (!container) {
      createTerminalLine(`No such container: ${logsFollowMatch[1]}`, "term-error");
      return;
    }
    if (!container.logs.length) {
      createTerminalLine("(no logs yet)");
    } else {
      container.logs.forEach((line) => createTerminalLine(line));
    }
    createTerminalLine("Simulacion -f: stream finalizado.", "term-hint");
    return;
  }

  const logsMatch = command.match(/^docker logs ([a-zA-Z0-9._-]+)$/);
  if (logsMatch) {
    const container = findContainerByName(logsMatch[1]);
    if (!container) {
      createTerminalLine(`No such container: ${logsMatch[1]}`, "term-error");
      return;
    }
    if (!container.logs.length) {
      createTerminalLine("(no logs yet)");
    } else {
      container.logs.forEach((line) => createTerminalLine(line));
    }
    return;
  }

  const inspectMatch = command.match(/^docker inspect ([a-zA-Z0-9._-]+)$/);
  if (inspectMatch) {
    const container = findContainerByName(inspectMatch[1]);
    if (!container) {
      createTerminalLine(`No such container: ${inspectMatch[1]}`, "term-error");
      return;
    }
    const payload = {
      Name: container.name,
      Image: container.image,
      State: { Status: container.status },
      Mounts: (container.volumeMounts || []).map((mount) => ({
        Type: mount.type,
        Name: mount.source,
        Destination: mount.target,
      })),
      NetworkSettings: {
        Ports: container.portMap
          ? {
              [`${container.portMap.containerPort}/tcp`]: [
                { HostIp: "0.0.0.0", HostPort: container.portMap.hostPort },
              ],
            }
          : {},
        Networks: {
          [container.network || "bridge"]: {
            Aliases: [container.name],
          },
        },
      },
    };
    JSON.stringify(payload, null, 2)
      .split("\n")
      .forEach((line) => createTerminalLine(line));
    return;
  }

  createTerminalLine(`Comando no reconocido: ${command}`, "term-error");
  createTerminalLine("Comandos soportados en v0.8:", "term-hint");
  createTerminalLine("docker --version");
  createTerminalLine("docker info");
  createTerminalLine("docker run hello-world");
  createTerminalLine("docker pull <imagen>");
  createTerminalLine("docker images");
  createTerminalLine("docker run <imagen>");
  createTerminalLine("docker run --name <nombre> <imagen>");
  createTerminalLine("docker run --name <nombre> -p <host:container> <imagen>");
  createTerminalLine("docker run --name <nombre> -v <volumen:ruta> <imagen>");
  createTerminalLine("docker run --name <nombre> -p <host:container> -v ./html:/usr/share/nginx/html nginx");
  createTerminalLine("docker exec -it <nombre> sh");
  createTerminalLine("docker build -t <nombre> .");
  createTerminalLine("docker compose up -d");
  createTerminalLine("docker compose ps");
  createTerminalLine("docker compose logs <servicio>");
  createTerminalLine("docker compose down");
  createTerminalLine(
    "Editores lab: ./html/index.html, Dockerfile, .dockerignore, app.py, requirements.txt, docker-compose.yml, .env"
  );
  createTerminalLine("docker ps");
  createTerminalLine("docker ps -a");
  createTerminalLine("docker stop <nombre>");
  createTerminalLine("docker start <nombre>");
  createTerminalLine("docker rm <nombre>");
  createTerminalLine("docker logs <nombre>");
  createTerminalLine("docker logs -f <nombre>");
  createTerminalLine("docker inspect <nombre>");
  createTerminalLine("docker volume create <nombre>");
  createTerminalLine("docker volume ls");
  createTerminalLine("docker network ls");
  createTerminalLine("docker network create <nombre>");
  createTerminalLine("docker network inspect <nombre>");
  createTerminalLine("docker run --name <nombre> --network <red> <imagen>");
  createTerminalLine("docker container prune");
  createTerminalLine("docker image prune");
  createTerminalLine("docker volume prune");
  createTerminalLine("docker system prune");
  createTerminalLine("docker system prune --volumes");
  createTerminalLine("docker diagnose list");
  createTerminalLine("docker diagnose <caso>");
  createTerminalLine("Dentro del contenedor: pwd, ls, cd, cat, exit");
  createTerminalLine("clear");
}

function submitCommand(rawCommand) {
  const command = normalizeCommand(rawCommand);
  if (!command) return;

  trackCommandInActiveModule(command);
  runCommand(command);
  evaluateAllModules(true);
  renderModuleList();
  updateOverallProgress();
  renderChallengeStatus();
  renderLabPanel(getActiveModule());
  saveState();
}

function checkActiveChallenge() {
  const module = getActiveModule();
  evaluateModule(module.id, true);
  renderModuleList();
  updateOverallProgress();
  renderChallengeStatus();
  saveState();
}

function syncProgressAfterLabChange() {
  evaluateAllModules(false);
  renderModuleList();
  updateOverallProgress();
  renderChallengeStatus();
  renderLabPanel(getActiveModule());
  saveState();
}

function resetProgress() {
  const shouldReset = window.confirm(
    "Se reiniciara el progreso, historial y estado simulado. Continuar?"
  );
  if (!shouldReset) return;

  const keepSidebarPreference = appState.ui.sidebarCollapsed;
  appState = createDefaultState();
  appState.ui.sidebarCollapsed = keepSidebarPreference;

  runtime.history = [];
  runtime.historyIndex = 0;
  runtime.docker.images = new Set();
  runtime.docker.volumes = new Set();
  runtime.docker.networks = new Set(["bridge"]);
  runtime.docker.containers = [];
  runtime.docker.localFiles = createDefaultLocalFiles();
  runtime.docker.builtImages = {};
  runtime.docker.lastBuildMessage = "";
  runtime.docker.buildCache = { pipLayerKeys: [] };
  runtime.docker.compose = {
    active: false,
    projectName: "learning-lab",
    containers: [],
  };
  runtime.docker.helloWorldRuns = 0;
  runtime.docker.diagnosticsSolved = new Set();
  runtime.docker.nextContainerId = 1;
  runtime.docker.nextAutoName = 1;
  runtime.docker.currentContext = "host";
  runtime.docker.currentContainer = null;
  runtime.docker.currentPath = "/";

  clearTerminal();
  seedTerminal();
  refreshTerminalPrompt();
  renderAll();
  terminalInputEl.value = "";
  terminalInputEl.focus();
}

terminalFormEl.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = terminalInputEl.value;
  const normalized = normalizeCommand(value);
  if (!normalized) return;

  runtime.history.push(normalized);
  runtime.historyIndex = runtime.history.length;
  submitCommand(normalized);
  terminalInputEl.value = "";
});

terminalInputEl.addEventListener("keydown", (event) => {
  if (event.key === "ArrowUp") {
    event.preventDefault();
    if (runtime.historyIndex > 0) {
      runtime.historyIndex -= 1;
      terminalInputEl.value = runtime.history[runtime.historyIndex];
    }
  }

  if (event.key === "ArrowDown") {
    event.preventDefault();
    if (runtime.historyIndex < runtime.history.length - 1) {
      runtime.historyIndex += 1;
      terminalInputEl.value = runtime.history[runtime.historyIndex];
    } else {
      runtime.historyIndex = runtime.history.length;
      terminalInputEl.value = "";
    }
  }
});

nextModuleBtn.addEventListener("click", goToNextModule);
checkChallengeBtn.addEventListener("click", checkActiveChallenge);
resetProgressBtn.addEventListener("click", resetProgress);

toggleSidebarBtn.addEventListener("click", () => {
  appState.ui.sidebarCollapsed = !appState.ui.sidebarCollapsed;
  applySidebarState();
  saveState();
});

showSolutionBtn.addEventListener("click", () => {
  challengeSolutionEl.hidden = !challengeSolutionEl.hidden;
  showSolutionBtn.textContent = challengeSolutionEl.hidden
    ? "Mostrar solución"
    : "Ocultar solución";
});

saveBindHtmlBtn.addEventListener("click", () => {
  const nextContent = bindHtmlEditorEl.value || "";
  runtime.docker.localFiles["./html/index.html"] = nextContent;
  bindLabStatusEl.textContent = "index.html guardado en el entorno simulado.";
  refreshBindPreview();
  createTerminalLine("Archivo local actualizado: ./html/index.html", "term-hint");
  syncProgressAfterLabChange();
});

saveDockerfileBtn.addEventListener("click", () => {
  runtime.docker.localFiles.Dockerfile = dockerfileEditorEl.value || "";
  runtime.docker.lastBuildMessage = "";
  dockerfileLabStatusEl.textContent = "Dockerfile guardado. Ejecuta docker build para validar.";
  createTerminalLine("Dockerfile actualizado en el entorno simulado.", "term-hint");
  syncProgressAfterLabChange();
});

saveContextLabBtn.addEventListener("click", () => {
  runtime.docker.localFiles.Dockerfile = contextDockerfileEditorEl.value || "";
  runtime.docker.localFiles[".dockerignore"] = dockerignoreEditorEl.value || "";
  runtime.docker.lastBuildMessage = "";
  contextLabStatusEl.textContent = "Contexto guardado. Ejecuta docker build para validar COPY.";
  renderContextTree();
  createTerminalLine("Contexto actualizado: Dockerfile + .dockerignore", "term-hint");
  syncProgressAfterLabChange();
});

usePythonTemplateBtn.addEventListener("click", () => {
  pythonDockerfileEditorEl.value = PYTHON_DOCKERFILE_TEMPLATE;
  if (!pythonRequirementsEditorEl.value.trim()) {
    pythonRequirementsEditorEl.value = "requests==2.32.3";
  }
  pythonLabStatusEl.textContent = "Plantilla Python cargada. Guarda los archivos.";
});

savePythonLabBtn.addEventListener("click", () => {
  runtime.docker.localFiles["app.py"] = pythonAppEditorEl.value || "";
  runtime.docker.localFiles["requirements.txt"] = pythonRequirementsEditorEl.value || "";
  runtime.docker.localFiles.Dockerfile = pythonDockerfileEditorEl.value || "";
  runtime.docker.lastBuildMessage = "";
  pythonLabStatusEl.textContent = "Archivos Python guardados. Ejecuta docker build.";
  createTerminalLine("Archivos Python guardados en el entorno simulado.", "term-hint");
  syncProgressAfterLabChange();
});

useComposeWebTemplateBtn.addEventListener("click", () => {
  composeEditorEl.value = COMPOSE_WEB_TEMPLATE;
  composeLabStatusEl.textContent = "Plantilla Compose web cargada.";
});

saveComposeBtn.addEventListener("click", () => {
  runtime.docker.localFiles["docker-compose.yml"] = composeEditorEl.value || "";
  runtime.docker.lastBuildMessage = "";
  composeLabStatusEl.textContent = "Compose guardado. Ejecuta docker compose up -d.";
  createTerminalLine("docker-compose.yml actualizado en el entorno simulado.", "term-hint");
  syncProgressAfterLabChange();
});

useComposeDbTemplateBtn.addEventListener("click", () => {
  composeDbEditorEl.value = COMPOSE_APP_DB_TEMPLATE;
  composeEnvEditorEl.value = COMPOSE_ENV_TEMPLATE;
  composeDbLabStatusEl.textContent = "Plantilla app+db cargada (inicia con DATABASE_HOST=localhost).";
});

saveComposeDbBtn.addEventListener("click", () => {
  const composeContent = composeDbEditorEl.value || "";
  const envContent = composeEnvEditorEl.value || "";
  runtime.docker.localFiles["docker-compose.yml"] = composeContent;
  runtime.docker.localFiles[".env"] = envContent;

  const warnings = analyzeComposeEnvUsage(composeContent, envContent);
  if (warnings.length) {
    runtime.docker.lastBuildMessage = "Guardado con advertencias de entorno.";
    composeDbLabStatusEl.textContent = `Guardado con advertencias (${warnings.length}).`;
    warnings.forEach((warning) => createTerminalLine(`Aviso entorno: ${warning}`, "term-hint"));
  } else {
    runtime.docker.lastBuildMessage = "";
    composeDbLabStatusEl.textContent = "Compose y .env guardados. Ejecuta docker compose up -d.";
  }
  createTerminalLine("Compose app+db y .env guardados en el entorno simulado.", "term-hint");
  syncProgressAfterLabChange();
});

bindHtmlEditorEl.addEventListener("input", () => {
  bindHtmlPreviewEl.srcdoc = bindHtmlEditorEl.value || "";
  bindLabStatusEl.textContent = "Cambios sin guardar.";
});

dockerfileEditorEl.addEventListener("input", () => {
  dockerfileLabStatusEl.textContent = "Cambios sin guardar.";
});

contextDockerfileEditorEl.addEventListener("input", () => {
  contextLabStatusEl.textContent = "Cambios sin guardar.";
});

dockerignoreEditorEl.addEventListener("input", () => {
  contextLabStatusEl.textContent = "Cambios sin guardar.";
});

pythonAppEditorEl.addEventListener("input", () => {
  pythonLabStatusEl.textContent = "Cambios sin guardar.";
});

pythonRequirementsEditorEl.addEventListener("input", () => {
  pythonLabStatusEl.textContent = "Cambios sin guardar.";
});

pythonDockerfileEditorEl.addEventListener("input", () => {
  pythonLabStatusEl.textContent = "Cambios sin guardar.";
});

composeEditorEl.addEventListener("input", () => {
  composeLabStatusEl.textContent = "Cambios sin guardar.";
});

composeDbEditorEl.addEventListener("input", () => {
  composeDbLabStatusEl.textContent = "Cambios sin guardar.";
});

composeEnvEditorEl.addEventListener("input", () => {
  composeDbLabStatusEl.textContent = "Cambios sin guardar.";
});

window.addEventListener("resize", handleResponsiveSidebar);

seedTerminal();
renderAll();
terminalInputEl.focus();

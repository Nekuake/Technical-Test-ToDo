En este archivo iré escribiendo pautas para el desarrollo y modificaciones respecto a la codebase original.

# 1. Setup

Originalmente, el proyecto nada más incluía un requirements.txt con versiones pineadas. Aunque esta solución es simple para proyectos pequeños, rápidamente se puede hacer insuficiente. Al ver que también se incluye un .python-version, he decidido implementar UV con un pyproject.toml. Además, para poder levantar la solución más rápidamente, se crea un docker-compose.yml. Por esto, la manera de levantar la solución ha cambiado y así lo he reflejado en INSTRUCTIONS.md. Ahora la manera principal es ejecutando *docker compose up*.

# 2. Tooling

Antes de tocar nada del código, he preferido tener una red de seguridad. Se añade pre-commit con ruff (check y format) y pyright, que se ejecutan a través de UV desde la carpeta del backend, de modo que nadie tiene que instalar nada a mano más allá de *uv sync*. También se configura pytest con el TestClient de FastAPI. En este punto todavía no había nada que testear de verdad, así que he dejado los tests para cuando existiese la estructura que iban a cubrir, en lugar de escribir tests que luego tendría que tirar.

# 3. Estructura del backend

Todo el backend vivía en un único main.py. Lo he separado en routers (system para el health check y todos para la API), modelos y un TodoRepository que se encarga del acceso a datos. El main.py queda limpio, sin funciones, solo creando la app y registrando los routers. Los modelos de Pydantic se separan en create, update y read, y los de entrada no aceptan campos que no existan (*extra="forbid"*), porque prefiero que un cliente se equivoque de forma ruidosa a que se ignoren datos en silencio. Los códigos de estado ahora tienen sentido: 201 al crear, 204 al borrar, 404 si el id no existe y 422 si el título viene vacío.

# 4. Postgres

El JSON como almacenamiento no aguanta escrituras concurrentes, y el docker-compose ya tenía un Postgres levantado sin usar. En un primer momento pensé en escribir las queries a mano, pero rápidamente se convierte en código difícil de mantener, así que he optado por SQLAlchemy con psycopg 3. Como *create_all* no es capaz de añadir columnas a una tabla que ya existe, he metido Alembic desde el principio para que cada cambio del esquema sea una migración. La configuración (*DATABASE_URL*) está en app/tools/config.py y el seed se ha movido a backend/scripts/seed_db.py, que solo inserta los datos de todos.json si la tabla está vacía. Los límites de 200 caracteres para el título y 500 para la descripción se aplican tanto en la API como en la propia base de datos, para que no dependan de por dónde entren los datos. Los ids son UUID que genera la propia base de datos, así no dependen de un contador ni se pueden adivinar. Como un UUID no tiene orden, las tareas se ordenan por una columna *created_at*. Si la base de datos se cae, la API responde un 503 en lugar de un error genérico. Los tests usan su propia base de datos, *todolist_test*, que se crea y se borra en cada ejecución.

# 5. Actualizar y borrar tareas

El PATCH establece los valores que se envían en lugar de hacer un toggle. Un toggle parece cómodo, pero si llegan dos peticiones a la vez el resultado depende del orden, mientras que *{"completed": true}* siempre deja la tarea en el mismo estado. Para el borrado he optado por un soft delete con una columna *deleted_at*: la fila no se elimina, simplemente deja de aparecer en la API. Así no se pierde información por un click equivocado.

# 6. Descripciones y favoritos

Se añaden las columnas *description* y *favorite* con una migración nueva y valores por defecto, para que las tareas que ya existían sigan siendo válidas. Favorito es un booleano más que se actualiza con el mismo PATCH, no hacía falta un endpoint aparte. También he añadido un test que lanza 50 creaciones en paralelo y comprueba que acaban siendo exactamente 50 tareas, que era justo lo que el JSON no garantizaba.

# 7. Frontend

Primero, limpieza: el App.tsx duplicaba el markup de TodoForm, TodoList y TodoItem en lugar de usarlos, y la URL de la API estaba escrita a mano. Ahora se lee de *VITE_API_URL* en frontend/.env y los errores se muestran al usuario. Las tareas se cargan solas al abrir la página, así que el botón de "Load Tasks" sobraba. Los iconos son SVG en línea, porque meter una librería entera para cuatro iconos no compensa.

También le he dado varias vueltas a la experiencia de uso, porque la primera versión funcionaba pero se sentía de debug. La tarjeta principal tiene un tamaño fijo y solo hace scroll la lista, para que nada se mueva al añadir o completar tareas. Añadir una tarea es una fila más de la lista, sin menús ni botones extra. En lugar de pedir confirmación al borrar, se muestra un toast con la opción de deshacer, y la petición no se envía hasta pasados 5 segundos. La pega es que si se cierra la página en esos 5 segundos la tarea no se llega a borrar, pero me parece un precio razonable. El título y la descripción se editan haciendo click sobre la tarea. Los cambios se reflejan al momento sin esperar a la API, y si algo falla se vuelve atrás. Las tareas completadas se agrupan al final en una sección desplegable.

# 8. Verificación y README

Para terminar, *npm run build* y *npm run lint* pasan sin errores, y he comprobado que el esquema de OpenAPI en /docs coincide campo a campo con todo.d.ts. El README explica cómo levantar el proyecto con y sin Docker, y lo he probado clonando el repositorio de cero y siguiendo solo esos pasos.

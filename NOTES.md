En este archivo iré escribiendo pautas para el desarrollo y modificaciones respecto a la codebase original.

# 1. Setup

Originalmente, el proyecto nada más incluía un requirements.txt con versiones pineadas. Aunque esta solución es simple para proyectos pequeños, rápidamente se puede hacer insuficiente. Al ver que también se incluye un .python-version, he decidido implementar UV con un pyproject.toml. Además, para poder levantar la solución más rápidamente, se crea un docker-compose.yml. Por esto, la manera de levantar la solución ha cambiado y así lo he reflejado en INSTRUCTIONS.md. Ahora la manera principal es ejecutando *docker compose up*.

# 2. Tooling

Antes de tocar nada del código, he preferido tener una red de seguridad. Se añade pre-commit con ruff (check y format) y pyright, que se ejecutan a través de UV desde la carpeta del backend, de modo que nadie tiene que instalar nada a mano más allá de *uv sync*. También se configura pytest con el TestClient de FastAPI. En este punto todavía no había nada que testear de verdad, así que he dejado los tests para cuando existiese la estructura que iban a cubrir, en lugar de escribir tests que luego tendría que tirar.

# 3. Estructura del backend

Todo el backend vivía en un único main.py. Lo he separado en routers (system para el health check y todos para la API), modelos y un TodoRepository que se encarga del acceso a datos. El main.py queda limpio, sin funciones, solo creando la app y registrando los routers. Los modelos de Pydantic se separan en create, update y read, y los de entrada no aceptan campos que no existan (*extra="forbid"*), porque prefiero que un cliente se equivoque de forma ruidosa a que se ignoren datos en silencio. Los códigos de estado ahora tienen sentido: 201 al crear, 204 al borrar, 404 si el id no existe y 422 si el título viene vacío.

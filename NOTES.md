En este archivo iré escribiendo pautas para el desarrollo y modificaciones respecto a la codebase original.

# 1. Setup

Originalmente, el proyecto nada más incluía un requirements.txt con versiones pineadas. Aunque esta solución es simple para proyectos pequeños, rápidamente se puede hacer insuficiente. Al ver que también se incluye un .python-version, he decidido implementar UV con un pyproject.toml. Además, para poder levantar la solución más rápidamente, se crea un docker-compose.yml. Por esto, la manera de levantar la solución ha cambiado y así lo he reflejado en INSTRUCTIONS.md. Ahora la manera principal es ejecutando *docker compose up*.





# Exactas-Map 🎓

Una aplicación web interactiva diseñada para visualizar y gestionar el plan de estudios y el estado de las materias universitarias, inspirada en FIUBA-Map.

## Características Principales
- **Visualización en Grafo:** Nodos interactivos estructurados por cuatrimestres utilizando `@xyflow/react`.
- **Motor de Correlatividades:** Lógica que detecta automáticamente el estado en cascada de cada materia (Aprobada, Habilitada o Bloqueada).
- **Persistencia de Datos:** El progreso del usuario se guarda automáticamente en el LocalStorage del navegador.

## Stack Tecnológico
- **Frontend:** React + TypeScript + Vite
- **Estilos:** Tailwind CSS
- **Estado:** Context API
- **Datos:** JSON estático puro

## Instalación y Desarrollo Local
Para clonar y correr este proyecto localmente:

1. Clona el repositorio
    ```bash
    git clone https://github.com/Aldair-T/Exactas-Map.git
    
2. Instala las dependencias:
    ```bash
    npm install

3. Inicia el servidor de desarrollo:
    ```bash
    npm run dev

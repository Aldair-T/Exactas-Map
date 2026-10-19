# Exactas-Map 🎓

🚀 **Ver Demo Online: https://exactas-map.vercel.app/**

Una aplicación web interactiva diseñada para visualizar y gestionar el plan de estudios y el estado de las materias universitarias (UBA Exactas), inspirada en FIUBA-Map. Permite a los estudiantes llevar un seguimiento gráfico de su progreso académico con sincronización en la nube.

![Screenshot de Exactas Map](./public/screenshot.png)


## ✨ Características Principales

* **Soporte Multi-Carrera:** Arquitectura escalable que permite alternar dinámicamente entre distintos planes de estudio (ej. Ciencias de la Computación y Ciencias de Datos).
* **Autenticación en la Nube:** Inicio de sesión seguro con Google (Firebase Auth).
* **Persistencia Híbrida (Nube + Local):** 
  * *Modo Logueado:* El progreso se guarda automáticamente en Cloud Firestore.
  * *Modo Invitado:* Permite usar la herramienta sin iniciar sesión, guardando el estado en el `LocalStorage`.
* **Visualización en Grafo:** Nodos interactivos estructurados por cuatrimestres utilizando `@xyflow/react`.
* **Motor de Correlatividades:** Lógica en cascada que detecta y actualiza automáticamente el estado de cada materia (Aprobada, Habilitada o Bloqueada).
* **Diseño Responsivo y Glassmorphism:** Interfaz adaptada para celulares con widgets colapsables y estilos modernos construidos con Tailwind CSS.

## 🛠️ Stack Tecnológico

* **Frontend:** React + TypeScript
* **Herramientas:** Vite
* **Estilos:** Tailwind CSS
* **Estado:** Context API
* **Backend as a Service:** Firebase (Auth & Firestore)
* **Visualización:** React Flow (`@xyflow/react`)
* **Base de Datos Académica:** Archivos JSON estáticos puros.

## 💻 Instalación y Desarrollo Local

Para clonar y correr este proyecto en tu máquina local:

1. **Clona el repositorio:**
   ```bash
   git clone https://github.com/Aldair-T/Exactas-Map.git
   ```

2. **Instala las dependencias:**
   ```bash
   cd Exactas-Map
   npm install
   ```

3. **Configura las Variables de Entorno:**
   Crea un archivo `.env` en la raíz del proyecto y agrega tus credenciales de Firebase:
   ```env
   VITE_FIREBASE_API_KEY="tu_api_key"
   VITE_FIREBASE_AUTH_DOMAIN="tu_auth_domain"
   VITE_FIREBASE_PROJECT_ID="tu_project_id"
   VITE_FIREBASE_STORAGE_BUCKET="tu_storage_bucket"
   VITE_FIREBASE_MESSAGING_SENDER_ID="tu_sender_id"
   VITE_FIREBASE_APP_ID="tu_app_id"
   ```

4. **Inicia el servidor de desarrollo:**
   ```bash
   npm run dev
   ```

## 🤝 Cómo Contribuir (¡Agrega tu carrera!)

Este proyecto es Open Source. La base de datos se alimenta de archivos JSON estáticos, lo que hace muy fácil sumar nuevos planes de estudio.

¿Falta tu carrera (Física, Química, Biología, etc.)? ¡Podés sumarla fácilmente! 
Solo tenés que crear la estructura en el archivo `src/data/materias.json` siguiendo el formato existente y enviar un **Pull Request**.
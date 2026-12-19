# SIGEST

Aplicación web (Vue 3 + Vite) para la gestión de trabajos de grado.

## Repositorio

El código fuente de este trabajo está en un repositorio público de GitHub, desde donde se puede clonar y replicar:

**https://github.com/javh2602/sigest**

## Requisitos

| Herramienta | Versión |
| --- | --- |
| Node.js | 22.x (probado con 22.21.1); mínimo 20.19+ |
| npm | 10.x |
| Vue | 3.5.17 |
| Vite | 7.0.1 |
| PrimeVue | 4.3.6 |

Vue, Vite y PrimeVue se instalan solos con `npm install`; no hay que instalarlos aparte.

## Pasos para clonar y ejecutar

1. Clonar el repositorio:

   ```bash
   git clone https://github.com/javh2602/sigest.git
   cd sigest
   ```

2. Instalar dependencias:

   ```bash
   npm install
   ```

3. Crear el archivo de variables de entorno copiando el ejemplo:

   ```bash
   cp .env.example .env
   ```

   Luego completar en `.env` las claves de Firebase, Supabase y Cloudinary.

4. Levantar el servidor de desarrollo:

   ```bash
   npm run dev
   ```

   Abrir la dirección que muestra la terminal (normalmente http://localhost:5173).

## Otros comandos

| Comando | Qué hace |
| --- | --- |
| `npm run build` | Genera la versión de producción en `dist/` |
| `npm run preview` | Sirve localmente la versión generada por `build` |

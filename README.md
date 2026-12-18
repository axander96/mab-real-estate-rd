# MAB REAL ESTATE RD

Sitio inmobiliario desarrollado con React, TypeScript y Vite. En producción utiliza Cloudflare Pages Functions, D1 y R2.

## Requisitos

- Node.js 20 o posterior
- npm

## Desarrollo

Instala las dependencias e inicia Vite para revisar la interfaz con contenido de ejemplo:

```bash
npm install
npm run dev
```

Para ejecutar Pages Functions con la base de datos local, aplica primero las migraciones locales y luego inicia el entorno de Pages:

```bash
npm run db:migrate:local
npm run dev:pages
```

Valida los tipos y genera una compilación de producción con:

```bash
npm run build
```

## Funcionalidades

- Catálogo público de propiedades, perfiles de asesores y páginas informativas.
- Panel para administrar propiedades, asesores, consultas y contenido del sitio.
- Acceso de asesores a las propiedades y consultas que tienen asignadas.
- Estado de propiedad vendida y consultas con indicador de lectura.
- Sitemap, `robots.txt` y metadatos específicos para las páginas públicas.

## Despliegue

El proyecto está preparado para Cloudflare Pages. La configuración de compilación usa `npm run build` y el directorio de salida `dist`.

Cloudflare debe tener configurados los bindings de D1 y R2 definidos en `wrangler.jsonc`, así como la autenticación para las áreas administrativas. Configura los valores requeridos por el servidor desde los ajustes del proyecto; no guardes credenciales ni valores secretos en el repositorio ni en variables con prefijo `VITE_`.

Antes de publicar cambios de esquema, aplica las migraciones remotas con:

```bash
npm run db:migrate:remote
```

Las imágenes y los datos de propiedades deben cargarse únicamente con autorización para su uso.

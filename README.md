# MAB REAL ESTATE RD

Sitio web inmobiliario en React, TypeScript y Vite. El diseño usa la identidad azul y dorada indicada para MAB REAL ESTATE RD y prepara una experiencia pública responsive.

## Ejecutar localmente

Requiere Node.js 20 o posterior.

```bash
npm install
npm run dev
```

Para validar la compilación:

```bash
npm run build
npm run preview
```

## Estado actual

Durante el desarrollo local se muestran fichas de propiedades y cinco perfiles de asesores ficticios para revisar el catálogo, los perfiles, las amenidades, los filtros y las páginas individuales. Cada ficha de propiedad incluye una galería de cinco imágenes. El código de producción oculta todas estas fichas y perfiles; el catálogo quedará vacío hasta conectar una fuente de datos con inmuebles verificados y autorizados.

El panel administrativo todavía no permite publicar inmuebles ni cargar imágenes: la publicación persistente requiere implementar el backend, autenticación y almacenamiento indicados abajo. Los formularios preparan un mensaje para WhatsApp y solo lo comparten si la persona confirma el envío en esa aplicación; el sitio no almacena solicitudes.

El logotipo entregado por la clienta está integrado en la cabecera y configurado como favicon. Las imágenes decorativas se sirven desde Unsplash; el aviso y la política de cookies explican esta conexión externa. No hay analítica ni publicidad configuradas.

Las páginas de privacidad, términos y cookies están disponibles desde el pie de página. Conviene revisar que reflejen las prácticas finales de tratamiento de datos antes de activar almacenamiento de solicitudes o nuevas herramientas.

## Panel administrativo

`/admin` informa que el área privada requiere configuración de autenticación y permisos. No hay inicio de sesión ni conexión a un backend.

## Configuración pendiente antes de producción

- Incorporar el logotipo y fotografías de propiedad con autorización.
- Añadir inmuebles verificados y autorizados mediante el panel administrativo.
- Implementar el API privado y autenticación con roles en Cloudflare Workers.
- Configurar Cloudflare D1 para datos y R2 para imágenes, junto con migraciones y controles de acceso.
- Conectar los formularios a un endpoint seguro y probar el manejo y almacenamiento de solicitudes.
- Implementar reglas de validación, permisos, gestión de imágenes y auditoría en el servidor.
- Confirmar que las políticas reflejen los procesos reales y obtener revisión legal local.
- Añadir metadatos dinámicos por propiedad y generar sitemap/robots para contenido publicado.
- Configurar variables de entorno y probar el despliegue en un entorno de staging.

No se han configurado credenciales, despliegue, DNS ni servicios de producción. El archivo `public/_redirects` habilita rutas de aplicación en una futura publicación de Cloudflare Pages.

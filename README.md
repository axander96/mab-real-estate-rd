# MAB REAL ESTATE RD

Sitio inmobiliario en React, TypeScript y Vite, preparado para publicarse en Cloudflare Pages con Pages Functions, D1 y R2.

## Desarrollo local

Requiere Node.js 20 o posterior.

```bash
npm install
npm run dev
```

El servidor Vite muestra contenido ficticio de ejemplo para revisar el diseño. Para probar Pages Functions y D1 localmente:

```bash
npm run build
npm run db:migrate:local
npx wrangler pages dev dist
```

`npm run build` valida el frontend y el código TypeScript de Pages Functions. `npm run deploy:pages` compila y publica el contenido al proyecto Pages configurado.

## Panel administrativo

`/admin` permite crear, editar, publicar y eliminar fichas de propiedades. Los borradores no aparecen en el sitio público. El formulario admite imágenes subidas a R2, galerías, amenidades, precio y datos de contacto del asesor asignado.

Las rutas de escritura bajo `/api/admin/*` verifican el JWT firmado de Cloudflare Access; no confían únicamente en encabezados o en la protección visual del panel. En Cloudflare Access se debe crear una aplicación con políticas que permitan únicamente al equipo autorizado llegar a `/admin*` y `/api/admin/*`. El catálogo público solo devuelve inmuebles publicados.

Las fotos de ejemplo y los perfiles ficticios se usan únicamente en desarrollo. En producción, el catálogo se alimenta desde D1 y comienza vacío; no hay inventario real cargado.

## Cloudflare

La configuración de Pages Functions, el binding D1, el binding R2 y las migraciones están en `wrangler.jsonc`, `functions/` y `migrations/`.

Antes de publicar:

1. Habilitar R2 en el panel de Cloudflare y crear el bucket `mab-property-images`.
2. Desde Cloudflare Dashboard, crear un proyecto Pages nuevo mediante **Import an existing Git repository** y conectar `axander96/mab-real-estate-rd`. No crear primero un proyecto Direct Upload: Cloudflare no permite convertirlo luego a Git integration. Usar `npm run build` como comando de compilación, `dist` como directorio de salida y `main` como rama de producción. Consulta la [guía de integración con GitHub](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/).
3. Configurar la aplicación de Cloudflare Access para las rutas `/admin*` y `/api/admin/*`, restringida a los correos autorizados.
4. En los ajustes de Pages, definir `CF_ACCESS_TEAM_DOMAIN` (por ejemplo, el dominio de equipo `*.cloudflareaccess.com`) y `CF_ACCESS_AUD` con el Audience Tag de la aplicación de Access.
5. Aplicar el esquema en la base remota con `npm run db:migrate:remote` y publicar.

Las variables de Access son de servidor y no deben llevar prefijo `VITE_`. La administración y publicación quedan bloqueadas hasta tener configurados Access y R2.

## Consideraciones

- Los formularios de contacto preparan un mensaje para correo o WhatsApp; el sitio no almacena solicitudes.
- Las imágenes decorativas se sirven desde Unsplash. Revisar la política de cookies y privacidad antes de agregar analítica o almacenamiento de solicitudes.
- No cargar datos ni fotografías de propiedades sin verificar su autorización.

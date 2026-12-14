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

`/admin` es un panel independiente del encabezado y pie del sitio público. Incluye un dashboard, gestión de propiedades, bandeja de contactos, gestión de asesores y edición de contenido del sitio: portada, contacto, historia, misión, visión, valores, servicios y categorías del catálogo.

El administrador puede gestionar todas las propiedades, cuentas de asesores y contenido editable. Puede fijar hasta seis propiedades publicadas en la página de inicio; los espacios restantes se completan automáticamente con las propiedades publicadas más recientes, que se renuevan al agregarse nuevas. Los asesores solo pueden crear, publicar, editar y eliminar propiedades asignadas a su propio correo; los permisos se verifican en el servidor y no dependen de la navegación visible en el panel. Tanto administradores como asesores pueden marcar como vendidas las propiedades publicadas que les corresponden y volver a marcarlas disponibles; permanecen en el catálogo con una etiqueta centrada sobre la imagen principal. Las fotos se guardan en R2 y los borradores no aparecen en el catálogo público.

Los formularios de contacto y de consulta de propiedades guardan en D1 los datos enviados después de que la persona autoriza su uso para responder a la solicitud. La bandeja `/admin/contacts` y sus endpoints solo son accesibles para administradores; desde allí pueden revisar y eliminar consultas.

En “Enlaces bancarios”, el administrador configura una sola vez los enlaces HTTPS a las calculadoras de préstamos. Se comparten en todas las propiedades y solo se muestran los botones de los bancos que tengan un enlace configurado; los asesores no pueden modificarlos.

En propiedades, perfiles de asesores y categorías del catálogo se pueden subir fotos JPG, PNG o WebP (máximo 10 MB) y reutilizar imágenes existentes del sitio. La descripción de cada propiedad admite títulos con `##`, negritas con `**texto**` y listas con `- elemento`; el editor muestra una vista previa del formato.

Los enlaces a Instagram, Facebook, TikTok y LinkedIn se configuran en “Datos de la empresa”. Cada enlace es opcional; las redes sin URL no muestran su icono en el contacto ni en el pie del sitio.

Las rutas bajo `/api/admin/*` verifican el JWT firmado de Cloudflare Access y el rol activo del correo en D1. No confían únicamente en encabezados o en la protección visual del panel. La migración `0003_admin_roles_content.sql` crea la tabla de usuarios, asigna el correo `America@mabrealestaterd.com` como administrador inicial y registra el contenido editable. La migración `0004_leads.sql` crea la tabla para las consultas de los formularios, `0005_property_publish_date.sql` registra la fecha de publicación de los inmuebles, `0006_mortgage_bank_links.sql` almacena los enlaces bancarios globales, `0007_primary_admin_email.sql` actualiza el correo de inicio de sesión del administrador principal y `0008_lead_read_receipts.sql` almacena el estado de lectura por usuario.

Cloudflare Access debe verificar el correo con One-time PIN para `/admin*` y `/api/admin/*` y dejar que los usuarios completen esa verificación. Access autentica la identidad; el servidor concede permisos y datos del panel únicamente a las cuentas activas de `team_members`. Los administradores pueden consultar todos los formularios; cada asesor solo ve consultas de propiedades asignadas a su cuenta y no puede eliminarlas. El estado leído de las consultas se guarda por cuenta; al cargar mensajes en la bandeja se marcan como leídos y el contador se actualiza cada cinco segundos sin recargar la página. Un correo no registrado puede llegar a la pantalla de acceso, pero no puede obtener datos ni ejecutar operaciones administrativas. Crear o suspender un asesor desde el panel actualiza su permiso de aplicación inmediatamente, sin mantener una lista paralela de correos en la política de Access. El catálogo público solo devuelve inmuebles publicados y asesores activos.

Las fotos de ejemplo y los perfiles ficticios se usan únicamente en desarrollo. En producción, el catálogo se alimenta desde D1 y comienza vacío; no hay inventario real cargado.

## Cloudflare

La configuración de Pages Functions, el binding D1, el binding R2 y las migraciones están en `wrangler.jsonc`, `functions/` y `migrations/`.

Antes de publicar:

1. Habilitar R2 en el panel de Cloudflare y crear el bucket `mab-property-images`.
2. Desde Cloudflare Dashboard, crear un proyecto Pages nuevo mediante **Import an existing Git repository** y conectar `axander96/mab-real-estate-rd`. No crear primero un proyecto Direct Upload: Cloudflare no permite convertirlo luego a Git integration. Usar `npm run build` como comando de compilación, `dist` como directorio de salida y `main` como rama de producción. Consulta la [guía de integración con GitHub](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/).
3. Configurar la aplicación de Cloudflare Access con One-time PIN para las rutas `/admin*` y `/api/admin/*`. Permitir completar la verificación de correo; el rol de D1 es el control de autorización y bloquea todo correo que no esté activo en el panel.
4. En los ajustes de Pages, definir `CF_ACCESS_TEAM_DOMAIN` (por ejemplo, el dominio de equipo `*.cloudflareaccess.com`) y `CF_ACCESS_AUD` con el Audience Tag de la aplicación de Access.
5. Aplicar el esquema en la base remota con `npm run db:migrate:remote` y publicar.

Las variables de Access son de servidor y no deben llevar prefijo `VITE_`. La administración y publicación quedan bloqueadas hasta tener configurados Access y R2.

## Consideraciones

- Los datos de los formularios se almacenan para atender la solicitud y solo el personal administrador autorizado puede verlos. La política de privacidad explica su uso y conservación.
- Las imágenes decorativas se sirven desde Unsplash. Google Tag Manager (`GTM-TNT5FP7G`) y Google Analytics solo se cargan después de aceptar la analítica en el aviso; si se rechaza, el contenedor no se carga. Mantener las políticas de cookies y privacidad alineadas con esta configuración.
- Los mensajes de WhatsApp de las fichas incluyen el enlace público de la propiedad; Cloudflare Pages entrega metadatos Open Graph para mostrar su imagen y título. Las demás páginas comparten el logotipo de MAB en la vista previa.
- El sitemap incluye las páginas públicas, propiedades publicadas y perfiles de asesores activos; cada ruta pública entrega su propio canonical y metadatos para buscadores.
- No cargar datos ni fotografías de propiedades sin verificar su autorización.

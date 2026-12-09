# FRANDOR DENIM Robot — primera etapa

Este servicio separado aloja una agenda compartida, archivos de medios y una tarea programada. Conserva la app en GitHub Pages y Firebase en Spark. El robot autentica a cada persona con Firebase Authentication y verifica `frandor_access/{UID}` usando la sesión del usuario; no se publica una contraseña de servicio dentro del sitio.

## Alcance incluido

- API protegida para listar, crear, editar y cancelar publicaciones aún no publicadas.
- Archivos de foto/video en R2, con límite de carga de 25 MB en esta versión.
- Copia del stock sincronizado desde la app a D1.
- Tarea programada cada minuto que selecciona contenido vencido en Producción.
- Respaldo diario a las 12:00 de Buenos Aires: si no hay publicaciones previstas ese día, elige una publicación aprobada para repetir, evitando la repetición dos veces en el mismo día.
- Incluye conector inicial para publicaciones de Instagram en feed (imagen) y Reels (video), una vez configuradas las credenciales oficiales.
- No intenta publicar un producto pausado para venta, fuera de publicidad/tienda online o sin stock vendible.

## Importante: conectores sociales todavía pendientes

El conector inicial de Instagram está implementado para publicaciones del feed con fotos y Reels con videos, pero queda inactivo hasta guardar sus credenciales oficiales y cambiar el bloqueo `ENABLE_INSTAGRAM_PUBLISHING` a `true`. TikTok requiere una app de desarrollador, el scope `video.publish` aprobado y su flujo de transferencia de medios; no está activo todavía. El Estado de WhatsApp no se publica mediante la API oficial de WhatsApp Business disponible para este flujo. La tienda virtual tampoco se puede sincronizar hasta identificar su plataforma/API. La app mostrará el resultado como “esperando conexión”; no marcará contenido como publicado falsamente.

## Despliegue

Requiere una cuenta gratuita de Cloudflare, Node.js/npm instalados en la computadora y conexión a Internet. No se requiere dominio propio para empezar; Cloudflare entrega una dirección `workers.dev`. En el plan gratuito, Cloudflare publica límites técnicos, como 100.000 solicitudes diarias y 10 ms de CPU por ejecución de Cron; el número de publicaciones que cabe depende del trabajo realizado y también de las cuotas de cada red. Un dominio propio mejora la dirección, pero no aumenta las cuotas ni sustituye una actualización del plan. Revise el uso en Cloudflare antes de ampliar el volumen.

1. En Cloudflare, inicie sesión con Wrangler desde la terminal: `npx wrangler login`.
2. Abra una terminal dentro de esta carpeta (`robot-cloudflare`) y cree la base: `npx wrangler d1 create frandor-robot`.
3. Copie el `database_id` que Cloudflare devuelve y sustituya `REPLACE_WITH_D1_DATABASE_ID` en `wrangler.toml`.
4. Cree el bucket: `npx wrangler r2 bucket create frandor-robot-media`.
5. Aplique la estructura: `npx wrangler d1 migrations apply frandor-robot --remote`.
6. Guarde la API key pública del proyecto Firebase como secreto: `npx wrangler secret put FIREBASE_API_KEY`. Use la misma `apiKey` de la app; no use la contraseña de nadie.
7. Publique: `npx wrangler deploy`.
8. Copie la dirección `https://…workers.dev` que Wrangler muestra. En la app, abra **Marketing**, péguela en “Dirección del robot” y elija **Guardar conexión**.
9. Para habilitar Instagram, guarde las credenciales en la terminal con `npx wrangler secret put INSTAGRAM_ACCESS_TOKEN` y `npx wrangler secret put INSTAGRAM_ACCOUNT_ID`, y publique otra vez con `npx wrangler deploy`. El token debe ser de una cuenta profesional autorizada para publicar por Instagram API.
10. Elija el ambiente **Pruebas** para ensayar la agenda y sus cancelaciones. La tarea automática solo procesa **Producción**; las redes no publican el ambiente de pruebas.
11. La publicación permanece bloqueada inicialmente (`ENABLE_INSTAGRAM_PUBLISHING = "false"`). Después de confirmar permisos, token, una publicación de prueba y el stock de Producción, cambie el valor a `true` y vuelva a desplegar. No lo active para ensayos.

## Almacenamiento y sincronización

- La agenda y sus estados viven en la base D1 del robot, separados de los datos del stock en Firebase. La app envía cambios inmediatamente al servicio cuando se guardan.
- El resumen de stock se envía después de una sincronización exitosa con Firebase. Si todavía no configuró la URL del robot, puede guardarla en Marketing y la app enviará el estado actual local que ya fue cargado desde Firebase.
- Medios se guardan en R2. No suba contraseñas, tokens, datos de clientes ni claves privadas al repositorio.
- Cancelar una publicación pendiente la elimina de la agenda y borra su archivo de R2. Si ya salió en una red, la app indica que la eliminación debe hacerse por separado en esa red.
- D1 y R2 deben crearse y enlazarse a este Worker antes del despliegue. No publique `robot-cloudflare` como si fuera una página HTML ni copie sus secretos al repositorio.

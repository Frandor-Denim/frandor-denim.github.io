# FRANDOR DENIM · Gestión de stock y ventas

Aplicación web progresiva para organizar el stock, las ventas y el flujo de producción de una tienda de indumentaria. Está pensada para trabajar con prendas por talle y con más de una tienda o depósito.

**Demostración:** [frandor-denim.github.io](https://frandor-denim.github.io/)

> El sistema está en desarrollo y pruebas. La demostración puede contener datos de ejemplo y no debe utilizarse para cargar información real de clientes.

## Funciones principales

- **Stock por producto, talle y ubicación:** registro de prendas perfectas y con defecto, entradas y consultas por tienda o depósito.
- **Ajustes de stock para propietarios:** reclasificación de prendas defectuosas o retiro de unidades, con observación libre y opcional en el historial.
- **Transferencias:** movimiento de prendas entre ubicaciones con registro en el historial.
- **Ventas minoristas y mayoristas:** selección de productos y cantidades por talle, venta por curva o surtido, descuentos fijos o porcentuales, medios de pago y datos de envío.
- **Edición del pedido antes de finalizar:** ajuste de cantidades por talle, actualización de subtotales y confirmación de venta.
- **Ventas realizadas:** consulta del pedido, cancelación total o parcial con devolución de prendas al stock y registro de cambios de producto.
- **Clientes:** identificación por teléfono e información de compras para facilitar el seguimiento de clientes frecuentes.
- **Cuentas corrientes:** registro de saldos, pagos y cuotas con fechas de vencimiento.
- **Compras de la empresa (pestaña independiente):** registro de telas e insumos por metros o unidades, saldo de materiales por unidad y código/lote, proveedor, fecha, precio unitario, total calculado e historial de compras y análisis comparativo de compras frente a ventas por mes, trimestre, cuatrimestre y año, con variaciones entre períodos y exportación CSV.
- **Producción y lavado:** órdenes de producción, seguimiento de costura, envío y recepción de lavandería, costos y comparación entre proveedores.
- **Copias de seguridad:** exportación e importación de datos en formato JSON.
- **Pausa de temporada:** desactive por separado la venta y la inclusión en publicidad/tienda online; el producto, su stock y su historial se conservan.
- **Agenda de marketing:** programe publicaciones, adjunte medios y marque contenidos aprobados para repetición. La agenda se comparte con el servicio del robot cuando se configura.
- **Robot inicial:** servicio independiente preparado para Cloudflare Workers, D1 y R2; sincroniza el stock y aplica reglas para no divulgar productos pausados o sin stock vendible.
- **Acceso protegido:** el sistema solicita el correo y la contraseña individual de Firebase antes de mostrar las funciones. Solo permite entrar a cuentas cuyo perfil tenga `activo: true` en `frandor_access/{UID}`.
- **Conexión con Firebase:** sincronización de datos con ambientes separados de pruebas y producción.
- **PWA:** interfaz adaptable e instalable en dispositivos compatibles.

## Tecnologías

- HTML, CSS y JavaScript
- Firebase Authentication
- Cloud Firestore
- GitHub Pages
- Web App Manifest y Service Worker

## Publicación y configuración

El sitio está publicado con GitHub Pages. Para ejecutar una copia propia se requiere configurar un proyecto de Firebase, habilitar los proveedores de acceso necesarios, revisar las reglas de Firestore y utilizar la configuración de la aplicación web correspondiente. La sincronización con Firebase depende de esa configuración y de los permisos del usuario.

La configuración web de Firebase que aparece en el cliente identifica el proyecto, pero no reemplaza las reglas de seguridad. No se deben publicar contraseñas, claves de cuenta de servicio ni datos personales reales.

El botón **Ajustar stock** se muestra a los perfiles cuyo documento `frandor_access/{UID}` tenga el campo `rol` con el valor `owner`. Las reglas de Firestore limitan las colecciones sincronizadas a usuarios con `activo: true`; los permisos por función y por tienda todavía no están separados. No cree cuentas de empleados con acceso activo hasta configurar esos permisos. Cada persona debe usar su propia cuenta de Firebase Authentication; no comparta contraseñas ni use una clave común.

## Privacidad y datos

- Use datos ficticios para demostraciones y pruebas.
- No incluya información de clientes, contraseñas ni credenciales privadas en el repositorio.
- Antes de operar con datos reales, revise las reglas de Firestore, los permisos de acceso, las copias de seguridad y la separación entre pruebas y producción.
- La pantalla de acceso bloquea el uso normal del sitio y Firestore aplica reglas a la nube. Los datos guardados en el almacenamiento local del navegador no están cifrados; proteja el dispositivo, cierre sesión cuando termine y no deje el navegador desbloqueado.

## Alcance actual

La agenda de marketing y la base inicial del robot están incluidas. El conector de Instagram para fotos del feed y Reels está preparado, pero necesita credenciales oficiales; TikTok aún requiere el conector, autorización de la app y alcance aprobado. Un dominio propio mejora la dirección y no aumenta las cuotas del plan gratuito. El Estado de WhatsApp no se incluye porque no está disponible en esta configuración de la API oficial. La sincronización automática con la tienda virtual requiere confirmar la plataforma y su API. El despliegue del robot se hace por separado; consulte `robot-cloudflare/README.md`.

## Autoría

Proyecto de gestión desarrollado para **FRANDOR DENIM**, con foco en adaptar el flujo digital a las operaciones cotidianas de una tienda de indumentaria.

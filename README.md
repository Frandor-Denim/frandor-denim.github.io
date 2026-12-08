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
- **Producción y lavado:** órdenes de producción, seguimiento de costura, envío y recepción de lavandería, costos y comparación entre proveedores.
- **Copias de seguridad:** exportación e importación de datos en formato JSON.
- **Conexión con Firebase:** autenticación y sincronización de datos con ambientes separados de pruebas y producción.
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

El botón **Ajustar stock** se muestra a los perfiles cuyo documento `frandor_access/{UID}` tenga el campo `rol` con el valor `owner`. En esta versión, las reglas de Firestore todavía autorizan el acceso general a los datos a cualquier perfil activo; antes de crear cuentas para empleados, hay que implementar y verificar permisos por rol también en el acceso a los datos.

## Privacidad y datos

- Use datos ficticios para demostraciones y pruebas.
- No incluya información de clientes, contraseñas ni credenciales privadas en el repositorio.
- Antes de operar con datos reales, revise las reglas de Firestore, los permisos de acceso, las copias de seguridad y la separación entre pruebas y producción.

## Alcance actual

La aplicación gestiona el stock y los movimientos cargados en el sistema. La publicación automática de productos en una tienda virtual externa y el envío automático de publicaciones a redes sociales requieren integraciones adicionales y no forman parte de esta demostración.

## Autoría

Proyecto de gestión desarrollado para **FRANDOR DENIM**, con foco en adaptar el flujo digital a las operaciones cotidianas de una tienda de indumentaria.

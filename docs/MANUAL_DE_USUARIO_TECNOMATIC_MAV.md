# MANUAL DE USUARIO DEL SISTEMA TECNOMATIC MAV
**Plataforma Integral de Comercio Electrónico y Administración de Dotación y Elementos de Protección Personal (EPP)**

---

## FICHA TÉCNICA DEL SISTEMA
- **Nombre del Software:** Tecnomatic MAV Web Platform
- **Versión:** 2.0.0
- **Tecnologías Base:** React 19, Vite 8, Supabase PostgreSQL, Framer Motion, Bootstrap 5, SweetAlert2.
- **Entorno de Despliegue:** Vercel / Netlify / Servidor Web Local.
- **Ámbito de Aplicación:** Venta en línea, punto de venta (POS), control de inventario Kárdex, gestión logística de pedidos, administración de devoluciones y cotizaciones industriales.

---

## TABLA DE CONTENIDO
1. [Introducción y Objetivos](#1-introducción-y-objetivos)
2. [Matriz de Roles y Niveles de Acceso](#2-matriz-de-roles-y-niveles-de-acceso)
3. [Requisitos del Sistema y Navegadores Compatibles](#3-requisitos-del-sistema-y-navegadores-compatibles)
4. [Módulo 1: Autenticación y Cuentas de Usuario (RF01, RF10)](#4-módulo-1-autenticación-y-cuentas-de-usuario)
5. [Módulo 2: Catálogo de Productos y Filtros Avanzados (RF09, RF12)](#5-módulo-2-catálogo-de-productos-y-filtros-avanzados)
6. [Módulo 3: Carrito de Compras Industrial (RF11, RF12)](#6-módulo-3-carrito-de-compras-industrial)
7. [Módulo 4: Checkout, Facturación y Medios de Pago en Línea (RF04, RF13)](#7-módulo-4-checkout-facturación-y-medios-de-pago-en-línea)
8. [Módulo 5: Historial, Seguimiento de Entregas y Factura PDF (RF06, RF14)](#8-módulo-5-historial-seguimiento-de-entregas-y-factura-pdf)
9. [Módulo 6: Solicitud de Devoluciones por el Cliente (RF07)](#9-módulo-6-solicitud-de-devoluciones-por-el-cliente)
10. [Módulo 7: Panel de Resumen Administrativo (RF08)](#10-módulo-7-panel-de-resumen-administrativo)
11. [Módulo 8: Gestión del Catálogo de Productos - CRUD (RF02)](#11-módulo-8-gestión-del-catálogo-de-productos---crud)
12. [Módulo 9: Gestión de Inventario, Entradas/Salidas y Alertas (RF03, RF15)](#12-módulo-9-gestión-de-inventario-entradassalidas-y-alertas)
13. [Módulo 10: Gestión Logística de Pedidos por el Administrador (RF05, RF14)](#13-módulo-10-gestión-logística-de-pedidos-por-el-administrador)
14. [Módulo 11: Aprobación y Gestión Administrativa de Devoluciones (RF07)](#14-módulo-11-aprobación-y-gestión-administrativa-de-devoluciones)
15. [Módulo 12: Administración de Usuarios y Asignación de Roles (RF10)](#15-módulo-12-administración-de-usuarios-y-asignación-de-roles)
16. [Módulo 13: Panel de Facturación Mostrador / POS (Contador)](#16-módulo-13-panel-de-facturación-mostrador--pos-contador)
17. [Módulo 14: Cotizaciones Institucionales y Atención al Cliente](#17-módulo-14-cotizaciones-institucionales-y-atención-al-cliente)
18. [Preguntas Frecuentes (FAQ) y Solución de Problemas](#18-preguntas-frecuentes-faq-y-solución-de-problemas)

---

## 1. INTRODUCCIÓN Y OBJETIVOS

El sistema **Tecnomatic MAV** ha sido diseñado para centralizar y optimizar todos los procesos comerciales, logísticos y administrativos relacionados con la comercialización de elementos de protección personal (EPP), dotación industrial y vestuario laboral especializado.

### Objetivos Principales:
- Ofrecer a los clientes empresariales e individuales una experiencia de compra ágil, segura y guiada por especificaciones técnicas.
- Garantizar el control estricto del inventario en tiempo real con alertas tempranas para evitar roturas de stock.
- Brindar visibilidad de extremo a extremo en el ciclo de vida de cada orden de compra (desde el pago hasta la entrega).
- Proveer herramientas de auditoría, generación de comprobantes oficiales en PDF y resolución transparente de garantías y devoluciones.

---

## 2. MATRIZ DE ROLES Y NIVELES DE ACCESO

El sistema implementa control de acceso basado en roles (RBAC) con tres perfiles principales y modo visitante:

| Módulo / Funcionalidad | Visitante (Sin sesión) | Cliente (Rol 3) | Contador / Asesor (Rol 2) | Administrador (Rol 1) |
| :--- | :---: | :---: | :---: | :---: |
| **Consultar Catálogo y Filtros** | ✅ Sí | ✅ Sí | ✅ Sí | ✅ Sí |
| **Comparar Productos y Ver Ficha Técnica** | ✅ Sí | ✅ Sí | ✅ Sí | ✅ Sí |
| **Carrito de Compras** | ✅ Sí (temporal) | ✅ Sí | ❌ No | ❌ No |
| **Checkout y Pago en Línea (Mercado Pago / PSE)** | ❌ Requiere Registro | ✅ Sí | ❌ No | ❌ No |
| **Historial "Mis Pedidos" y Tracking** | ❌ No | ✅ Sí | ❌ No | ❌ No |
| **Descarga de Factura Oficial PDF** | ❌ No | ✅ Sí (propias) | ✅ Sí (todas) | ✅ Sí (todas) |
| **Solicitar Devoluciones / Garantías** | ❌ No | ✅ Sí | ❌ No | ❌ No |
| **Panel POS de Facturación Directa** | ❌ No | ❌ No | ✅ Sí | ❌ No |
| **Panel de Resumen con Métricas (KPIs)** | ❌ No | ❌ No | ❌ No | ✅ Sí |
| **CRUD de Productos y Fichas Técnicas** | ❌ No | ❌ No | ❌ No | ✅ Sí |
| **Control de Stock, Kárdex y Movimientos** | ❌ No | ❌ No | ❌ No | ✅ Sí |
| **Gestión y Cambio de Estado de Pedidos** | ❌ No | ❌ No | ❌ No | ✅ Sí |
| **Aprobar / Rechazar Devoluciones** | ❌ No | ❌ No | ❌ No | ✅ Sí |
| **Administración de Usuarios y Roles** | ❌ No | ❌ No | ❌ No | ✅ Sí |

---

## 3. REQUISITOS DEL SISTEMA Y NAVEGADORES COMPATIBLES

### Requisitos de Hardware y Conectividad:
- **Dispositivos:** Computadores de escritorio, laptops, tablets o smartphones.
- **Resolución Mínima Recomendada:** 360 x 640 px (móvil) / 1366 x 768 px (pantalla completa).
- **Conexión a Internet:** Banda ancha o red 4G/5G estable (velocidad mínima: 2 Mbps).

### Navegadores Compatibles:
- Google Chrome (versión 110 o superior) - *Recomendado*.
- Microsoft Edge (versión 110 o superior).
- Mozilla Firefox (versión 115 o superior).
- Safari (versión 16 o superior).

> [!NOTE]
> Para la generación y descarga de comprobantes en PDF (RF14), asegúrese de permitir las **ventanas emergentes (pop-ups)** en el navegador para el dominio del sistema.

---

## 4. MÓDULO 1: AUTENTICACIÓN Y CUENTAS DE USUARIO

### 4.1 Registro de Nuevos Clientes
1. En la barra de navegación superior, haga clic en el botón **Ingresar**.
2. En la pantalla de inicio de sesión, haga clic en el enlace inferior **Regístrate aquí**.
3. Complete los campos del formulario de registro:
   - **Nombres y Apellidos:** Nombre completo del titular.
   - **Correo Electrónico:** Correo válido (servirá como identificador único).
   - **Contraseña:** Mínimo 6 caracteres alfanuméricos.
   - **Teléfono de Contacto:** Número celular para confirmación de envíos.
   - **Ciudad y Dirección:** Ubicación predeterminada para despachos.
4. Presione el botón **Crear mi Cuenta**. El sistema validará que el correo no se encuentre registrado previamente y lo autenticará de forma automática.

### 4.2 Inicio de Sesión (RF01)
1. Presione el botón **Ingresar** en la barra superior.
2. Escriba su **Correo Electrónico** y **Contraseña**.
3. Puede hacer clic en el icono del ojo (`bi-eye`) para visualizar u ocultar la contraseña digitada.
4. Presione **Ingresar a mi cuenta**.
5. El sistema detectará su rol y cargará dinámicamente las opciones correspondientes en la barra de navegación:
   - **Administrador:** Verá pestañas de *Pedidos*, *Catálogo CRUD*, *Inventario & Stock*, *Usuarios* y *Devoluciones*.
   - **Contador:** Verá la pestaña de *Facturación (POS)*.
   - **Cliente:** Verá *Catálogo EPP*, *Carrito* y *Mis Pedidos*.

### 4.3 Recuperación de Contraseña
1. En la pantalla de Login, presione **¿Olvidaste tu contraseña?**.
2. Ingrese su correo registrado y haga clic en **Enviar Código**.
3. Ingrese el código de 6 dígitos recibido e introduzca su nueva contraseña.
4. Presione **Actualizar Contraseña**.

### 4.4 Cierre de Sesión
Haga clic en el botón rojo **Salir** ubicado en la esquina superior derecha del menú de usuario para finalizar la sesión de manera segura.

---

## 5. MÓDULO 2: CATÁLOGO DE PRODUCTOS Y FILTROS AVANZADOS (RF09, RF12)

El catálogo ofrece al usuario una visualización exhaustiva de todos los artículos de dotación y protección activos.

### 5.1 Búsqueda y Filtros en Tiempo Real (RF09)
En la parte superior de la vista de Catálogo dispondrá de múltiples mecanismos de filtrado combinables:
1. **Buscador de Texto:** Permite encontrar productos por nombre o palabras clave (ej: *"calzado"*, *"dieléctrico"*, *"nitrilo"*).
2. **Selector de Categorías:** Botones en forma de pastilla (*Todas*, *Protección Cabeza*, *Calzado*, *Guantes*, *Ropa de Trabajo*, etc.).
3. **Solo Disponibles:** Filtra instantáneamente aquellos productos que cuentan con unidades en inventario (`Stock > 0`).
4. **Filtro por Rango de Precios:** Ingrese el valor mínimo y máximo deseado en pesos colombianos ($ COP).
5. **Filtros Técnicos Especializados:**
   - **Marca:** 3M, Steelpro, Croydon, Tecnomatic, etc.
   - **Material:** Cuero, Policarbonato, Nitrilo, Kevlar, Algodón retardante, etc.
   - **Nivel de Protección:** Dieléctrico 18kV, ANSI Z87.1, N95, EN 388, etc.
6. **Ordenamiento:** Relevancia, Precio de menor a mayor, o Precio de mayor a menor.
7. **Favoritos:** Presione el icono del corazón en cualquier tarjeta para guardarlo en su lista personal de favoritos.

### 5.2 Ficha Técnica, Variantes y Vista Rápida (RF12)
1. En cualquier tarjeta de producto, haga clic en el botón **Vista Rápida**.
2. Se desplegará una ventana emergente detallada con:
   - Galería de fotografías ampliadas del producto.
   - Indicador de stock real en bodega.
   - Ficha técnica de homologación y certificaciones.
   - Botón **Guía y recomendación de talla** con tabla de equivalencias corporales en centímetros.
   - **Selector de Combinación de Color y Talla (RF12):** Permite elegir el color deseado y la talla requerida (S, M, L, XL, o números de calzado). El sistema verifica el stock por combinación. Si una combinación está agotada, el botón se bloquea para evitar órdenes sin existencias.
   - Sección de **Reseñas verificadas** de compradores anteriores.
   - Enlace directo para compartir el producto a través de WhatsApp.

### 5.3 Comparador de Productos
1. En la tarjeta de cualquier producto, haga clic en el botón **Comparar**.
2. Puede seleccionar hasta 3 artículos simultáneamente.
3. Al hacer clic en **Comparar (N)** en la barra superior de filtros, se abrirá una tabla comparativa con especificaciones lado a lado: Precio, Categoría, Marca, Material, Nivel de Protección y Stock disponible.

---

## 6. MÓDULO 3: CARRITO DE COMPRAS INDUSTRIAL (RF11, RF12)

El carrito de compras permite preparar el pedido garantizando que nunca se sobrepase el inventario disponible.

### 6.1 Agregar Productos al Carrito
- En la tarjeta del producto, seleccione la talla deseada y presione **Añadir al Carrito**.
- **Control de existencias (RF11):** Si el producto tiene stock en cero, el botón mostrará **Agotado** y no permitirá la adición. Si intenta agregar más unidades de las disponibles en bodega, el sistema emitirá una notificación de advertencia: *"Límite de Stock Alcanzado"*.

### 6.2 Gestión de Ítems en el Carrito
1. Acceda al carrito haciendo clic en el icono `bi-cart3` en la barra superior.
2. **Modificar Cantidad:** Utilice los controles numéricos para aumentar o disminuir unidades. El sistema recalcula en tiempo real el total y bloquea cualquier incremento que exceda el stock físico.
3. **Eliminar Artículo:** Presione el botón del basurero rojo en la fila del artículo respectivo.
4. **Vaciar Carrito:** Utilice el botón superior **Vaciar Carrito** si desea reiniciar su selección.

### 6.3 Aplicación de Cupones de Descuento
1. En el recuadro lateral del carrito, ingrese el código promocional (por ejemplo: `PROMO10`, `BIENVENIDA`).
2. Presione **Aplicar**.
3. El sistema validará que el cupón esté activo y que el monto de su compra cumpla con el valor mínimo requerido. Al aprobarse, se restará el descuento porcentual o valor fijo del subtotal antes de impuestos.

---

## 7. MÓDULO 4: CHECKOUT, FACTURACIÓN Y MEDIOS DE PAGO EN LÍNEA (RF04, RF13)

### 7.1 Formulario de Facturación y Envío (RF04)
Para confirmar la compra, el cliente debe diligenciar o verificar sus datos en el formulario de la derecha:
- **Nombre Completo:** Nombre de la persona natural o razón social de la empresa.
- **Cédula / NIT:** Número de identificación tributaria para la emisión del comprobante.
- **Correo Electrónico:** Dirección donde se enviará el recibo de compra.
- **Teléfono:** Celular de contacto para coordinación con la transportadora.
- **Dirección de Envío:** Calle, carrera, número, bodega, planta o torre.
- **Ciudad / Municipio:** Ciudad de destino para el despacho.

### 7.2 Selección del Método de Pago (RF13)
El cliente cuenta con dos opciones seguras:

#### Opción A: Pasarela Mercado Pago
- Permite pagar con Tarjetas de Crédito (Visa, Mastercard, American Express), Tarjeta Débito y saldo de Mercado Pago.
- Cuenta con validación anti-fraude inmediata y confirmación automática.

#### Opción B: PSE (Pagos Seguros en Línea)
- Permite debitar fondos directamente de cuentas de ahorros o corrientes de bancos colombianos.
- Seleccione su entidad financiera (Bancolombia, Banco de Bogotá, Davivienda, BBVA, etc.) y defina el tipo de cliente (Persona Natural o Persona Jurídica).

### 7.3 Finalización y Registro del Pedido
1. Presione el botón **Confirmar y Pagar Pedido**.
2. El sistema registrará la orden en la base de datos Supabase con estado **Pendiente**, generará el consecutivo de factura único, creará el registro de seguimiento logístico, descontará las existencias en tiempo real y vaciará el carrito.
3. Una alerta de éxito confirmará el número de pedido asignado y le dará la opción de ir a **Ver mis pedidos**.

---

## 8. MÓDULO 5: HISTORIAL, SEGUIMIENTO DE ENTREGAS Y FACTURA PDF (RF06, RF14)

### 8.1 Consulta del Historial de Compras (RF06)
1. Inicie sesión como cliente y presione **Mis Pedidos** en el menú superior.
2. Se presentará una tabla con todos los pedidos realizados:
   - **Pedido #:** Consecutivo único asignado.
   - **Fecha:** Día y hora de realización de la compra.
   - **Artículos:** Resumen de productos adquiridos.
   - **Total:** Monto en pesos colombianos.
   - **Estado:** Badge informativo (*Pendiente*, *Preparando*, *Enviado*, *Entregado*, *Cancelado*).

### 8.2 Seguimiento Logístico de Entregas (Tracking)
1. En la fila del pedido deseado, presione el botón **Seguimiento**.
2. El modal desplegará la línea de tiempo interactiva:
   - **Paso 1: Pago Aprobado.** Factura emitida y confirmada en sistema.
   - **Paso 2: Alistamiento en Bodega.** Empaque y verificación de dotación con normas técnicas.
   - **Paso 3: En Tránsito.** Producto entregado a transportadora con número de guía asignado.
   - **Paso 4: Entregado.** Confirmación final de entrega en la dirección de destino.
3. Muestra además el nombre de la empresa transportadora asignada (Coordinadora Mercantil, Servientrega, etc.) y las observaciones de despacho.

### 8.3 Generación y Descarga de Factura o Recibo en PDF (RF14)
1. Tanto en la tabla general de pedidos como dentro del modal de detalle de compra, encontrará el botón **PDF** (`bi-file-earmark-pdf`).
2. Al hacer clic, el sistema genera de forma instantánea el documento oficial de venta con los siguientes elementos:
   - **Logo oficial de Tecnomatic MAV** en alta resolución.
   - Razón social, NIT (901.834.120-4), dirección física y teléfono de soporte.
   - Número consecutivo único de factura (ejemplo: `FACT-000105`).
   - Datos completos del cliente comprador (Nombre, Cédula/NIT, Dirección, Ciudad, Correo, Teléfono).
   - Tabla discriminada de productos: descripción, variante (talla y color), cantidad, precio unitario y subtotal.
   - Liquidación financiera: **Subtotal gravable**, **Descuento comercial** (si hubo cupón), **IVA (19% incluido)** y **TOTAL FACTURA**.
   - Resolución DIAN reglamentaria y términos legales de garantía comercial.
3. El documento se abre en una vista lista para impresión física o para **Guardar como PDF** directamente desde el navegador.

---

## 9. MÓDULO 6: SOLICITUD DE DEVOLUCIONES POR EL CLIENTE (RF07)

Cuando un cliente requiera realizar un cambio por talla, garantía por defecto de fábrica o inconformidad con el producto:

### 9.1 Pasos para Radicar la Solicitud:
1. Diríjase a **Mis Pedidos** y localice la orden entregada.
2. Haga clic en el botón **Ver** para consultar el desglose de productos.
3. Junto al artículo que desea retornar, presione el botón **Devolver**.
4. Se iniciará el **Asistente de Devoluciones (Wizard)**:
   - **Cantidad:** Indique el número de unidades a devolver (no puede superar las compradas).
   - **Motivo de Devolución:** Seleccione la categoría (Defecto de fabricación, Talla incorrecta, Producto no coincide con descripción, Envío equivocado, Daño en transporte).
   - **Descripción Detallada:** Redacte los pormenores de la solicitud.
   - **Modalidad de Retorno:** Seleccione si llevará el producto a la sucursal física o solicita retiro a domicilio.
   - **Método de Reembolso:** Reembolso al medio de pago original o emisión de cupón de crédito en la tienda.
   - **Evidencia Fotográfica:** Puede adjuntar la URL o fotografía del estado del producto.
5. Presione **Enviar Solicitud**. La solicitud quedará radicada con estado **Pendiente** y será notificada a la administración.

### 9.2 Seguimiento de Devoluciones
En la pestaña **Mis Devoluciones**, el cliente podrá monitorear el progreso de su caso (*Pendiente*, *Aprobada* o *Rechazada*) y ver las observaciones emitidas por el equipo de calidad.

---

## 10. MÓDULO 7: PANEL DE RESUMEN ADMINISTRATIVO (RF08)

Al ingresar como Administrador (`admin@tecnomaticmav.com`), la sección de Resumen presenta el cuadro de mando gerencial con 4 indicadores estratégicos actualizados automáticamente desde la base de datos:

1. **📦 Total Productos en Catálogo:** Muestra la cantidad total de referencias creadas y activas en la base de datos Supabase.
2. **⏳ Pedidos Pendientes:** Cantidad de órdenes pagadas que requieren procesamiento logístico y empaque.
3. **✅ Pedidos Entregados:** Total acumulado de despachos completados exitosamente.
4. **💰 Ingresos Totales:** Suma acumulada de la recaudación real de todas las ventas no canceladas ($ COP).

---

## 11. MÓDULO 8: GESTIÓN DEL CATÁLOGO DE PRODUCTOS - CRUD (RF02)

Ubicado en el menú **Catálogo CRUD**, permite la administración total del catálogo comercial y técnico.

### 11.1 Crear un Nuevo Producto
1. Haga clic en el botón **Agregar Producto**.
2. Complete la ventana modal de registro:
   - **Nombre del Producto:** Nombre comercial distintivo (ej. *Overol Ignífugo Antiestático*).
   - **Tipo:** Clasificación (Calzado, Protección Auditiva, Dotación, etc.).
   - **Descripción:** Características generales y funciones de protección.
   - **Precio ($ COP):** Valor numérico sin puntos ni comas.
   - **Stock Inicial:** Cantidad física inicial con la que ingresa al inventario.
   - **Stock Mínimo:** Umbral para la activación de alertas (por defecto 5 unidades).
   - **Marca:** Fabricante del producto.
   - **Ruta / URL Imagen:** Enlace de la fotografía del producto.
   - **Categoría:** Seleccione una categoría existente.
   - **Estado:** Disponible, Agotado o Inactivo.
3. Presione **Guardar en Supabase**. El producto se creará de inmediato en la base de datos y se registrará automáticamente su stock y movimiento inicial.

### 11.2 Editar Producto
1. En la tabla de productos, presione el botón de edición con icono de lápiz (`bi-pencil`).
2. Actualice los campos requeridos (nombre, precio, stock, imagen, estado).
3. Presione **Actualizar en Supabase**.

### 11.3 Configurar Ficha Técnica y Variantes (Catálogo Técnico)
1. Presione el botón con icono de portapapeles (`bi-card-checklist`).
2. Configure los datos técnicos: Marca fabricante, Material de fabricación, Nivel o certificación de protección (ej: ANSI/ISEA 107, ASTM F2413), y Stock Mínimo.
3. Guarde para que estos datos se reflejen en la vista rápida y en el comparador de los clientes.

### 11.4 Historial de Movimientos de un Producto
Presione el botón de reloj (`bi-clock-history`) para consultar el Kárdex individual: fecha, cantidad, tipo de movimiento (Entrada/Salida) y justificación.

### 11.5 Eliminar Producto (Mover a Papelera)
Presione el botón rojo de papelera (`bi-trash`) para retirar el producto del catálogo público. El registro se resguarda en la papelera para mantener la integridad histórica de ventas.

---

## 12. MÓDULO 9: GESTIÓN DE INVENTARIO, ENTRADAS/SALIDAS Y ALERTAS (RF03, RF15)

Ubicado en el menú **Inventario & Stock**, este módulo ofrece control absoluto sobre el kárdex físico y la reposición de existencias.

### 12.1 Control de Existencias en Tiempo Real (RF03)
La pantalla de inventario presenta:
- **Tarjetas Resumen:** Total de productos inventariados, productos con stock suficiente, productos en stock bajo y productos totalmente agotados.
- **Buscador de Inventario:** Búsqueda rápida por nombre o categoría.
- **Semáforo de Existencias:**
  - 🟢 **Verde:** Stock óptimo (> 10 unidades).
  - 🟡 **Amarillo:** Stock bajo (menor o igual al stock mínimo configurado).
  - 🔴 **Rojo:** Agotado (0 unidades).

### 12.2 Registro Manual de Entradas y Salidas
1. En la fila del producto deseado, presione el botón **Ajustar stock** (`bi-pencil-square`).
2. En el formulario modal:
   - **Tipo de Movimiento:**
     - 📥 **Entrada:** Para recibir pedidos de proveedores o reabastecimiento en bodega (suma existencias).
     - 📤 **Salida:** Para registrar mermas, muestras comerciales, dotaciones internas o bajas por deterioro (resta existencias).
   - **Cantidad:** Número de unidades que ingresan o salen.
   - **Observación:** Motivo del ajuste (ejemplo: *"Ingreso por orden de compra OC-9842 a proveedor 3M"*).
3. Presione **Guardar en Supabase**. El stock se actualizará en tiempo real y quedará asentado en el kárdex.

### 12.3 Kárdex e Historial de Movimientos
1. Haga clic en el botón de historial (`bi-clock-history`) junto a cualquier producto.
2. Se desplegará la bitácora completa con número de movimiento, tipo (+Entrada / -Salida), cantidad, fecha/hora exacta y observación detallada.

### 12.4 Alertas de Inventario Bajo (RF15)
- El sistema evalúa permanentemente las existencias contra el `Stock_Minimo` de cada producto.
- Cuando una venta en línea o facturación POS hace que el stock caiga por debajo de dicho umbral, el sistema genera automáticamente un registro en `Alertas_Reposicion` y muestra un banner de advertencia en el panel de inventario alertando al administrador para gestionar la compra con proveedores.

---

## 13. MÓDULO 10: GESTIÓN LOGÍSTICA DE PEDIDOS POR EL ADMINISTRADOR (RF05, RF14)

Ubicado en el menú **Pedidos**, permite administrar el ciclo de despacho y facturación de todas las ventas del negocio.

### 13.1 Visualización y Filtros de Pedidos (RF05)
- Permite buscar por nombre de cliente o número de factura.
- Filtros por estado: *Todos*, *Pendiente*, *Preparando*, *Enviado*, *Entregado*, *Cancelado*.

### 13.2 Inspección de Detalles del Pedido
- Haga clic en el botón **Ver** de cualquier factura.
- Se abrirá el panel lateral derecho con el detalle de los artículos comprados, precios unitarios, cantidades, total recaudado y datos de entrega.

### 13.3 Actualización de Estados Operativos (RF05)
1. Presione el botón amarillo **Estado** en la fila del pedido.
2. Seleccione el nuevo estado en la lista desplegable:
   - **Pendiente:** Orden recibida en plataforma pendiente de empaque.
   - **Preparando:** Mercancía siendo alistada en bodega.
   - **Enviado:** Despachado con transportadora.
   - **Entregado:** Pedido recibido por el cliente a conformidad.
   - **Cancelado:** Orden anulada por solicitud del cliente o inconsistencia en pago.
3. Presione **Guardar en Supabase**. El nuevo estado se sincroniza al instante en la cuenta del cliente para su consulta en tiempo real.

### 13.4 Descarga Administrativa de Factura en PDF (RF14)
El administrador dispone de dos accesos directos al comprobante en PDF:
- Presionando el botón con icono de documento azul en la fila del pedido.
- Presionando el botón **Descargar Factura en PDF** en la parte inferior del panel lateral de detalles.

---

## 14. MÓDULO 11: APROBACIÓN Y GESTIÓN ADMINISTRATIVA DE DEVOLUCIONES (RF07)

Ubicado en el menú **Devoluciones**, centraliza las garantías y solicitudes post-venta.

### 14.1 Revisión y Resolución de Solicitudes:
1. En la lista de devoluciones pendientes, el administrador puede revisar el número de pedido origen, cliente, fecha, producto, cantidad reclamada y motivo.
2. Al presionar **Aprobar**:
   - Se abre un modal para ingresar comentarios explicativos para el cliente.
   - Permite generar opcionalmente un cupón de compensación comercial.
   - El estado pasa a **Aprobada** y el cliente visualiza la resolución favorable.
3. Al presionar **Rechazar**:
   - Requiere ingresar la justificación técnica del rechazo (ejemplo: *"Producto con signos de uso indebido o daño atribuible a maltrato fuera de condiciones de garantía"*).
   - El estado pasa a **Rechazada**.

### 14.2 Radicación Manual de Devolución por el Administrador:
Si un cliente presenta una reclamación presencial o telefónica, el administrador puede hacer clic en **Registrar Devolución Manual**, seleccionar la factura de venta, elegir el producto y asentar el trámite en el sistema.

---

## 15. MÓDULO 12: ADMINISTRACIÓN DE USUARIOS Y ASIGNACIÓN DE ROLES (RF10)

Ubicado en el menú **Usuarios**, permite la gestión integral de cuentas y permisos.

### 15.1 Crear Usuario desde el Panel
1. Presione el botón **Agregar Usuario**.
2. Complete: Nombres, Apellidos, Correo electrónico y Contraseña inicial.
3. **Rol del Sistema:**
   - **Cliente (Rol 3):** Acceso a tienda, compras, pedidos y devoluciones.
   - **Contador / Asesor (Rol 2):** Acceso exclusivo a facturación directa (POS) y liquidación de ventas.
   - **Administrador (Rol 1):** Acceso total a todos los módulos y configuraciones.
4. Presione **Crear en Supabase**.

### 15.2 Editar y Modificar Roles
Presione el botón de edición (`bi-pencil`) para corregir datos personales o promover/degradar el rol de cualquier cuenta. La contraseña solo se actualiza si escribe un nuevo valor.

### 15.3 Eliminar Cuentas
Presione el botón de eliminar (`bi-trash`) para revocar el acceso de forma definitiva a un usuario.

---

## 16. MÓDULO 13: PANEL DE FACTURACIÓN MOSTRADOR / POS (CONTADOR)

Los usuarios con rol de **Contador / Asesor** (`contador@tecnomaticmav.com`) disponen de un módulo especializado para ventas presenciales en mostrador o ventas telefónicas directas.

### 16.1 Flujo de Venta en Mostrador:
1. Seleccione el producto deseado en la lista desplegable de productos en base de datos. El sistema autocompleta el precio vigente.
2. Ingrese la cantidad vendida.
3. Haga clic en **Agregar Concepto**. El artículo se incorpora a la factura en proceso.
4. Puede agregar tantos productos como requiera el cliente.
5. Al verificar el total, presione **Finalizar y Registrar Factura**.
6. El sistema asienta la venta en la base de datos Supabase, descuenta las unidades de stock físico de bodega y genera el comprobante con su número de factura consecutivo.
7. En el historial reciente de la derecha, presione el botón **PDF** para imprimir el recibo y entregarlo al cliente.

---

## 17. MÓDULO 14: COTIZACIONES INSTITUCIONALES Y ATENCIÓN AL CLIENTE

Para proyectos corporativos de gran escala o compras por volumen:
1. En el menú o pie de página, cualquier usuario puede acceder a **Cotizar**.
2. Permite seleccionar una lista de productos requeridos con cantidades estimadas.
3. Diligencie los datos de la empresa, persona de contacto y mensaje con especificaciones de entrega.
4. Al enviar la cotización, esta queda registrada en la base de datos para que el asesor comercial prepare la propuesta económica formal.

---

## 18. PREGUNTAS FRECUENTES (FAQ) Y SOLUCIÓN DE PROBLEMAS

### P1: ¿Qué hago si al descargar la factura en PDF no se abre ninguna ventana?
- **Causa:** Su navegador web probablemente tiene bloqueadas las ventanas emergentes (pop-ups).
- **Solución:** Busque el icono de bloqueo en la barra de direcciones del navegador (esquina superior derecha), haga clic y seleccione *"Permitir siempre ventanas emergentes para este sitio"*. Luego vuelva a presionar el botón de PDF.

### P2: ¿Cómo sé si el sistema está conectado a la base de datos Supabase o en modo demo?
- En la barra de navegación superior derecha verá una pastilla con un punto de color:
  - 🟢 **Verde ("⚡ Supabase Conectado"):** El sistema está operando con la base de datos PostgreSQL en la nube en tiempo real.
  - 🟡 **Amarillo ("⚡ Supabase Demo"):** El sistema está operando con almacenamiento local persistente de demostración. Al hacer clic en el botón puede configurar las credenciales de conexión.

### P3: ¿Por qué no puedo agregar más unidades de un producto al carrito?
- El sistema cuenta con validación estricta de inventario en tiempo real (RF11). Si intenta solicitar más unidades de las disponibles en bodega física, la aplicación bloqueará la acción para evitar vender productos agotados.

### P4: ¿Dónde configuro el stock mínimo para que se generen las alertas de reposición (RF15)?
- Ingrese como Administrador a **Catálogo CRUD**, localice el producto, presione el botón de portapapeles (`bi-card-checklist`) e ingrese la cantidad en el campo **Stock Mínimo para Alertas**.

---

*Manual elaborado para Tecnomatic MAV S.A.S. • Documentación Oficial del Proyecto.*

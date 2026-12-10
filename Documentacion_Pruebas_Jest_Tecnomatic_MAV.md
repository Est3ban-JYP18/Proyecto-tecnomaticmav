# Documentación de Pruebas Automatizadas con Jest – Tecnomatic MAV

**Proyecto:** Tecnomatic MAV (Plataforma web de comercio electrónico y gestión de dotación industrial)  
**Herramientas utilizadas:** Jest (`^30.5.2`) y Supertest (`^7.3.2`) sobre Node.js con ES Modules (`--experimental-vm-modules`)  
**Cobertura total:** 2 suites de pruebas · **26 pruebas automatizadas** (15 de requerimientos funcionales + 11 de endpoints REST del backend)

---

## 1. Objetivo de las pruebas

Garantizar mediante pruebas automatizadas que las reglas de negocio definidas en los **Requerimientos Funcionales (RF01 – RF15)** y los **endpoints HTTP de la API REST en Express** funcionen correctamente, validando entradas, respuestas esperadas, códigos de estado HTTP, cálculos y manejo de errores, sin alterar los datos reales en Supabase.

---

## 2. Arquitectura y organización de archivos

Las pruebas se organizaron en dos niveles dentro del propio repositorio, evitando crear proyectos externos desconectados:

| Ubicación | Archivo | Rol en el sistema de pruebas |
| :--- | :--- | :--- |
| Raíz del proyecto | `tests/requerimientos.test.js` | Suite unitaria/integración de los **15 Requerimientos Funcionales (RF01–RF15)** sobre los servicios y utilidades de `src/`. |
| Raíz del proyecto | `package.json` | Agrega `jest` como `devDependency`, el script `"test"` y la configuración `"jest"` (`testEnvironment: "node"`, `testMatch` apuntando a `<rootDir>/tests/**/*.test.js`). |
| Backend | `backend/app.js` | Contiene la aplicación Express con todos los middlewares y endpoints REST, exportando `app` sin abrir el puerto. |
| Backend | `backend/server.js` | Archivo de arranque del servidor: importa `app` desde `./app.js` y ejecuta `app.listen(PORT)`. |
| Backend | `backend/tests/app.test.js` | Suite HTTP con **Jest + Supertest** que prueba los endpoints de `backend/app.js`. |
| Backend | `backend/package.json` | Agrega `jest` y `supertest` en `devDependencies`, el script `"test"` y la configuración `"jest"` (`testMatch` en `<rootDir>/tests/**/*.test.js`). |

### ¿Por qué se separó `backend/app.js` de `backend/server.js`?

- **No se eliminó ni modificó ningún endpoint, método HTTP ni lógica de negocio.**
- Todo el código de rutas que estaba en `backend/server.js` se movió a `backend/app.js` para poder importar `app` desde Supertest sin que `app.listen(3000)` intente ocupar el puerto durante cada ejecución de pruebas.
- `backend/server.js` sigue siendo el punto de entrada al ejecutar `npm start` o `npm run dev`.
- **Protección de base de datos en pruebas:** En `backend/app.js`, la inicialización del cliente de Supabase verifica `process.env.NODE_ENV !== 'test'`. Como Jest establece automáticamente `NODE_ENV=test`, las pruebas corren de forma segura y determinística contra la **Memoria Resiliente** incluida en el backend, sin modificar registros reales en Supabase.

---

## 3. Suite 1: Pruebas de Requerimientos Funcionales (`tests/requerimientos.test.js`)

Esta suite prueba los **15 requerimientos funcionales (RF01–RF15)** directamente sobre los módulos reales en `src/services/` y `src/utils/facturaPdf.js`.

### Estrategia de aislamiento (Mocks)
Para ejecutar código escrito para navegador/Vite dentro de Node.js sin conexión de red:
- Se simula `localStorage` y `sessionStorage` en memoria sobre `globalThis` y se limpian en `beforeEach` antes de cada prueba.
- Se hace mock de `src/lib/supabase.js` con `jest.unstable_mockModule` retornando `isSupabaseConfigured: () => false`, activando el modo local determinístico de cada servicio.
- Se hace mock de `src/utils/imageUpload.js` y `src/assets/Logo.png` para evitar importaciones de archivos binarios/Vite durante la ejecución en Node.

### Detalle de los 15 casos de prueba

| ID | Requerimiento Funcional | Módulo / Servicio probado | Qué verifica la prueba |
| :--- | :--- | :--- | :--- |
| **RF01** | Inicio de sesión | `authService.login` | Autentica usuarios (`admin` y `cliente`), retorna el rol asignado y lanza error `"Correo o contraseña incorrectos"` ante credenciales inválidas. |
| **RF02** | Gestión de productos | `productService` (`crearProducto`, `obtenerProductos`, `actualizarProducto`, `eliminarProductoPapelera`) | Crea un producto, verifica que aparezca en el listado, actualiza su precio a `$82.000` y lo retira mediante papelera. |
| **RF03** | Gestión de inventario | `inventoryService.ajustarStock` | Registra una `"Entrada"` (+10 unidades) y una `"Salida"` (-5 unidades), validando el stock resultante. |
| **RF04** | Realizar compra en línea | `orderService.crearPedido` + validaciones | Valida cédula (6–10 dígitos) y celular colombiano (10 dígitos iniciando en `3`), y registra el pedido con método `"Mercado Pago (Tarjeta/Saldo)"`. |
| **RF05** | Gestión de pedidos | `orderService.actualizarEstadoFactura` y `obtenerTodasLasFacturas` | Cambia el estado de un pedido a `"Enviado"` y confirma que se refleje en el listado administrativo. |
| **RF06** | Historial y seguimiento de pedidos | `orderService.obtenerMisPedidos` y `obtenerSeguimiento` | Verifica que el cliente consulte su pedido con el estado actualizado (`"Entregado"`) y sus datos de seguimiento logístico. |
| **RF07** | Gestión de devoluciones | `returnsService.crearDevolucion`, `aprobarDevolucion` y `obtenerTodasLasDevoluciones` | Registra una solicitud de devolución con evidencia local y valida que al aprobarla pase a estado `"Aprobada"`, tracking `"Resuelta"` y guarde el cupón asociado. |
| **RF08** | Panel de resumen administrativo | Lógica de métricas de `ResumenAdmin` | Calcula total de ventas excluyendo facturas `"Cancelado"`, conteo de pedidos pendientes y conteo de pedidos entregados. |
| **RF09** | Catálogo, búsqueda y filtros | `productService.obtenerProductos` + filtrado | Filtra productos por palabra clave (`"casco"`), categoría (`"Protección de Cabeza"`), disponibilidad (`Stock > 0`) y rango de precio. |
| **RF10** | Gestión de usuarios | `authService` (`crearUsuarioAdmin`, `obtenerUsuarios`, `actualizarUsuario`, `eliminarUsuario`) | Crea un usuario con rol `contador`, lo actualiza a `admin` y lo elimina verificando el listado. |
| **RF11** | Manejo del carrito de compras | Lógica de carrito y stock | Agrega unidades del mismo producto, impide superar el stock disponible (`Stock = 2`) y verifica el cálculo del subtotal (`$90.000`). |
| **RF12** | Registro de clientes | `authService.registro` + validaciones | Valida nombres con solo letras, registra un nuevo usuario asignando automáticamente el rol `"cliente"` y rechaza correos duplicados. |
| **RF13** | Aplicación de cupones de descuento | `couponService.validarCupon` | Aplica cupón porcentual (`TECNOMATIC10`: 10% = `$10.000`) y fijo (`BIENVENIDO`: `$15.000`); rechaza montos debajo del mínimo y códigos inexistentes. |
| **RF14** | Generación y descarga de factura | `generarFacturaPDF` (`src/utils/facturaPdf.js`) | Simula `window.open` y verifica que el comprobante generado incluya consecutivo `FACT-000042`, datos del cliente, base (`$100.000`), IVA 19% (`$19.000`) y total (`$119.000`). |
| **RF15** | Alertas visuales de inventario bajo | `inventoryService.obtenerAlertasStockBajo` | Evalúa productos con existencias bajas o en cero y verifica que genere los estados `"Stock bajo"` y `"Agotado"`. |

---

## 4. Suite 2: Pruebas de API REST del Backend (`backend/tests/app.test.js`)

Esta suite utiliza **Supertest** sobre la instancia `app` de `backend/app.js` para probar las rutas HTTP reales sin levantar manualmente el servidor:

| Grupo / RF | Método y Ruta | Código HTTP esperado | Qué valida la prueba |
| :--- | :--- | :--- | :--- |
| **Salud** | `GET /api/health` | `200` | Verifica `success: true` y modo `"Memoria Resiliente"`. |
| **RF01 (JWT)** | `POST /api/auth/login` | `200` | Genera un token JWT válido y retorna el usuario con rol `"admin"`. |
| **RF01 (Auth)** | `GET /api/admin/perfil-protegido` (sin token) | `401` | Bloquea el acceso cuando no se envía encabezado `Authorization`. |
| **RF01 (Auth)** | `GET /api/admin/perfil-protegido` (con Bearer Token) | `200` | Valida el token JWT mediante `verifyToken` y retorna los datos del usuario autenticado. |
| **RF02** | `GET /api/productos` | `200` | Retorna el listado de productos disponibles en un arreglo no vacío. |
| **RF09** | `GET /api/productos?busqueda=Casco` | `200` | Verifica que todos los productos devueltos coincidan con el término buscado. |
| **RF02** | `POST /api/productos` (datos inválidos) | `400` | Rechaza productos sin nombre y rechaza URLs de imagen externas no permitidas. |
| **RF02** | `POST`, `PUT`, `DELETE` y `GET` `/api/productos/:id` | `201`, `200`, `200`, `404` | Ejecuta el ciclo CRUD completo y confirma con `404` que el producto eliminado ya no existe. |
| **RF03** | `GET /api/stock` | `200` | Consulta el listado de stock con la propiedad `stockActual`. |
| **RF03** | `PUT /api/stock/:id` | `400` y `200` | Rechaza cantidades negativas (`400`) y actualiza existencias válidas (`200`). |
| **Cotizaciones** | `POST`, `GET`, `PUT` y `DELETE` `/api/cotizaciones` | `400`, `201`, `200`, `200`, `200` | Valida campos obligatorios, crea, lista, cambia estado a `"Respondida"` y elimina la cotización de prueba. |

---

## 5. Resultados de verificación obtenidos

Todas las pruebas y revisiones estáticas se ejecutaron después de los cambios finales con resultado exitoso:

- **`npm test` (raíz – `tests/requerimientos.test.js`):**  
  `Test Suites: 1 passed, 1 total` · **`Tests: 15 passed, 15 total`**
- **`npm --prefix backend test` (`backend/tests/app.test.js`):**  
  `Test Suites: 1 passed, 1 total` · **`Tests: 11 passed, 11 total`**
- **`npx eslint src tests`:** **0 errores**
- **`node --check backend/app.js` y `node --check backend/server.js`:** **sin errores de sintaxis**

---

## 6. Guía paso a paso para ejecutar las pruebas

### Requisitos previos
- Tener instalado **Node.js** y **npm**.
- Tener instaladas las dependencias (`npm install` en la raíz y dentro de `backend/`).

### Paso 1: Ejecutar las pruebas de Requerimientos Funcionales (RF01–RF15)
1. Abre una terminal en la carpeta raíz del proyecto (`Proyecto-tecnomaticmav`).
2. Ejecuta:
   ```bash
   npm test
   ```
3. Resultado esperado: `PASS tests/requerimientos.test.js` con **15 pruebas aprobadas**.

### Paso 2: Ejecutar las pruebas de la API del Backend (Jest + Supertest)
1. Desde la raíz del proyecto, entra a la carpeta `backend`:
   ```bash
   cd backend
   ```
2. Ejecuta:
   ```bash
   npm test
   ```
   *(Alternativamente, desde la raíz del proyecto puedes ejecutar `npm --prefix backend test` sin cambiar de carpeta).*
3. Resultado esperado: `PASS tests/app.test.js` con **11 pruebas aprobadas**.

### Paso 3: Iniciar el servidor backend normalmente (opcional)
Si luego quieres levantar la API para usar la aplicación web:
```bash
cd backend
npm start
```
El servidor iniciará en `http://localhost:3000` conservando todas las rutas y la conexión a Supabase sin cambios.

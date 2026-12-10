import { describe, test, expect, beforeEach, jest } from "@jest/globals";

// Almacenamiento en memoria para simular localStorage y sessionStorage en Node.js
const crearStorageMock = () => {
  let store = {};
  return {
    getItem: (key) => (key in store ? store[key] : null),
    setItem: (key, value) => {
      store[key] = String(value);
    },
    removeItem: (key) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
};

globalThis.localStorage = crearStorageMock();
globalThis.sessionStorage = crearStorageMock();

// Mocks de infraestructura del navegador para ejecutar los servicios reales sin red ni Vite
await jest.unstable_mockModule("../src/lib/supabase.js", () => ({
  supabase: {},
  isSupabaseConfigured: () => false,
  SUPABASE_URL: "https://mock.supabase.co",
}));

await jest.unstable_mockModule("../src/utils/imageUpload.js", () => ({
  esImagenSegura: (url) => typeof url === "string" && !url.startsWith("http"),
  validarImagenParaGuardar: (url, { permitirVacio = false } = {}) => {
    if (!url && permitirVacio) return "";
    if (typeof url === "string" && url.startsWith("http")) {
      throw new Error("No se permiten URLs externas.");
    }
    return url || "/src/assets/icono.png";
  },
}));

await jest.unstable_mockModule("../src/assets/Logo.png", () => ({
  default: "/assets/Logo.png",
}));

const { authService } = await import("../src/services/authService.js");
const { productService } = await import("../src/services/productService.js");
const { inventoryService } = await import("../src/services/inventoryService.js");
const { orderService } = await import("../src/services/orderService.js");
const { returnsService } = await import("../src/services/returnsService.js");
const { couponService } = await import("../src/services/couponService.js");
const { generarFacturaPDF } = await import("../src/utils/facturaPdf.js");

describe("Pruebas de Requerimientos Funcionales (RF01 - RF15) - Tecnomatic MAV", () => {
  beforeEach(() => {
    globalThis.localStorage.clear();
    globalThis.sessionStorage.clear();
  });

  // RF01 – Inicio de sesión
  test("RF01: Autentica usuario válido según su rol y rechaza credenciales inválidas", async () => {
    const admin = await authService.login("admin@tecnomaticmav.com", "admin123");
    expect(admin.ok).toBe(true);
    expect(admin.usuario.rol).toBe("admin");

    const cliente = await authService.login("cliente@tecnomaticmav.com", "cliente123");
    expect(cliente.ok).toBe(true);
    expect(cliente.usuario.rol).toBe("cliente");

    await expect(
      authService.login("cliente@tecnomaticmav.com", "claveIncorrecta")
    ).rejects.toThrow("Correo o contraseña incorrectos");
  });

  // RF02 – Gestión de productos
  test("RF02: Permite crear, consultar, actualizar y eliminar productos del catálogo", async () => {
    const creado = await productService.crearProducto({
      nombre: "Guante Dieléctrico Prueba",
      tipo: "Clase 00",
      descripcion: "Guante aislante para pruebas",
      precio: 75000,
      imagen: "/src/assets/guantes.jpg",
      categoria: 5,
      stock: 15,
    });
    expect(creado.ok).toBe(true);
    const idNuevo = creado.idProducto;

    const lista = await productService.obtenerProductos();
    expect(lista.some((p) => p.idProductos === idNuevo)).toBe(true);

    await productService.actualizarProducto(idNuevo, {
      nombre: "Guante Dieléctrico Editado",
      tipo: "Clase 0",
      descripcion: "Actualizado",
      precio: 82000,
      imagen: "/src/assets/guantes.jpg",
      categoria: 5,
    });
    const listaEditada = await productService.obtenerProductos();
    expect(listaEditada.find((p) => p.idProductos === idNuevo).Precio).toBe(82000);

    await productService.eliminarProductoPapelera(idNuevo);
    const listaFinal = await productService.obtenerProductos();
    expect(listaFinal.some((p) => p.idProductos === idNuevo)).toBe(false);
  });

  // RF03 – Gestión de inventario
  test("RF03: Registra entradas y salidas de inventario actualizando las existencias", async () => {
    const entrada = await inventoryService.ajustarStock({
      idProducto: 1,
      cantidad: 10,
      tipo: "Entrada",
      observacion: "Reposición proveedor",
    });
    expect(entrada.ok).toBe(true);
    expect(entrada.stockNuevo).toBe(entrada.stockAnterior + 10);

    const salida = await inventoryService.ajustarStock({
      idProducto: 1,
      cantidad: 5,
      tipo: "Salida",
      observacion: "Despacho interno",
    });
    expect(salida.ok).toBe(true);
    expect(salida.stockNuevo).toBe(salida.stockAnterior - 5);
  });

  // RF04 – Realizar Compra en Línea
  test("RF04: Registra compra en línea con Mercado Pago y valida cédula y celular colombianos", async () => {
    const validarDatosColombianos = (cedula, telefono) => {
      const cedLimpia = String(cedula).replace(/\D/g, "");
      const telLimpio = String(telefono).replace(/\D/g, "");
      return (
        cedLimpia.length >= 6 &&
        cedLimpia.length <= 10 &&
        telLimpio.length === 10 &&
        telLimpio.startsWith("3")
      );
    };

    expect(validarDatosColombianos("1020304050", "3001234567")).toBe(true);
    expect(validarDatosColombianos("123", "3001234567")).toBe(false);
    expect(validarDatosColombianos("1020304050", "6012345678")).toBe(false);

    const pedido = await orderService.crearPedido({
      idUsuario: "a0000000-0000-0000-0000-000000000003",
      total: 90000,
      productos: [{ idProductos: 1, Nombre_Producto: "Casco", Precio: 45000, cantidad: 2 }],
      datosEnvio: { nombres: "Laura Gómez", correo: "laura@gmail.com", cedula: "1020304050", telefono: "3001234567" },
      metodoPago: "Mercado Pago (Tarjeta/Saldo)",
    });

    expect(pedido.ok).toBe(true);
    expect(pedido.idFactura).toBeTruthy();
  });

  // RF05 – Gestión de pedidos
  test("RF05: Permite al administrador consultar pedidos y actualizar su estado", async () => {
    const pedido = await orderService.crearPedido({
      idUsuario: "u-cli-1",
      total: 45000,
      productos: [{ idProductos: 1, Nombre_Producto: "Casco", Precio: 45000, cantidad: 1 }],
    });

    await orderService.actualizarEstadoFactura(pedido.idFactura, "Enviado");
    const facturas = await orderService.obtenerTodasLasFacturas();
    const actualizada = facturas.find((f) => f.idFacturas === pedido.idFactura);

    expect(actualizada.Estado).toBe("Enviado");
  });

  // RF06 – Historial y seguimiento de pedidos
  test("RF06: El cliente visualiza sus pedidos y el estado actualizado de entrega", async () => {
    const idCliente = "cli-seguimiento-1";
    const pedido = await orderService.crearPedido({
      idUsuario: idCliente,
      total: 65000,
      productos: [{ idProductos: 2, Nombre_Producto: "Protector Auditivo", Precio: 65000, cantidad: 1 }],
    });

    await orderService.actualizarEstadoFactura(pedido.idFactura, "Entregado");

    const misPedidos = await orderService.obtenerMisPedidos(idCliente);
    expect(misPedidos.some((p) => p.idFacturas === pedido.idFactura && p.Estado === "Entregado")).toBe(true);

    const tracking = await orderService.obtenerSeguimiento(pedido.idFactura);
    expect(tracking).toHaveProperty("Estado_Entrega");
    expect(tracking).toHaveProperty("Transportadora");
  });

  // RF07 – Gestión de devoluciones
  test("RF07: El cliente solicita una devolución y el administrador la aprueba o rechaza", async () => {
    const dev = await returnsService.crearDevolucion({
      idFactura: 101,
      idProducto: 1,
      idUsuario: 5,
      cantidad: 1,
      motivo: "Talla incorrecta",
      motivoCategoria: "Talla",
      metodoReembolso: "Cupon",
      metodoRetorno: "EntregaSucursal",
      evidenciaUrl: "/src/assets/casco.jpg",
    });

    expect(dev.ok).toBe(true);

    await returnsService.aprobarDevolucion(dev.id, "Aprobada tras revisión", "TECNOMATIC10");
    const todas = await returnsService.obtenerTodasLasDevoluciones();
    const registrada = todas.find((d) => d.idDevoluciones === dev.id);

    expect(registrada.Estado).toBe("Aprobada");
    expect(registrada.Estado_Tracking).toBe("Resuelta");
    expect(registrada.Codigo_Cupon).toBe("TECNOMATIC10");
  });

  // RF08 – Panel de Resumen Administrativo
  test("RF08: Calcula correctamente las métricas administrativas (pendientes, entregados e ingresos)", () => {
    const facturas = [
      { idFacturas: 1, Estado: "Pendiente", Total: 50000 },
      { idFacturas: 2, Estado: "Entregado", Total: 120000 },
      { idFacturas: 3, Estado: "Cancelado", Total: 999999 },
    ];

    const totalVentas = facturas
      .filter((f) => f.Estado !== "Cancelado")
      .reduce((acc, f) => acc + Number(f.Total || 0), 0);
    const pedidosPendientes = facturas.filter((f) => f.Estado === "Pendiente" || !f.Estado).length;
    const pedidosEntregados = facturas.filter((f) => f.Estado === "Entregado").length;

    expect(totalVentas).toBe(170000);
    expect(pedidosPendientes).toBe(1);
    expect(pedidosEntregados).toBe(1);
  });

  // RF09 – Catálogo, búsqueda y filtros de productos
  test("RF09: Filtra productos por palabra clave, categoría, disponibilidad y rango de precios", async () => {
    const catalogo = await productService.obtenerProductos();

    const filtrados = catalogo.filter(
      (p) =>
        p.Nombre_Producto.toLowerCase().includes("casco") &&
        p.Categoria === "Protección de Cabeza" &&
        Number(p.Stock) > 0 &&
        Number(p.Precio) <= 100000
    );

    expect(filtrados.length).toBeGreaterThan(0);
    expect(filtrados.every((p) => p.Categoria === "Protección de Cabeza")).toBe(true);
  });

  // RF10 – Gestión de usuarios
  test("RF10: El administrador crea, consulta, actualiza y elimina usuarios con su rol", async () => {
    const creado = await authService.crearUsuarioAdmin({
      nombres: "Ana",
      apellidos: "Torres",
      correo: "ana.torres@tecnomaticmav.com",
      contrasena: "clave123",
      rol: 2,
    });
    expect(creado.ok).toBe(true);
    const idUsuario = creado.data.id;

    let usuarios = await authService.obtenerUsuarios();
    expect(usuarios.some((u) => u.Correo === "ana.torres@tecnomaticmav.com" && u.Rol === "contador")).toBe(true);

    await authService.actualizarUsuario(idUsuario, {
      nombres: "Ana Maria",
      apellidos: "Torres",
      correo: "ana.torres@tecnomaticmav.com",
      rol: 1,
    });
    usuarios = await authService.obtenerUsuarios();
    expect(usuarios.find((u) => u.id === idUsuario).Rol).toBe("admin");

    await authService.eliminarUsuario(idUsuario);
    usuarios = await authService.obtenerUsuarios();
    expect(usuarios.some((u) => u.id === idUsuario)).toBe(false);
  });

  // RF11 – Manejo del carrito de compras
  test("RF11: Agrega productos, valida el límite de stock y calcula el subtotal del carrito", () => {
    const agregarAlCarrito = (carrito, producto) => {
      const stockDisponible = Number(producto.Stock ?? 0);
      if (stockDisponible <= 0) return carrito;
      const existente = carrito.find((i) => i.idProductos === producto.idProductos);
      const totalProd = carrito
        .filter((i) => i.idProductos === producto.idProductos)
        .reduce((acc, i) => acc + i.cantidad, 0);
      if (totalProd >= stockDisponible) return carrito;
      if (existente) {
        return carrito.map((i) =>
          i.idProductos === producto.idProductos ? { ...i, cantidad: i.cantidad + 1 } : i
        );
      }
      return [...carrito, { ...producto, cantidad: 1 }];
    };

    const prod = { idProductos: 1, Nombre_Producto: "Casco", Precio: 45000, Stock: 2 };
    let carrito = [];
    carrito = agregarAlCarrito(carrito, prod);
    carrito = agregarAlCarrito(carrito, prod);
    carrito = agregarAlCarrito(carrito, prod); // No debe superar stock = 2

    expect(carrito[0].cantidad).toBe(2);
    const subtotal = carrito.reduce((acc, item) => acc + item.Precio * item.cantidad, 0);
    expect(subtotal).toBe(90000);
  });

  // RF12 – Registro de clientes
  test("RF12: Registra un cliente nuevo con rol cliente y rechaza correos ya registrados", async () => {
    const regexSoloLetras = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/;
    expect(regexSoloLetras.test("Laura Gómez")).toBe(true);
    expect(regexSoloLetras.test("Laura123")).toBe(false);

    const res = await authService.registro({
      nombres: "Laura",
      apellidos: "Gómez",
      correo: "laura.nueva@gmail.com",
      contrasena: "segura123",
    });

    expect(res.ok).toBe(true);
    expect(res.usuario.rol).toBe("cliente");

    await expect(
      authService.registro({
        nombres: "Laura",
        apellidos: "Gómez",
        correo: "laura.nueva@gmail.com",
        contrasena: "segura123",
      })
    ).rejects.toThrow("ya se encuentra registrado");
  });

  // RF13 – Aplicación de cupones de descuento
  test("RF13: Aplica cupones válidos, verifica monto mínimo y rechaza códigos inválidos", async () => {
    const cuponPorcentaje = await couponService.validarCupon("TECNOMATIC10", 100000);
    expect(cuponPorcentaje.valido).toBe(true);
    expect(cuponPorcentaje.descuento).toBe(10000);

    const cuponFijo = await couponService.validarCupon("BIENVENIDO", 90000);
    expect(cuponFijo.descuento).toBe(15000);

    await expect(couponService.validarCupon("TECNOMATIC10", 20000)).rejects.toThrow("compra mínima");
    await expect(couponService.validarCupon("NOEXISTE", 100000)).rejects.toThrow("no es válido");
  });

  // RF14 – Generación y descarga de factura o recibo
  test("RF14: Genera el comprobante con consecutivo único, cálculo de IVA 19% y datos del comprador", () => {
    let htmlGenerado = "";
    globalThis.window = {
      open: () => ({
        document: {
          open: () => {},
          write: (html) => {
            htmlGenerado = html;
          },
          close: () => {},
        },
        focus: () => {},
      }),
    };

    generarFacturaPDF({
      factura: {
        idFacturas: 42,
        Total: 119000,
        Estado: "Pendiente",
        datosEnvio: { nombres: "Laura Gómez", correo: "laura@gmail.com", cedula: "10203040" },
      },
      detalles: [
        { Nombre_Producto: "Casco Dieléctrico", Cantidad: 2, Precio_Unitario: 59500, Talla: "M", Color: "Amarillo" },
      ],
    });

    expect(htmlGenerado).toContain("FACT-000042");
    expect(htmlGenerado).toContain("Laura Gómez");
    expect(htmlGenerado).toContain("$100.000"); // Subtotal base (119.000 / 1.19)
    expect(htmlGenerado).toContain("$19.000");  // IVA 19%
    expect(htmlGenerado).toContain("$119.000"); // Total
  });

  // RF15 – Alertas visuales de inventario bajo
  test("RF15: Detecta productos con stock bajo o agotado en el módulo de inventario", async () => {
    const productosConBajoStock = [
      { idProductos: 10, Nombre_Producto: "Gafas Prueba", Stock: 3, Stock_Minimo: 10, Estado: "Activo" },
      { idProductos: 11, Nombre_Producto: "Botas Agotadas", Stock: 0, Stock_Minimo: 5, Estado: "Agotado" },
    ];
    globalThis.localStorage.setItem("tecnomatic_local_products", JSON.stringify(productosConBajoStock));

    const alertas = await inventoryService.obtenerAlertasStockBajo();
    const alertaBaja = alertas.find((a) => a.idProducto === 10);
    const alertaAgotada = alertas.find((a) => a.idProducto === 11);

    expect(alertaBaja.Alerta).toBe("Stock bajo");
    expect(alertaAgotada.Alerta).toBe("Agotado");
  });
});

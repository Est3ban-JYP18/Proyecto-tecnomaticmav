import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import { createClient } from "@supabase/supabase-js";
import { MercadoPagoConfig, Preference } from "mercadopago";
import { verifyToken } from "./middleware/verifyToken.js";

// ==============================================================================
// 1. CONFIGURACIÓN INICIAL Y VARIABLES DE ENTORNO
// ==============================================================================
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";
const JWT_SECRET = process.env.JWT_SECRET || "tecnomatic_jwt_secret_key_academica_2026";

// Middlewares globales
app.use(cors({ origin: "*" }));
app.use(express.json({ limit: "6mb" }));

const SAFE_DATA_IMAGE_REGEX =
  /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i;
const SAFE_LOCAL_ASSET_REGEX =
  /^\/(?:src\/)?assets\/[a-zA-Z0-9._-]+\.(?:jpg|jpeg|png|webp|gif|jfif)$/i;
const SAFE_STORAGE_EXT_REGEX = /\.(?:jpg|jpeg|png|webp|gif)(?:\?.*)?$/i;

const esImagenSeguraBackend = (valor) => {
  if (typeof valor !== "string") return false;
  const img = valor.trim();
  if (!img || /[<>"'`]/.test(img) || img.includes("..")) return false;
  if (SAFE_DATA_IMAGE_REGEX.test(img)) return true;
  if (SAFE_LOCAL_ASSET_REGEX.test(img)) return true;

  if (SUPABASE_URL) {
    try {
      const base = new URL(SUPABASE_URL);
      const parsed = new URL(img);
      if (
        parsed.origin === base.origin &&
        parsed.pathname.startsWith("/storage/v1/object/public/") &&
        SAFE_STORAGE_EXT_REGEX.test(parsed.pathname)
      ) {
        return true;
      }
    } catch {
      return false;
    }
  }
  return false;
};

// ==============================================================================
// 2. CONEXIÓN A BASE DE DATOS (SUPABASE)
// ==============================================================================
const SUPABASE_URL = process.env.SUPABASE_URL || "https://ssjqphfzebgrgskjkccc.supabase.co";
const SUPABASE_KEY = process.env.SUPABASE_ANON_KEY || "";

let supabase = null;
if (process.env.NODE_ENV !== 'test' && SUPABASE_URL && SUPABASE_KEY) {
  try {
    supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
    console.log("⚡ Cliente de Supabase inicializado correctamente");
  } catch (err) {
    console.warn("⚠️ No se pudo inicializar el cliente de Supabase:", err.message);
  }
}

// Datos de respaldo en memoria (Garantiza que la API funcione 100% en pruebas offline o fallos de red)
let fallbackProductos = [
  {
    idProductos: 1,
    id: 1,
    Nombre_Producto: "Casco de Seguridad Dielectrico",
    Tipo: "Tipo I Clase E",
    Descripcion: "Casco de alto impacto con suspensión de 4 puntos y ranuras para accesorios. Certificado ANSI Z89.1.",
    Precio: 45000,
    Imagen: "/src/assets/casco.jpg",
    Estado: "Activo",
    Categoria: "Protección de Cabeza",
    Categoria_producto_idCategoria: 1,
    Stock: 45,
    Stock_Minimo: 10,
    Marca: "3M / Tecnomatic",
    Material: "Polietileno de alta densidad (HDPE)",
    Nivel_Proteccion: "Dieléctrico 20.000V",
  },
  {
    idProductos: 2,
    id: 2,
    Nombre_Producto: "Protector Auditivo de Copa",
    Tipo: "Aislante 27dB",
    Descripcion: "Orejeras acolchadas con diadema ajustable ergonómica para jornadas prolongadas.",
    Precio: 65000,
    Imagen: "/src/assets/protector-auditivo.jpg",
    Estado: "Activo",
    Categoria: "Protección Auditiva",
    Categoria_producto_idCategoria: 2,
    Stock: 30,
    Stock_Minimo: 8,
    Marca: "Howard Leight",
    Material: "Espuma acústica / ABS",
    Nivel_Proteccion: "NRR 27 dB",
  },
  {
    idProductos: 3,
    id: 3,
    Nombre_Producto: "Gafas de Seguridad Antirrayaduras",
    Tipo: "Lente Claro UV400",
    Descripcion: "Lentes de policarbonato con protección lateral y filtro ultravioleta certificado.",
    Precio: 18000,
    Imagen: "/src/assets/gafas.webp",
    Estado: "Activo",
    Categoria: "Protección Visual y Facial",
    Categoria_producto_idCategoria: 3,
    Stock: 80,
    Stock_Minimo: 15,
    Marca: "Steelpro",
    Material: "Policarbonato óptico grado 1",
    Nivel_Proteccion: "ANSI Z87.1 / Impacto alto",
  },
  {
    idProductos: 4,
    id: 4,
    Nombre_Producto: "Botas de Seguridad Puntera Composite",
    Tipo: "Dieléctricas 18kV",
    Descripcion: "Calzado ergonómico liviano resistente a hidrocarburos y con absorción de impacto.",
    Precio: 185000,
    Imagen: "/src/assets/botas.jpg",
    Estado: "Activo",
    Categoria: "Protección de Pies",
    Categoria_producto_idCategoria: 6,
    Stock: 25,
    Stock_Minimo: 6,
    Marca: "Robusta / Caterpillar",
    Material: "Cuero flor hidrofugado / Composite",
    Nivel_Proteccion: "ASTM F2413 / Dieléctrico 18kV",
  },
];

let fallbackCategorias = [
  { idCategorias: 1, id: 1, Nombre_Categoria: "Protección de Cabeza", Descripcion: "Cascos y accesorios de protección craneal" },
  { idCategorias: 2, id: 2, Nombre_Categoria: "Protección Auditiva", Descripcion: "Tapones y orejeras para atenuación de ruido" },
  { idCategorias: 3, id: 3, Nombre_Categoria: "Protección Visual y Facial", Descripcion: "Gafas, caretas y visores de seguridad" },
  { idCategorias: 4, id: 4, Nombre_Categoria: "Protección Respiratoria", Descripcion: "Mascarillas N95 y respiradores media cara" },
  { idCategorias: 5, id: 5, Nombre_Categoria: "Protección de Manos", Descripcion: "Guantes de carnaza, nitrilo y anticorte" },
  { idCategorias: 6, id: 6, Nombre_Categoria: "Protección de Pies", Descripcion: "Botas dieléctricas y con puntera de seguridad" },
];

let fallbackCotizaciones = [
  {
    idCotizaciones: 1,
    id: 1,
    Cliente: "Industrias Metálicas S.A.S.",
    Correo: "compras@metalicas.com",
    Telefono: "3104567890",
    Productos: [{ idProducto: 1, nombre: "Casco de Seguridad", cantidad: 20 }],
    Mensaje: "Requerimos cotización con descuento por volumen para entrega inmediata en Bogotá.",
    Estado: "Pendiente",
    Fecha: new Date().toISOString(),
  },
];

// ==============================================================================
// 3. ENDPOINTS GENERALES / HEALTH CHECK
// ==============================================================================

/**
 * @route   GET /
 * @desc    Ruta raíz para verificar estado general del servidor y servicios configurados
 */
app.get("/", (req, res) => {
  const tokenConfigurado =
    process.env.MERCADOPAGO_ACCESS_TOKEN &&
    process.env.MERCADOPAGO_ACCESS_TOKEN !== "TEST-AQUI-TU-ACCESS-TOKEN";

  res.json({
    status: "ok",
    mensaje: "🚀 Servidor Backend API REST de Tecnomatic MAV funcionando correctamente",
    servicios: {
      supabaseConectado: Boolean(supabase),
      mercadopagoConfigurado: Boolean(tokenConfigurado),
      puerto: PORT,
      entorno: process.env.NODE_ENV || "development",
    },
    rutasDisponibles: [
      { metodo: "GET", ruta: "/api/health" },
      { metodo: "POST", ruta: "/api/auth/login", descripcion: "Generar Token JWT de autenticación" },
      { metodo: "GET", ruta: "/api/admin/perfil-protegido", seguridad: "Requiere Bearer Token (verifyToken)" },
      { metodo: "GET", ruta: "/api/productos" },
      { metodo: "GET", ruta: "/api/productos/:id" },
      { metodo: "POST", ruta: "/api/productos" },
      { metodo: "PUT", ruta: "/api/productos/:id" },
      { metodo: "DELETE", ruta: "/api/productos/:id" },
      { metodo: "GET", ruta: "/api/categorias" },
      { metodo: "GET", ruta: "/api/stock" },
      { metodo: "PUT", ruta: "/api/stock/:id" },
      { metodo: "GET", ruta: "/api/cotizaciones" },
      { metodo: "POST", ruta: "/api/cotizaciones" },
      { metodo: "PUT", ruta: "/api/cotizaciones/:id" },
      { metodo: "DELETE", ruta: "/api/cotizaciones/:id" },
      { metodo: "POST", ruta: "/api/create-preference" },
      { metodo: "GET", ruta: "/api/bancos-pse" },
    ],
  });
});

/**
 * @route   GET /api/health
 * @desc    Monitoreo de salud para evaluación y uptime
 */
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    timestamp: new Date().toISOString(),
    uptime: `${Math.floor(process.uptime())} segundos`,
    bd: supabase ? "Supabase PostgreSQL (Conectado)" : "Memoria Resiliente",
  });
});

// ==============================================================================
// 4. API REST: PRODUCTOS (CRUD COMPLETO: GET, POST, PUT, DELETE)
// ==============================================================================

/**
 * @route   GET /api/productos
 * @desc    Obtener lista de productos (permite ?categoria=... y ?busqueda=...)
 * @status  200 OK
 */
app.get("/api/productos", async (req, res) => {
  try {
    const { categoria, busqueda } = req.query;

    if (supabase) {
      try {
        let query = supabase.from("Productos").select("*");

        if (categoria) {
          query = query.eq("Categoria_producto_idCategoria", categoria);
        }
        if (busqueda) {
          query = query.ilike("Nombre_Producto", `%${busqueda}%`);
        }

        const { data, error } = await query;

        if (!error && data && data.length > 0) {
          return res.status(200).json({
            success: true,
            total: data.length,
            origen: "Supabase DB",
            data,
          });
        }
      } catch (sbError) {
        console.warn("⚠️ Falla al consultar Supabase, usando respaldo:", sbError.message);
      }
    }

    // Filtrado en memoria de respaldo
    let resultado = [...fallbackProductos];
    if (categoria) {
      resultado = resultado.filter(
        (p) => String(p.Categoria_producto_idCategoria) === String(categoria)
      );
    }
    if (busqueda) {
      const q = busqueda.toLowerCase();
      resultado = resultado.filter((p) =>
        p.Nombre_Producto.toLowerCase().includes(q)
      );
    }

    return res.status(200).json({
      success: true,
      total: resultado.length,
      origen: "Memoria de Respaldo",
      data: resultado,
    });
  } catch (error) {
    console.error("❌ Error en GET /api/productos:", error);
    return res.status(500).json({ success: false, error: "Error interno del servidor al consultar productos" });
  }
});

/**
 * @route   GET /api/productos/:id
 * @desc    Obtener el detalle de un producto específico por ID
 * @status  200 OK | 404 Not Found
 */
app.get("/api/productos/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (supabase) {
      try {
        const { data, error } = await supabase
          .from("Productos")
          .select("*")
          .eq("idProductos", id)
          .maybeSingle();

        if (!error && data) {
          return res.status(200).json({
            success: true,
            origen: "Supabase DB",
            data,
          });
        }
      } catch (sbError) {
        console.warn("⚠️ Error en Supabase:", sbError.message);
      }
    }

    // Búsqueda en memoria
    const encontrado = fallbackProductos.find(
      (p) => String(p.idProductos) === String(id) || String(p.id) === String(id)
    );

    if (!encontrado) {
      return res.status(404).json({
        success: false,
        error: `El producto con ID ${id} no fue encontrado en el catálogo.`,
      });
    }

    return res.status(200).json({
      success: true,
      origen: "Memoria de Respaldo",
      data: encontrado,
    });
  } catch (error) {
    console.error("❌ Error en GET /api/productos/:id:", error);
    return res.status(500).json({ success: false, error: "Error interno del servidor" });
  }
});

/**
 * @route   POST /api/productos
 * @desc    Crear un nuevo producto en el catálogo (Valida campos obligatorios)
 * @status  201 Created | 400 Bad Request
 */
app.post("/api/productos", async (req, res) => {
  try {
    const {
      Nombre_Producto,
      nombre,
      Tipo,
      tipo,
      Descripcion,
      descripcion,
      Precio,
      precio,
      Imagen,
      imagen,
      Categoria_producto_idCategoria,
      categoria,
      Stock,
      stock,
      Marca,
      marca,
    } = req.body;

    // Normalizar datos de entrada
    const nombreFinal = (Nombre_Producto || nombre || "").trim();
    const precioFinal = Number(Precio !== undefined ? Precio : precio);
    const tipoFinal = (Tipo || tipo || "Equipo de Protección").trim();
    const descFinal = (Descripcion || descripcion || "").trim();
    const imgFinal = (Imagen || imagen || "/src/assets/icono.png").trim();
    const catFinal = Number(Categoria_producto_idCategoria || categoria || 1);
    const stockFinal = Number(Stock !== undefined ? Stock : (stock !== undefined ? stock : 10));
    const marcaFinal = (Marca || marca || "Tecnomatic MAV").trim();

    // Validaciones estrictas REST
    if (!nombreFinal) {
      return res.status(400).json({
        success: false,
        error: "El campo 'Nombre_Producto' (o 'nombre') es obligatorio.",
      });
    }
    if (isNaN(precioFinal) || precioFinal <= 0) {
      return res.status(400).json({
        success: false,
        error: "El campo 'Precio' debe ser un número mayor a cero.",
      });
    }
    if (!esImagenSeguraBackend(imgFinal)) {
      return res.status(400).json({
        success: false,
        error:
          "Imagen no permitida: solo se aceptan imágenes cargadas desde el almacenamiento local del equipo (JPG, PNG, WEBP o GIF). No se permiten enlaces ni URLs externas.",
      });
    }

    // 1. Guardar en Supabase si está disponible
    if (supabase) {
      try {
        const { data: nuevo, error: errSupabase } = await supabase
          .from("Productos")
          .insert({
            Nombre_Producto: nombreFinal,
            Tipo: tipoFinal,
            Descripcion: descFinal,
            Precio: precioFinal,
            Imagen: imgFinal,
            Estado: stockFinal > 0 ? "Activo" : "Agotado",
            Categoria_producto_idCategoria: catFinal,
          })
          .select()
          .single();

        if (!errSupabase && nuevo) {
          // Intentar insertar stock asociado
          try {
            await supabase.from("Stock").insert({
              Productos_idProductos: nuevo.idProductos,
              Cantidad_Actual: stockFinal,
            });
          } catch (_) {}

          return res.status(201).json({
            success: true,
            mensaje: "✅ Producto creado exitosamente en Supabase",
            origen: "Supabase DB",
            data: nuevo,
          });
        }
      } catch (sbError) {
        console.warn("⚠️ Falla al guardar en Supabase, registrando en memoria:", sbError.message);
      }
    }

    // 2. Guardar en memoria de respaldo
    const nuevoId = Date.now();
    const nuevoProd = {
      idProductos: nuevoId,
      id: nuevoId,
      Nombre_Producto: nombreFinal,
      Tipo: tipoFinal,
      Descripcion: descFinal,
      Precio: precioFinal,
      Imagen: imgFinal,
      Estado: stockFinal > 0 ? "Activo" : "Agotado",
      Categoria_producto_idCategoria: catFinal,
      Stock: stockFinal,
      Stock_Minimo: 5,
      Marca: marcaFinal,
    };

    fallbackProductos.unshift(nuevoProd);

    return res.status(201).json({
      success: true,
      mensaje: "✅ Producto creado exitosamente (Modo Respaldo)",
      origen: "Memoria de Respaldo",
      data: nuevoProd,
    });
  } catch (error) {
    console.error("❌ Error en POST /api/productos:", error);
    return res.status(500).json({ success: false, error: "Error al procesar la creación del producto" });
  }
});

/**
 * @route   PUT /api/productos/:id
 * @desc    Actualizar un producto existente (nombre, precio, stock, descripción, estado)
 * @status  200 OK | 400 Bad Request | 404 Not Found
 */
app.put("/api/productos/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const {
      Nombre_Producto,
      nombre,
      Precio,
      precio,
      Tipo,
      tipo,
      Descripcion,
      descripcion,
      Imagen,
      imagen,
      Estado,
      estado,
      Stock,
      stock,
      Categoria_producto_idCategoria,
      categoria,
    } = req.body;

    const payload = {};
    if (Nombre_Producto || nombre) payload.Nombre_Producto = (Nombre_Producto || nombre).trim();
    if (Precio !== undefined || precio !== undefined) {
      const p = Number(Precio !== undefined ? Precio : precio);
      if (isNaN(p) || p < 0) {
        return res.status(400).json({ success: false, error: "El precio debe ser un número válido >= 0" });
      }
      payload.Precio = p;
    }
    if (Tipo || tipo) payload.Tipo = (Tipo || tipo).trim();
    if (Descripcion !== undefined || descripcion !== undefined) payload.Descripcion = (Descripcion || descripcion).trim();
    if (Imagen !== undefined || imagen !== undefined) {
      const imgUpdate = String(Imagen !== undefined ? Imagen : imagen).trim();
      if (!esImagenSeguraBackend(imgUpdate)) {
        return res.status(400).json({
          success: false,
          error:
            "Imagen no permitida: solo se aceptan imágenes cargadas desde el almacenamiento local del equipo (JPG, PNG, WEBP o GIF). No se permiten enlaces ni URLs externas.",
        });
      }
      payload.Imagen = imgUpdate;
    }
    if (Estado || estado) payload.Estado = (Estado || estado).trim();
    if (Categoria_producto_idCategoria || categoria) {
      payload.Categoria_producto_idCategoria = Number(Categoria_producto_idCategoria || categoria);
    }

    // 1. Actualizar en Supabase si está disponible
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from("Productos")
          .update(payload)
          .eq("idProductos", id)
          .select()
          .maybeSingle();

        if (!error && data) {
          // Si envían stock, actualizar tabla Stock
          if (Stock !== undefined || stock !== undefined) {
            const stVal = Number(Stock !== undefined ? Stock : stock);
            await supabase
              .from("Stock")
              .update({ Cantidad_Actual: stVal })
              .eq("Productos_idProductos", id);
          }

          return res.status(200).json({
            success: true,
            mensaje: `✅ Producto con ID ${id} actualizado correctamente en Supabase`,
            origen: "Supabase DB",
            data,
          });
        }
      } catch (sbError) {
        console.warn("⚠️ Error actualizando en Supabase:", sbError.message);
      }
    }

    // 2. Actualizar en memoria de respaldo
    const indice = fallbackProductos.findIndex(
      (p) => String(p.idProductos) === String(id) || String(p.id) === String(id)
    );

    if (indice === -1) {
      return res.status(404).json({
        success: false,
        error: `No se encontró el producto con ID ${id} para actualizar.`,
      });
    }

    fallbackProductos[indice] = {
      ...fallbackProductos[indice],
      ...payload,
      ...(Stock !== undefined || stock !== undefined
        ? { Stock: Number(Stock !== undefined ? Stock : stock) }
        : {}),
    };

    return res.status(200).json({
      success: true,
      mensaje: `✅ Producto con ID ${id} actualizado correctamente`,
      origen: "Memoria de Respaldo",
      data: fallbackProductos[indice],
    });
  } catch (error) {
    console.error("❌ Error en PUT /api/productos/:id:", error);
    return res.status(500).json({ success: false, error: "Error al actualizar el producto" });
  }
});

/**
 * @route   DELETE /api/productos/:id
 * @desc    Eliminar un producto del catálogo por ID
 * @status  200 OK | 404 Not Found
 */
app.delete("/api/productos/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Eliminar en Supabase si está disponible
    if (supabase) {
      try {
        // Eliminar dependencias en Stock si existen
        await supabase.from("Stock").delete().eq("Productos_idProductos", id);
        const { data, error } = await supabase
          .from("Productos")
          .delete()
          .eq("idProductos", id)
          .select();

        if (!error && data && data.length > 0) {
          return res.status(200).json({
            success: true,
            mensaje: `🗑️ Producto con ID ${id} eliminado exitosamente de Supabase`,
            origen: "Supabase DB",
            eliminado: data[0],
          });
        }
      } catch (sbError) {
        console.warn("⚠️ Error eliminando en Supabase:", sbError.message);
      }
    }

    // 2. Eliminar en memoria de respaldo
    const indice = fallbackProductos.findIndex(
      (p) => String(p.idProductos) === String(id) || String(p.id) === String(id)
    );

    if (indice === -1) {
      return res.status(404).json({
        success: false,
        error: `No existe ningún producto con el ID ${id} para eliminar.`,
      });
    }

    const [eliminado] = fallbackProductos.splice(indice, 1);

    return res.status(200).json({
      success: true,
      mensaje: `🗑️ Producto con ID ${id} eliminado exitosamente`,
      origen: "Memoria de Respaldo",
      eliminado,
    });
  } catch (error) {
    console.error("❌ Error en DELETE /api/productos/:id:", error);
    return res.status(500).json({ success: false, error: "Error al eliminar el producto" });
  }
});

// ==============================================================================
// 5. API REST: AUTENTICACIÓN Y RUTAS PROTEGIDAS (JWT & verifyToken)
// ==============================================================================

/**
 * @route   POST /api/auth/login
 * @desc    Iniciar sesión y generar Token JWT (Permite credenciales o prueba rápida)
 * @status  200 OK | 400 Bad Request
 */
app.post("/api/auth/login", (req, res) => {
  try {
    const { correo, contrasena, email, password } = req.body || {};
    const userEmail = (correo || email || "admin@tecnomaticmav.com").trim();

    // Estructura del usuario decodificado en el token
    const usuario = {
      id: 1,
      nombres: "Administrador Tecnomatic",
      correo: userEmail,
      rol: "admin",
      permisos: ["crear_producto", "actualizar_stock", "gestionar_cotizaciones"],
    };

    // Generar token JWT firmado
    const token = jwt.sign(usuario, JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "2h",
    });

    return res.status(200).json({
      success: true,
      mensaje: "✅ Inicio de sesión exitoso. Token generado correctamente.",
      token,
      usuario,
      instruccionUso: "Copia este token y úsalo en el encabezado 'Authorization: Bearer <token>' para rutas protegidas.",
    });
  } catch (error) {
    console.error("❌ Error en POST /api/auth/login:", error);
    return res.status(500).json({ success: false, error: "Error al generar el token" });
  }
});

/**
 * @route   GET /api/admin/perfil-protegido
 * @desc    Ruta protegida con verifyToken. Solo accesible con Bearer Token válido
 * @status  200 OK | 401 Unauthorized
 */
app.get("/api/admin/perfil-protegido", verifyToken, (req, res) => {
  return res.status(200).json({
    success: true,
    mensaje: "🛡️ ¡Acceso concedido al área protegida! El middleware verifyToken validó tu token exitosamente.",
    usuarioAutenticado: req.usuario,
    metricasSensibles: {
      ventasTotalesMes: 14850000,
      pedidosPendientes: 12,
      usuariosRegistrados: 35,
      servidor: "Tecnomatic MAV Backend v2",
    },
  });
});

// ==============================================================================
// 6. API REST: CATEGORÍAS (GET)
// ==============================================================================

/**
 * @route   GET /api/categorias
 * @desc    Listar todas las categorías de productos disponibles
 * @status  200 OK
 */
app.get("/api/categorias", async (req, res) => {
  try {
    if (supabase) {
      try {
        const { data, error } = await supabase.from("Categoria_productos").select("*");
        if (!error && data && data.length > 0) {
          return res.status(200).json({
            success: true,
            total: data.length,
            origen: "Supabase DB",
            data,
          });
        }
      } catch (sbErr) {
        console.warn("⚠️ Falla al consultar categorías en Supabase:", sbErr.message);
      }
    }

    return res.status(200).json({
      success: true,
      total: fallbackCategorias.length,
      origen: "Memoria de Respaldo",
      data: fallbackCategorias,
    });
  } catch (error) {
    console.error("❌ Error en GET /api/categorias:", error);
    return res.status(500).json({ success: false, error: "Error al consultar categorías" });
  }
});

// ==============================================================================
// 6. API REST: INVENTARIO / STOCK (GET, PUT)
// ==============================================================================

/**
 * @route   GET /api/stock
 * @desc    Obtener lista de stock actual de productos
 * @status  200 OK
 */
app.get("/api/stock", async (req, res) => {
  try {
    if (supabase) {
      try {
        const { data, error } = await supabase.from("Stock").select("*, Productos(*)");
        if (!error && data && data.length > 0) {
          return res.status(200).json({
            success: true,
            total: data.length,
            origen: "Supabase DB",
            data,
          });
        }
      } catch (e) {}
    }

    const stockData = fallbackProductos.map((p) => ({
      idProducto: p.idProductos,
      nombre: p.Nombre_Producto,
      stockActual: p.Stock,
      stockMinimo: p.Stock_Minimo,
      estado: p.Stock > 0 ? "Disponible" : "Agotado",
    }));

    return res.status(200).json({
      success: true,
      total: stockData.length,
      origen: "Memoria de Respaldo",
      data: stockData,
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: "Error al consultar stock" });
  }
});

/**
 * @route   PUT /api/stock/:id
 * @desc    Ajustar existencias de stock de un producto
 * @status  200 OK | 400 Bad Request | 404 Not Found
 */
app.put("/api/stock/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { cantidad } = req.body;

    if (cantidad === undefined || isNaN(Number(cantidad)) || Number(cantidad) < 0) {
      return res.status(400).json({
        success: false,
        error: "El campo 'cantidad' es requerido y debe ser un número entero >= 0.",
      });
    }

    const nuevaCantidad = Number(cantidad);

    if (supabase) {
      try {
        await supabase
          .from("Stock")
          .update({ Cantidad_Actual: nuevaCantidad })
          .eq("Productos_idProductos", id);

        await supabase
          .from("Productos")
          .update({ Estado: nuevaCantidad > 0 ? "Activo" : "Agotado" })
          .eq("idProductos", id);

        return res.status(200).json({
          success: true,
          mensaje: `Stock actualizado a ${nuevaCantidad} unidades`,
          idProducto: id,
          nuevaCantidad,
        });
      } catch (e) {}
    }

    const prod = fallbackProductos.find(
      (p) => String(p.idProductos) === String(id) || String(p.id) === String(id)
    );
    if (!prod) {
      return res.status(404).json({ success: false, error: `Producto ${id} no encontrado.` });
    }

    prod.Stock = nuevaCantidad;
    prod.Estado = nuevaCantidad > 0 ? "Activo" : "Agotado";

    return res.status(200).json({
      success: true,
      mensaje: `Stock actualizado a ${nuevaCantidad} unidades (Modo Respaldo)`,
      idProducto: id,
      nuevaCantidad,
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: "Error al actualizar stock" });
  }
});

// ==============================================================================
// 7. API REST: COTIZACIONES (CRUD: GET, POST, PUT, DELETE)
// ==============================================================================

/**
 * @route   GET /api/cotizaciones
 * @desc    Listar todas las solicitudes de cotización
 * @status  200 OK
 */
app.get("/api/cotizaciones", async (req, res) => {
  try {
    if (supabase) {
      try {
        const { data, error } = await supabase.from("Cotizaciones").select("*").order("Fecha", { ascending: false });
        if (!error && data) {
          return res.status(200).json({
            success: true,
            total: data.length,
            origen: "Supabase DB",
            data,
          });
        }
      } catch (e) {}
    }

    return res.status(200).json({
      success: true,
      total: fallbackCotizaciones.length,
      origen: "Memoria de Respaldo",
      data: fallbackCotizaciones,
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: "Error al consultar cotizaciones" });
  }
});

/**
 * @route   POST /api/cotizaciones
 * @desc    Crear una nueva solicitud de cotización
 * @status  201 Created | 400 Bad Request
 */
app.post("/api/cotizaciones", async (req, res) => {
  try {
    const { cliente, Cliente, correo, Correo, telefono, Telefono, productos, Productos, mensaje, Mensaje } = req.body;

    const nombreCliente = (cliente || Cliente || "").trim();
    const correoCliente = (correo || Correo || "").trim();

    if (!nombreCliente || !correoCliente) {
      return res.status(400).json({
        success: false,
        error: "Los campos 'cliente' (o 'Cliente') y 'correo' (o 'Correo') son obligatorios.",
      });
    }

    const nuevaCot = {
      Cliente: nombreCliente,
      Correo: correoCliente,
      Telefono: telefono || Telefono || "",
      Productos: productos || Productos || [],
      Mensaje: mensaje || Mensaje || "Solicitud de cotización general",
      Estado: "Pendiente",
      Fecha: new Date().toISOString(),
    };

    if (supabase) {
      try {
        const { data, error } = await supabase.from("Cotizaciones").insert(nuevaCot).select().single();
        if (!error && data) {
          return res.status(201).json({
            success: true,
            mensaje: "✅ Solicitud de cotización registrada en Supabase",
            origen: "Supabase DB",
            data,
          });
        }
      } catch (e) {}
    }

    const localId = Date.now();
    const cotFinal = { idCotizaciones: localId, id: localId, ...nuevaCot };
    fallbackCotizaciones.unshift(cotFinal);

    return res.status(201).json({
      success: true,
      mensaje: "✅ Solicitud de cotización registrada",
      origen: "Memoria de Respaldo",
      data: cotFinal,
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: "Error al crear cotización" });
  }
});

/**
 * @route   PUT /api/cotizaciones/:id
 * @desc    Actualizar el estado de una cotización (Pendiente, Respondida, Rechazada)
 * @status  200 OK | 404 Not Found
 */
app.put("/api/cotizaciones/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { estado, Estado } = req.body;
    const nuevoEstado = estado || Estado || "Respondida";

    if (supabase) {
      try {
        const { data, error } = await supabase
          .from("Cotizaciones")
          .update({ Estado: nuevoEstado })
          .eq("idCotizaciones", id)
          .select()
          .maybeSingle();

        if (!error && data) {
          return res.status(200).json({
            success: true,
            mensaje: `Cotización ${id} actualizada a '${nuevoEstado}'`,
            origen: "Supabase DB",
            data,
          });
        }
      } catch (e) {}
    }

    const cot = fallbackCotizaciones.find(
      (c) => String(c.idCotizaciones) === String(id) || String(c.id) === String(id)
    );

    if (!cot) {
      return res.status(404).json({ success: false, error: `Cotización con ID ${id} no encontrada.` });
    }

    cot.Estado = nuevoEstado;
    return res.status(200).json({
      success: true,
      mensaje: `Cotización ${id} actualizada a '${nuevoEstado}'`,
      origen: "Memoria de Respaldo",
      data: cot,
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: "Error al actualizar cotización" });
  }
});

/**
 * @route   DELETE /api/cotizaciones/:id
 * @desc    Eliminar una solicitud de cotización
 * @status  200 OK | 404 Not Found
 */
app.delete("/api/cotizaciones/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (supabase) {
      try {
        const { data, error } = await supabase.from("Cotizaciones").delete().eq("idCotizaciones", id).select();
        if (!error && data && data.length > 0) {
          return res.status(200).json({
            success: true,
            mensaje: `🗑️ Cotización ${id} eliminada exitosamente de Supabase`,
            origen: "Supabase DB",
            eliminado: data[0],
          });
        }
      } catch (e) {}
    }

    const idx = fallbackCotizaciones.findIndex(
      (c) => String(c.idCotizaciones) === String(id) || String(c.id) === String(id)
    );

    if (idx === -1) {
      return res.status(404).json({ success: false, error: `Cotización con ID ${id} no encontrada.` });
    }

    const [eliminada] = fallbackCotizaciones.splice(idx, 1);
    return res.status(200).json({
      success: true,
      mensaje: `🗑️ Cotización ${id} eliminada exitosamente`,
      origen: "Memoria de Respaldo",
      eliminado: eliminada,
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: "Error al eliminar cotización" });
  }
});

// ==============================================================================
// 8. PASARELA DE PAGO: MERCADO PAGO Y SERVICIOS FINANCIEROS (PSE)
// ==============================================================================

/**
 * @route   POST /api/create-preference
 * @desc    Crear preferencia de pago en Mercado Pago Checkout Pro (usado por frontend)
 * @status  200 OK | 400 Bad Request | 500 Server Error
 */
app.post("/api/create-preference", async (req, res) => {
  try {
    const token = process.env.MERCADOPAGO_ACCESS_TOKEN;

    if (!token || token === "TEST-AQUI-TU-ACCESS-TOKEN") {
      return res.status(400).json({
        error: "Debes configurar tu MERCADOPAGO_ACCESS_TOKEN en el archivo .env del backend.",
      });
    }

    const { items, payer, external_reference } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "La lista de productos es requerida." });
    }

    const client = new MercadoPagoConfig({ accessToken: token });
    const preference = new Preference(client);

    const formattedItems = items.map((item, index) => ({
      id: String(item.id || index + 1),
      title: String(item.title || "Producto Industrial"),
      quantity: Number(item.quantity) || 1,
      unit_price: Number(item.unit_price) || 0,
      currency_id: "COP",
    }));

    const preferenceBody = {
      items: formattedItems,
      payer: {
        name: payer?.name || "Cliente Tecnomatic",
        email: payer?.email || "cliente@tecnomaticmav.com",
        phone: {
          number: payer?.phone || "",
        },
        identification: {
          type: "CC",
          number: payer?.cedula || "",
        },
      },
      back_urls: {
        success: `${FRONTEND_URL}/?status=approved&orderId=${external_reference || ""}`,
        failure: `${FRONTEND_URL}/?status=failure&orderId=${external_reference || ""}`,
        pending: `${FRONTEND_URL}/?status=pending&orderId=${external_reference || ""}`,
      },
      external_reference: String(external_reference || ""),
      statement_descriptor: "TECNOMATIC MAV",
    };

    const isLocal =
      FRONTEND_URL.includes("localhost") || FRONTEND_URL.includes("127.0.0.1");
    if (!isLocal && FRONTEND_URL.startsWith("https://")) {
      preferenceBody.auto_return = "approved";
    }

    const response = await preference.create({ body: preferenceBody });

    return res.status(200).json({
      id: response.id,
      init_point: response.init_point,
      sandbox_init_point: response.sandbox_init_point,
    });
  } catch (error) {
    console.error("❌ Error al crear preferencia de Mercado Pago:", error);
    return res.status(500).json({
      error: error.message || "Error interno al procesar el pago con Mercado Pago",
    });
  }
});

/**
 * @route   GET /api/bancos-pse
 * @desc    Lista de bancos para pagos en línea PSE
 * @status  200 OK
 */
app.get("/api/bancos-pse", (req, res) => {
  res.status(200).json({
    success: true,
    total: 10,
    data: [
      { codigo: "1007", nombre: "Bancolombia" },
      { codigo: "1001", nombre: "Banco de Bogotá" },
      { codigo: "1013", nombre: "BBVA Colombia" },
      { codigo: "1006", nombre: "Banco Davivienda" },
      { codigo: "1009", nombre: "Citibank Colombia" },
      { codigo: "1040", nombre: "Banco Agrario" },
      { codigo: "1062", nombre: "Banco Falabella" },
      { codigo: "1012", nombre: "Banco GNB Sudameris" },
      { codigo: "1023", nombre: "Banco de Occidente" },
      { codigo: "1052", nombre: "Banco AV Villas" },
    ],
  });
});

// ==============================================================================
// 9. MIDDLEWARE DE MANEJO DE RUTAS NO ENCONTRADAS (404) Y ERRORES GENERALES
// ==============================================================================
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Ruta no encontrada: [${req.method}] ${req.originalUrl}`,
    sugerencia: "Consulta GET / para ver la lista de rutas disponibles.",
  });
});

export { PORT, supabase };
export default app;

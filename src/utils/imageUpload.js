import { supabase, isSupabaseConfigured, SUPABASE_URL } from "../lib/supabase";
import iconoImg from "../assets/icono.png";
import botasImg from "../assets/shopping.webp";
import chaquetaindusImg from "../assets/chaquetaindus.jfif";
import cascoImg from "../assets/casco2.webp";
import guantesImg from "../assets/guantes2.jpg";

// Mapa de activos locales empaquetados por Vite (funciona en dev y en build de producción)
const LOCAL_ASSETS_MAP = import.meta.glob(
  "../assets/*.{jpg,jpeg,png,webp,gif,jfif}",
  { eager: true, import: "default" }
);

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

export const ALLOWED_IMAGE_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
];

export const ACCEPT_IMAGE_ATTR =
  ".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif";

export const MAX_IMAGE_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const DEFAULT_PRODUCT_IMAGE_PATH = "/src/assets/icono.png";
export const DEFAULT_IMAGE_FALLBACK = iconoImg;

const STORAGE_BUCKET =
  import.meta.env.VITE_SUPABASE_STORAGE_BUCKET || "imagenes-productos";

// Evita reintentos repetidos si el bucket opcional aún no ha sido creado en Supabase
let storageBucketUnavailable = false;

const SAFE_DATA_IMAGE_REGEX =
  /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i;

const SAFE_LOCAL_ASSET_REGEX =
  /^\/(?:src\/)?assets\/[a-zA-Z0-9._-]+\.(?:jpg|jpeg|png|webp|gif|jfif)$/i;

const SAFE_STORAGE_EXT_REGEX = /\.(?:jpg|jpeg|png|webp|gif)(?:\?.*)?$/i;

/**
 * Verifica que el valor de una imagen provenga únicamente de:
 * 1. Una imagen raster sanitizada en base64 cargada desde el equipo (JPG/PNG/WEBP/GIF).
 * 2. Un activo local interno del proyecto (/src/assets/...).
 * 3. El bucket de Supabase Storage del propio proyecto configurado.
 *
 * Bloquea enlaces externos arbitrarios, javascript:, vbscript:, data:text/html y SVG (riesgo XSS).
 */
export const esImagenSegura = (src) => {
  if (typeof src !== "string") return false;
  const valor = src.trim();
  if (!valor) return false;

  // Bloquear caracteres de inyección o traversal
  if (/[<>"'`]/.test(valor) || valor.includes("..")) return false;

  // 1. Data URL raster segura (sin SVG ni HTML)
  if (SAFE_DATA_IMAGE_REGEX.test(valor)) {
    return true;
  }

  // 2. Activo local interno de la aplicación
  if (SAFE_LOCAL_ASSET_REGEX.test(valor)) {
    return true;
  }

  // 3. URL pública exclusiva del Storage de Supabase configurado para este proyecto
  if (isSupabaseConfigured() && SUPABASE_URL) {
    try {
      const base = new URL(SUPABASE_URL);
      const parsed = new URL(valor);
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

/**
 * Valida una imagen antes de persistirla en Supabase o localStorage.
 * Lanza un error si se intenta guardar un enlace/URL externo o malicioso.
 */
export const validarImagenParaGuardar = (
  src,
  { permitirVacio = false } = {}
) => {
  if (src === null || src === undefined || String(src).trim() === "") {
    return permitirVacio ? null : DEFAULT_PRODUCT_IMAGE_PATH;
  }

  const valor = String(src).trim();
  if (!esImagenSegura(valor)) {
    throw new Error(
      "Imagen no permitida: solo se aceptan imágenes cargadas desde el almacenamiento del computador (JPG, PNG, WEBP o GIF). No se permiten enlaces ni URLs externas."
    );
  }
  return valor;
};

/**
 * Resuelve rutas locales tipo "/src/assets/casco.jpg" al asset real empaquetado por Vite.
 */
export const resolverAssetLocal = (ruta) => {
  if (typeof ruta !== "string") return null;
  const limpia = ruta.trim();
  const match = limpia.match(/\/(?:src\/)?assets\/([a-zA-Z0-9._-]+)$/);
  if (!match) return null;

  const clave = `../assets/${match[1]}`;
  return LOCAL_ASSETS_MAP[clave] || null;
};

/**
 * Resuelve de forma segura la imagen de un producto para renderizar en <img>.
 * Da prioridad a imágenes subidas por el administrador y bloquea URLs externas maliciosas.
 */
export const resolverImagenProducto = (producto) => {
  const img =
    typeof producto === "string"
      ? producto.trim()
      : String(producto?.Imagen || producto?.imagen || "").trim();

  // 1. Si hay una imagen segura explícita y distinta del ícono por defecto
  if (img && esImagenSegura(img)) {
    if (SAFE_DATA_IMAGE_REGEX.test(img)) {
      return img;
    }
    if (SAFE_LOCAL_ASSET_REGEX.test(img)) {
      const resuelta = resolverAssetLocal(img);
      if (resuelta && img !== DEFAULT_PRODUCT_IMAGE_PATH) {
        return resuelta;
      }
    } else {
      // URL verificada de Supabase Storage de este proyecto
      return img;
    }
  }

  // 2. Respaldo semántico local por nombre de producto si no tiene foto propia
  const nombre = String(
    typeof producto === "object" && producto !== null
      ? producto.Nombre_Producto || producto.nombre || ""
      : ""
  ).toLowerCase();

  if (nombre.includes("chaqueta")) return chaquetaindusImg;
  if (nombre.includes("bota")) return botasImg;
  if (nombre.includes("guante")) return guantesImg;
  if (nombre.includes("casco")) return cascoImg;

  return iconoImg;
};

/**
 * Valida y resuelve de forma segura una imagen de evidencia o galería.
 * Retorna null si la fuente no es segura (bloquea URLs externas maliciosas).
 */
export const resolverImagenEvidencia = (src) => {
  if (!src || !esImagenSegura(src)) return null;
  const valor = src.trim();
  if (SAFE_LOCAL_ASSET_REGEX.test(valor)) {
    return resolverAssetLocal(valor) || iconoImg;
  }
  return valor;
};

/**
 * Lee los bytes mágicos (cabecera binaria) de un archivo local para confirmar
 * que realmente es una imagen válida (JPG, PNG, WEBP o GIF) y no un archivo malicioso renombrado.
 */
export const verificarFirmaArchivo = async (file) => {
  const buffer = await file.slice(0, 12).arrayBuffer();
  const bytes = new Uint8Array(buffer);

  if (bytes.length < 4) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  // GIF: 47 49 46 38 (GIF8)
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38
  ) {
    return "image/gif";
  }

  // WEBP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }

  return null;
};

const cargarElementoImagen = (file) =>
  new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(
        new Error(
          "El archivo seleccionado está dañado o no es una imagen válida."
        )
      );
    };

    img.src = objectUrl;
  });

const canvasABlob = (canvas, mimeType, quality) =>
  new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });

const blobADataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ""));
    reader.onerror = () =>
      reject(new Error("No se pudo leer la imagen procesada."));
    reader.readAsDataURL(blob);
  });

/**
 * Valida estrictamente un archivo del almacenamiento local y lo re-codifica
 * mediante HTML5 Canvas para eliminar metadatos EXIF y posibles cargas maliciosas ocultas.
 */
export const procesarArchivoImagenLocal = async (
  file,
  { maxDimension = 800, quality = 0.82 } = {}
) => {
  if (!(file instanceof File)) {
    throw new Error("Debes seleccionar un archivo de imagen desde tu equipo.");
  }

  if (file.size <= 0) {
    throw new Error("El archivo seleccionado está vacío.");
  }

  if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
    const mb = (MAX_IMAGE_FILE_SIZE_BYTES / (1024 * 1024)).toFixed(0);
    throw new Error(`La imagen supera el límite permitido de ${mb} MB.`);
  }

  const nombre = (file.name || "").toLowerCase();
  const extensionValida = ALLOWED_IMAGE_EXTENSIONS.some((ext) =>
    nombre.endsWith(ext)
  );
  if (!extensionValida) {
    throw new Error(
      "Formato no permitido. Usa únicamente archivos JPG, PNG, WEBP o GIF (no se permite SVG ni ejecutables)."
    );
  }

  if (file.type && !ALLOWED_IMAGE_MIME_TYPES.includes(file.type.toLowerCase())) {
    throw new Error(
      "Tipo de archivo no permitido. Selecciona una imagen JPG, PNG, WEBP o GIF válida."
    );
  }

  const firmaDetectada = await verificarFirmaArchivo(file);
  if (!firmaDetectada) {
    throw new Error(
      "El contenido del archivo no corresponde a una imagen auténtica (JPG, PNG, WEBP o GIF)."
    );
  }

  const img = await cargarElementoImagen(file);
  const { naturalWidth, naturalHeight } = img;

  if (!naturalWidth || !naturalHeight) {
    throw new Error("No se pudieron determinar las dimensiones de la imagen.");
  }

  if (naturalWidth > 10000 || naturalHeight > 10000) {
    throw new Error("Las dimensiones de la imagen son demasiado grandes.");
  }

  const escala = Math.min(1, maxDimension / Math.max(naturalWidth, naturalHeight));
  const width = Math.max(1, Math.round(naturalWidth * escala));
  const height = Math.max(1, Math.round(naturalHeight * escala));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Tu navegador no soporta el procesamiento seguro de imágenes.");
  }

  // Re-dibujar en canvas limpia cualquier payload/metadato oculto
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  // Intentar exportar a WebP (soporta transparencia y es muy ligero), con respaldo JPEG/PNG
  let outputMime = "image/webp";
  let outputExt = "webp";
  let blob = await canvasABlob(canvas, outputMime, quality);

  if (!blob || blob.type !== "image/webp") {
    const esPng = firmaDetectada === "image/png";
    outputMime = esPng ? "image/png" : "image/jpeg";
    outputExt = esPng ? "png" : "jpg";
    blob = await canvasABlob(canvas, outputMime, esPng ? undefined : quality);
  }

  if (!blob) {
    throw new Error("No se pudo optimizar la imagen seleccionada.");
  }

  const dataUrl = await blobADataUrl(blob);
  if (!esImagenSegura(dataUrl)) {
    throw new Error("La imagen procesada no superó la validación de seguridad.");
  }

  return {
    dataUrl,
    blob,
    mimeType: outputMime,
    extension: outputExt,
    width,
    height,
    sizeBytes: blob.size,
    originalName: file.name,
  };
};

/**
 * Procesa de forma segura una imagen local del computador y la almacena:
 * - Si Supabase Storage tiene el bucket configurado, la sube ahí y devuelve su URL segura.
 * - En caso contrario (o modo local), devuelve la imagen optimizada y sanitizada en Base64.
 */
export const subirImagenLocal = async (
  file,
  carpeta = "productos",
  opciones = {}
) => {
  const procesada = await procesarArchivoImagenLocal(file, opciones);

  if (isSupabaseConfigured() && !storageBucketUnavailable) {
    try {
      const carpetaSegura = String(carpeta || "productos").replace(
        /[^a-zA-Z0-9_-]/g,
        ""
      );
      const idUnico =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      const rutaArchivo = `${carpetaSegura}/${idUnico}.${procesada.extension}`;

      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(rutaArchivo, procesada.blob, {
          contentType: procesada.mimeType,
          cacheControl: "3600",
          upsert: false,
        });

      if (!uploadError) {
        const { data: urlData } = supabase.storage
          .from(STORAGE_BUCKET)
          .getPublicUrl(rutaArchivo);

        if (urlData?.publicUrl && esImagenSegura(urlData.publicUrl)) {
          return {
            ...procesada,
            url: urlData.publicUrl,
            storage: "supabase-storage",
          };
        }
      } else {
        // Si el bucket aún no existe o no tiene permisos, usamos almacenamiento directo optimizado
        storageBucketUnavailable = true;
      }
    } catch {
      storageBucketUnavailable = true;
    }
  }

  return {
    ...procesada,
    url: procesada.dataUrl,
    storage: "inline-base64",
  };
};

export const formatearTamanoArchivo = (bytes) => {
  if (!bytes || bytes <= 0) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

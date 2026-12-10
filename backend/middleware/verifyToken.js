import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "tecnomatic_jwt_secret_key_academica_2026";

/**
 * Middleware para verificar tokens JWT en rutas protegidas
 * Requiere el header: Authorization: Bearer <token>
 */
export function verifyToken(req, res, next) {
  // 1. Obtener el header Authorization (insensible a mayúsculas)
  const authHeader = req.headers["authorization"] || req.headers["Authorization"];

  if (!authHeader) {
    return res.status(401).json({
      success: false,
      message: "Acceso denegado. Token no proporcionado.",
      detalle: "Debes incluir el encabezado 'Authorization: Bearer <token>' para acceder a este recurso.",
    });
  }

  // 2. Extraer el token después de 'Bearer '
  const partes = authHeader.trim().split(" ");
  if (partes.length !== 2 || partes[0].toLowerCase() !== "bearer") {
    return res.status(401).json({
      success: false,
      message: "Formato de autorización inválido.",
      detalle: "El formato requerido es: 'Bearer <token>'.",
    });
  }

  const token = partes[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Token inválido o vacío.",
    });
  }

  // 3. Verificar validez y expiración del token con JWT_SECRET
  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    // Adjuntar los datos decodificados del usuario a la request
    req.usuario = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Token inválido o expirado.",
      error: error.message,
    });
  }
}

export default verifyToken;

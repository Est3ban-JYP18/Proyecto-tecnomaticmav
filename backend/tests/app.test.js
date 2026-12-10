import { describe, test, expect } from "@jest/globals";
import request from "supertest";
import app from "../app.js";

describe("API REST Tecnomatic MAV (Pruebas Jest + Supertest)", () => {
  test("GET /api/health responde 200 y confirma el estado del servidor", async () => {
    const res = await request(app).get("/api/health");

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.bd).toBe("Memoria Resiliente");
  });

  describe("RF01 - Inicio de sesión y rutas protegidas con JWT", () => {
    test("POST /api/auth/login genera un token JWT válido", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ correo: "admin@tecnomaticmav.com", contrasena: "admin123" });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeTruthy();
      expect(res.body.usuario.rol).toBe("admin");
    });

    test("GET /api/admin/perfil-protegido rechaza peticiones sin token (401)", async () => {
      const res = await request(app).get("/api/admin/perfil-protegido");

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    test("GET /api/admin/perfil-protegido permite el acceso con Bearer Token válido", async () => {
      const loginRes = await request(app)
        .post("/api/auth/login")
        .send({ correo: "admin@tecnomaticmav.com", contrasena: "admin123" });

      const token = loginRes.body.token;
      const res = await request(app)
        .get("/api/admin/perfil-protegido")
        .set("Authorization", `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.usuarioAutenticado.correo).toBe("admin@tecnomaticmav.com");
    });
  });

  describe("RF02 y RF09 - Gestión, consulta y filtros de productos", () => {
    let productoCreadoId;

    test("GET /api/productos lista los productos disponibles", async () => {
      const res = await request(app).get("/api/productos");

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
    });

    test("GET /api/productos?busqueda=Casco filtra productos por palabra clave", async () => {
      const res = await request(app).get("/api/productos?busqueda=Casco");

      expect(res.statusCode).toBe(200);
      expect(res.body.data.every((p) => p.Nombre_Producto.toLowerCase().includes("casco"))).toBe(true);
    });

    test("POST /api/productos rechaza producto sin nombre o con URL externa insegura", async () => {
      const sinNombre = await request(app)
        .post("/api/productos")
        .send({ Precio: 25000 });
      expect(sinNombre.statusCode).toBe(400);

      const urlExterna = await request(app)
        .post("/api/productos")
        .send({
          Nombre_Producto: "Guante de Prueba",
          Precio: 25000,
          Imagen: "https://sitio-externo.com/foto.png",
        });
      expect(urlExterna.statusCode).toBe(400);
    });

    test("POST, PUT y DELETE /api/productos completan el ciclo CRUD", async () => {
      const creado = await request(app)
        .post("/api/productos")
        .send({
          Nombre_Producto: "Chaleco Prueba Jest",
          Precio: 55000,
          Stock: 12,
          Imagen: "/src/assets/chalecos.jpg",
          Categoria_producto_idCategoria: 1,
        });

      expect(creado.statusCode).toBe(201);
      expect(creado.body.success).toBe(true);
      productoCreadoId = creado.body.data.idProductos;

      const actualizado = await request(app)
        .put(`/api/productos/${productoCreadoId}`)
        .send({ Precio: 60000, Nombre_Producto: "Chaleco Prueba Actualizado" });

      expect(actualizado.statusCode).toBe(200);
      expect(actualizado.body.data.Precio).toBe(60000);

      const eliminado = await request(app).delete(`/api/productos/${productoCreadoId}`);
      expect(eliminado.statusCode).toBe(200);

      const consultaEliminado = await request(app).get(`/api/productos/${productoCreadoId}`);
      expect(consultaEliminado.statusCode).toBe(404);
    });
  });

  describe("RF03 - Gestión de inventario y stock", () => {
    test("GET /api/stock consulta las existencias actuales", async () => {
      const res = await request(app).get("/api/stock");

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data[0]).toHaveProperty("stockActual");
    });

    test("PUT /api/stock/:id actualiza unidades y rechaza cantidades negativas", async () => {
      const invalido = await request(app)
        .put("/api/stock/1")
        .send({ cantidad: -5 });
      expect(invalido.statusCode).toBe(400);

      const actualizado = await request(app)
        .put("/api/stock/1")
        .send({ cantidad: 18 });
      expect(actualizado.statusCode).toBe(200);
      expect(actualizado.body.nuevaCantidad).toBe(18);
    });
  });

  describe("Cotizaciones empresariales (API REST)", () => {
    let cotizacionId;

    test("POST, GET, PUT y DELETE /api/cotizaciones funcionan correctamente", async () => {
      const invalida = await request(app)
        .post("/api/cotizaciones")
        .send({ cliente: "" });
      expect(invalida.statusCode).toBe(400);

      const creada = await request(app)
        .post("/api/cotizaciones")
        .send({
          cliente: "Empresa Seguridad S.A.S.",
          correo: "compras@seguridad.com",
          telefono: "3001234567",
          productos: [{ nombre: "Casco de Seguridad", cantidad: 10 }],
        });

      expect(creada.statusCode).toBe(201);
      cotizacionId = creada.body.data.idCotizaciones;

      const lista = await request(app).get("/api/cotizaciones");
      expect(lista.statusCode).toBe(200);
      expect(lista.body.data.some((c) => c.idCotizaciones === cotizacionId)).toBe(true);

      const actualizada = await request(app)
        .put(`/api/cotizaciones/${cotizacionId}`)
        .send({ Estado: "Respondida" });
      expect(actualizada.statusCode).toBe(200);
      expect(actualizada.body.data.Estado).toBe("Respondida");

      const eliminada = await request(app).delete(`/api/cotizaciones/${cotizacionId}`);
      expect(eliminada.statusCode).toBe(200);
    });
  });
});

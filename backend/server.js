import app, { PORT, supabase } from "./app.js";

// ==============================================================================
// 10. INICIALIZACIÓN DEL SERVIDOR
// ==============================================================================
app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`  🚀 Backend Tecnomatic MAV corriendo exitosamente`);
  console.log(`  👉 Servidor local: http://localhost:${PORT}`);
  console.log(`  👉 Documentación de rutas: http://localhost:${PORT}/`);
  console.log(`=======================================================`);
  if (
    !process.env.MERCADOPAGO_ACCESS_TOKEN ||
    process.env.MERCADOPAGO_ACCESS_TOKEN === "TEST-AQUI-TU-ACCESS-TOKEN"
  ) {
    console.log(`⚠️  AVISO: Falta configurar MERCADOPAGO_ACCESS_TOKEN en backend/.env`);
  } else {
    console.log(`✅ Pasarela Mercado Pago configurada y lista`);
  }
  if (supabase) {
    console.log(`✅ Base de datos Supabase conectada`);
  } else {
    console.log(`ℹ️  Modo memoria resiliente activo`);
  }
});

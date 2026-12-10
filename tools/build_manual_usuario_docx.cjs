const fs = require("fs");
const path = require("path");
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  Header,
  Footer,
  AlignmentType,
  PageNumber,
  WidthType,
  ShadingType,
  BorderStyle,
  ImageRun,
  HeadingLevel,
  TableOfContents,
} = require("docx");

const OUT_PATH = path.join(__dirname, "..", "Manual_de_Usuario_Tecnomatic_MAV.docx");
const LOGO_PATH = path.join(__dirname, "..", "src", "assets", "Logo.png");

// Colores institucionales
const COLOR_PRIMARY = "0047AB";   // Azul Tecnomatic MAV
const COLOR_SECONDARY = "20B2AA"; // Turquesa
const COLOR_TEXT = "1E293B";      // Gris oscuro texto
const COLOR_MUTED = "64748B";     // Gris secundario
const COLOR_LIGHT_BG = "F8FAFC";  // Fondo suave tabla
const COLOR_ALT_BG = "EAF2F8";    // Fondo filas alternas
const COLOR_BORDER = "CBD5E1";    // Borde sutil

// Configuración de bordes limpios
const borderStyleClean = {
  style: BorderStyle.SINGLE,
  size: 4,
  color: COLOR_BORDER,
};

const cellBorders = {
  top: borderStyleClean,
  bottom: borderStyleClean,
  left: borderStyleClean,
  right: borderStyleClean,
};

function createHeaderCell(text, widthPercent = 25) {
  return new TableCell({
    width: { size: widthPercent, type: WidthType.PERCENTAGE },
    shading: { fill: COLOR_PRIMARY, type: ShadingType.CLEAR },
    margins: { top: 120, bottom: 120, left: 140, right: 140 },
    borders: cellBorders,
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text,
            bold: true,
            color: "FFFFFF",
            font: "Segoe UI",
            size: 19, // 9.5pt
          }),
        ],
      }),
    ],
  });
}

function createDataCell(text, widthPercent = 25, isAlt = false, align = AlignmentType.LEFT, bold = false) {
  return new TableCell({
    width: { size: widthPercent, type: WidthType.PERCENTAGE },
    shading: { fill: isAlt ? COLOR_ALT_BG : "FFFFFF", type: ShadingType.CLEAR },
    margins: { top: 100, bottom: 100, left: 140, right: 140 },
    borders: cellBorders,
    children: [
      new Paragraph({
        alignment: align,
        children: [
          new TextRun({
            text,
            bold,
            color: COLOR_TEXT,
            font: "Segoe UI",
            size: 19, // 9.5pt
          }),
        ],
      }),
    ],
  });
}

function buildTable(headers, rows, widths) {
  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map((h, i) => createHeaderCell(h, widths[i])),
  });

  const dataRows = rows.map((row, rIdx) => {
    const isAlt = rIdx % 2 === 1;
    return new TableRow({
      children: row.map((cellText, cIdx) =>
        createDataCell(cellText, widths[cIdx], isAlt, cIdx === 0 ? AlignmentType.CENTER : AlignmentType.LEFT, cIdx === 0)
      ),
    });
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    alignment: AlignmentType.CENTER,
    rows: [headerRow, ...dataRows],
  });
}

function p(text, options = {}) {
  const { bold = false, size = 21, color = COLOR_TEXT, spaceAfter = 140, spaceBefore = 0 } = options;
  return new Paragraph({
    spacing: { after: spaceAfter, before: spaceBefore, line: 276 },
    children: [
      new TextRun({
        text,
        bold,
        color,
        font: "Segoe UI",
        size,
      }),
    ],
  });
}

function h1(title) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 140 },
    children: [
      new TextRun({
        text: title,
        bold: true,
        color: COLOR_PRIMARY,
        font: "Segoe UI",
        size: 30, // 15pt
      }),
    ],
  });
}

function h2(title) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 260, after: 100 },
    children: [
      new TextRun({
        text: title,
        bold: true,
        color: COLOR_SECONDARY,
        font: "Segoe UI",
        size: 24, // 12pt
      }),
    ],
  });
}

function h3(title) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 180, after: 80 },
    children: [
      new TextRun({
        text: title,
        bold: true,
        color: COLOR_PRIMARY,
        font: "Segoe UI",
        size: 21, // 10.5pt
      }),
    ],
  });
}

function bullet(text, boldPrefix = "") {
  const children = [];
  if (boldPrefix) {
    children.push(new TextRun({ text: boldPrefix + " ", bold: true, color: COLOR_PRIMARY, font: "Segoe UI", size: 20 }));
  }
  children.push(new TextRun({ text, color: COLOR_TEXT, font: "Segoe UI", size: 20 }));

  return new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 70, line: 260 },
    children,
  });
}

function callout(title, text) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 100, type: WidthType.PERCENTAGE },
            shading: { fill: "F0FDF4", type: ShadingType.CLEAR },
            margins: { top: 120, bottom: 120, left: 180, right: 180 },
            borders: {
              left: { style: BorderStyle.SINGLE, size: 24, color: COLOR_SECONDARY },
              top: { style: BorderStyle.NONE },
              bottom: { style: BorderStyle.NONE },
              right: { style: BorderStyle.NONE },
            },
            children: [
              new Paragraph({
                spacing: { after: 40 },
                children: [
                  new TextRun({ text: "📌 " + title, bold: true, color: COLOR_PRIMARY, font: "Segoe UI", size: 21 }),
                ],
              }),
              new Paragraph({
                spacing: { after: 0, line: 260 },
                children: [
                  new TextRun({ text, color: COLOR_TEXT, font: "Segoe UI", size: 19 }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

async function generateDocx() {
  console.log("Generando documento Word con Tabla de Contenido completa...");

  let logoImage = null;
  if (fs.existsSync(LOGO_PATH)) {
    const logoData = fs.readFileSync(LOGO_PATH);
    logoImage = new ImageRun({
      data: logoData,
      transformation: { width: 90, height: 90 },
    });
  }

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: "Segoe UI", size: 21, color: COLOR_TEXT },
        },
      },
      paragraphStyles: [
        {
          id: "Heading1",
          name: "Heading 1",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: { size: 30, bold: true, color: COLOR_PRIMARY, font: "Segoe UI" },
          paragraph: { spacing: { before: 360, after: 140 }, keepWithNext: true },
        },
        {
          id: "Heading2",
          name: "Heading 2",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: { size: 24, bold: true, color: COLOR_SECONDARY, font: "Segoe UI" },
          paragraph: { spacing: { before: 260, after: 100 }, keepWithNext: true },
        },
        {
          id: "Heading3",
          name: "Heading 3",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: { size: 21, bold: true, color: COLOR_PRIMARY, font: "Segoe UI" },
          paragraph: { spacing: { before: 180, after: 80 }, keepWithNext: true },
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1080, bottom: 1080, left: 1080, right: 1080 },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                spacing: { after: 120 },
                children: [
                  new TextRun({
                    text: "TECNOMATIC MAV  |  Manual de Usuario del Sistema  |  Versión 2.0",
                    size: 16,
                    color: COLOR_MUTED,
                    font: "Segoe UI",
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 120 },
                children: [
                  new TextRun({
                    text: "Página ",
                    size: 16,
                    color: COLOR_MUTED,
                    font: "Segoe UI",
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    size: 16,
                    color: COLOR_MUTED,
                    font: "Segoe UI",
                  }),
                  new TextRun({
                    text: " de ",
                    size: 16,
                    color: COLOR_MUTED,
                    font: "Segoe UI",
                  }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    size: 16,
                    color: COLOR_MUTED,
                    font: "Segoe UI",
                  }),
                  new TextRun({
                    text: "  •  Tecnomatic MAV S.A.S.",
                    size: 16,
                    color: COLOR_MUTED,
                    font: "Segoe UI",
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          // ======================== PORTADA ========================
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 240, after: 160 },
            children: logoImage ? [logoImage] : [],
          }),

          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 100, after: 80 },
            children: [
              new TextRun({
                text: "MANUAL DE USUARIO",
                bold: true,
                size: 52, // 26pt
                color: COLOR_PRIMARY,
                font: "Segoe UI",
              }),
            ],
          }),

          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 0, after: 160 },
            children: [
              new TextRun({
                text: "Plataforma Web de Comercio Electrónico y Administración de Dotación y EPP",
                size: 24, // 12pt
                color: COLOR_SECONDARY,
                font: "Segoe UI",
                bold: true,
              }),
            ],
          }),

          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 0, after: 280 },
            children: [
              new TextRun({
                text: "Tecnomatic MAV S.A.S.  •  Versión 2.0 (Supabase PostgreSQL / React Vite)",
                size: 20,
                color: COLOR_MUTED,
                font: "Segoe UI",
              }),
            ],
          }),

          // FICHA RESUMEN EN PORTADA
          buildTable(
            ["Atributo del Sistema", "Especificación Oficial"],
            [
              ["Software", "Plataforma de E-Commerce y Administración Tecnomatic MAV"],
              ["Propósito", "Guía operacional integral para clientes, contadores y administradores."],
              ["Roles Soportados", "Visitante, Cliente Final, Contador / Asesor POS y Administrador General."],
              ["Persistencia", "Supabase PostgreSQL en la nube con réplica y almacenamiento local de contingencia."],
              ["Pasarelas de Pago", "Mercado Pago (Tarjetas / Saldo) y PSE (Pagos Seguros en Línea bancarios)."],
              ["Facturación y Recibos", "Generador oficial de comprobantes en PDF con IVA 19% y resolución DIAN."],
              ["Fecha de Publicación", "Febrero de 2026 / Versión de Producción"],
            ],
            [30, 70]
          ),

          p("", { spaceAfter: 200 }),

          callout(
            "Objetivo del Manual",
            "Este documento proporciona instrucciones claras y detalladas para operar cada una de las funcionalidades del sistema Tecnomatic MAV, facilitando la inducción de nuevos usuarios y sirviendo como guía de referencia para auditorías y entregas operativas."
          ),

          // ======================== TABLA DE CONTENIDO ========================
          new Paragraph({ pageBreakBefore: true }),

          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 180, after: 80 },
            children: [
              new TextRun({
                text: "TABLA DE CONTENIDO",
                bold: true,
                size: 36, // 18pt
                color: COLOR_PRIMARY,
                font: "Segoe UI",
              }),
            ],
          }),

          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 0, after: 260 },
            children: [
              new TextRun({
                text: "Estructura General y Guía de Navegación del Documento",
                size: 20,
                color: COLOR_SECONDARY,
                font: "Segoe UI",
                bold: true,
              }),
            ],
          }),

          // Campo nativo de Tabla de Contenido de Word
          new TableOfContents("Tabla de Contenido Dinámica", {
            hyperlink: true,
            headingStyleRange: "1-3",
          }),

          p("", { spaceAfter: 160 }),

          // Tabla visual estructurada de capítulos para visualización inmediata en cualquier visor
          buildTable(
            ["Capítulo / Sección", "Módulo del Sistema", "Requerimiento Asociado", "Público Objetivo"],
            [
              ["1. Introducción y Alcance", "Arquitectura general y objetivos", "Marco del Proyecto", "Todos los roles"],
              ["2. Matriz de Roles y Accesos", "Control de acceso RBAC y permisos", "Seguridad del Sistema", "Todos los roles"],
              ["3. Autenticación y Cuentas", "Registro, inicio de sesión y recuperación", "RF01, RF10", "Clientes y Administradores"],
              ["4. Catálogo y Filtros EPP", "Búsqueda, filtros técnicos y comparador", "RF09, RF12", "Visitantes y Clientes"],
              ["5. Carrito de Compras", "Gestión de ítems, stock y cupones", "RF11, RF12", "Clientes"],
              ["6. Checkout y Medios de Pago", "Datos fiscales, Mercado Pago y PSE", "RF04, RF13", "Clientes"],
              ["7. Mis Pedidos y Factura PDF", "Historial, tracking y recibo oficial PDF", "RF06, RF14", "Clientes y Administradores"],
              ["8. Devoluciones y Garantías", "Asistente de radicación y evidencias", "RF07", "Clientes"],
              ["9. Panel de Resumen", "Dashboard con 4 métricas clave (KPIs)", "RF08", "Administradores"],
              ["10. Catálogo CRUD", "Gestión de productos y ficha técnica", "RF02", "Administradores"],
              ["11. Inventario y Alertas", "Kárdex, entradas/salidas y stock bajo", "RF03, RF15", "Administradores"],
              ["12. Logística de Pedidos", "Bandeja de pedidos y cambio de estado", "RF05, RF14", "Administradores"],
              ["13. Aprobación Devoluciones", "Auditoría, resolución y cupones", "RF07", "Administradores"],
              ["14. Gestión de Usuarios", "Directorio, perfiles y cambio de roles", "RF10", "Administradores"],
              ["15. Facturación POS Mostrador", "Punto de venta y liquidación directa", "Facturación Comercial", "Contador / Asesores"],
              ["16. Cotizaciones Institucionales", "Solicitudes empresariales por volumen", "Comercial B2B", "Clientes y Asesores"],
              ["17. Preguntas Frecuentes (FAQ)", "Resolución de problemas y soporte", "Soporte Técnico", "Todos los usuarios"],
            ],
            [26, 32, 22, 20]
          ),

          new Paragraph({ pageBreakBefore: true }),

          // ======================== CAPÍTULO 1 ========================
          h1("1. Introducción y Alcance del Sistema"),
          p(
            "Tecnomatic MAV es una solución web empresarial desarrollada para la gestión centralizada de elementos de protección personal (EPP), uniformes y dotaciones industriales. Integra una tienda en línea orientada a clientes corporativos e individuales con módulos logísticos, administrativos, kárdex de inventario y facturación."
          ),

          h2("1.1 Alcance del Sistema"),
          bullet("Consulta de catálogo interactivo con búsqueda en tiempo real, filtros técnicos y comparador.", "Catálogo EPP:"),
          bullet("Manejo dinámico con validación estricta de existencias en bodega física.", "Carrito de Compras:"),
          bullet("Pasarela de pagos en línea mediante Mercado Pago y débito bancario directo por PSE.", "Transacciones Seguras:"),
          bullet("Historial de órdenes, línea de tiempo logística interactiva y descarga de facturas en PDF.", "Seguimiento de Pedidos:"),
          bullet("Control de kárdex, registro de entradas y salidas de mercancía y alertas automáticas de bajo stock.", "Inventario en Tiempo Real:"),
          bullet("Panel de radicación con fotografías y módulo administrativo de aprobación o rechazo.", "Garantías y Devoluciones:"),
          bullet("Punto de venta para emitir facturas en mostrador con descuento automático de inventario.", "Facturación Mostrador (POS):"),

          // ======================== CAPÍTULO 2 ========================
          h1("2. Matriz de Roles y Niveles de Acceso"),
          p("El sistema implementa control de acceso basado en roles (RBAC) garantizando la privacidad y la integridad de los datos comerciales:"),

          buildTable(
            ["Módulo / Acción", "Visitante", "Cliente", "Contador (POS)", "Administrador"],
            [
              ["Consultar Catálogo y Fichas", "✅ Sí", "✅ Sí", "✅ Sí", "✅ Sí"],
              ["Comparar Productos", "✅ Sí", "✅ Sí", "✅ Sí", "✅ Sí"],
              ["Carrito y Compras en Línea", "Temporal", "✅ Sí", "❌ No", "❌ No"],
              ["Historial y Tracking de Pedidos", "❌ No", "✅ Sí", "❌ No", "❌ No"],
              ["Descarga de Factura PDF", "❌ No", "✅ Sí (propias)", "✅ Sí (todas)", "✅ Sí (todas)"],
              ["Solicitud de Devoluciones", "❌ No", "✅ Sí", "❌ No", "❌ No"],
              ["Panel POS Mostrador", "❌ No", "❌ No", "✅ Sí", "❌ No"],
              ["Métricas y Dashboard (KPIs)", "❌ No", "❌ No", "❌ No", "✅ Sí"],
              ["CRUD de Catálogo y Precios", "❌ No", "❌ No", "❌ No", "✅ Sí"],
              ["Kárdex y Ajustes de Stock", "❌ No", "❌ No", "❌ No", "✅ Sí"],
              ["Cambio de Estado de Pedidos", "❌ No", "❌ No", "❌ No", "✅ Sí"],
              ["Gestión de Devoluciones", "❌ No", "❌ No", "❌ No", "✅ Sí"],
              ["Gestión de Usuarios y Roles", "❌ No", "❌ No", "❌ No", "✅ Sí"],
            ],
            [32, 17, 17, 17, 17]
          ),

          new Paragraph({ pageBreakBefore: true }),

          // ======================== CAPÍTULO 3 ========================
          h1("3. Módulo de Autenticación y Cuentas (RF01, RF10)"),
          h2("3.1 Registro de Nuevos Clientes"),
          p("Para crear una cuenta en la plataforma:"),
          bullet("Haga clic en el botón 'Ingresar' en la barra superior del sistema."),
          bullet("En el formulario de acceso, seleccione el enlace inferior 'Regístrate aquí'."),
          bullet("Diligencie: Nombres completos, Apellidos, Correo electrónico, Contraseña (mínimo 6 caracteres), Teléfono de contacto, Dirección y Ciudad de despacho."),
          bullet("Presione 'Crear mi Cuenta'. El sistema verificará que el correo no esté en uso y abrirá su sesión."),

          h2("3.2 Inicio de Sesión (RF01)"),
          p("Ingrese su correo y contraseña. El sistema validará sus credenciales con Supabase Auth y configurará dinámicamente la barra de navegación según su rol asignado."),

          callout(
            "Cuentas Predeterminadas de Prueba",
            "• Administrador: admin@tecnomaticmav.com (Clave: admin123)\n• Contador / POS: contador@tecnomaticmav.com (Clave: contador123)\n• Cliente Demostración: cliente@tecnomaticmav.com (Clave: cliente123)"
          ),

          h2("3.3 Recuperación de Contraseña"),
          p("En caso de olvido de clave, seleccione '¿Olvidaste tu contraseña?' en la pantalla de login. Ingrese su correo registrado para recibir el código de verificación de 6 dígitos que le permitirá establecer una nueva contraseña segura."),

          // ======================== CAPÍTULO 4 ========================
          h1("4. Catálogo de Productos y Filtros Avanzados (RF09, RF12)"),
          p("El catálogo permite explorar el portafolio de elementos de protección personal con filtros combinables en tiempo real:"),

          bullet("Permite localizar artículos por nombre, referencia o función protectora.", "Buscador de Texto:"),
          bullet("Protección Cabeza, Auditiva, Visual, Respiratoria, Calzado y Vestuario Industrial.", "Categorías:"),
          bullet("Oculta automáticamente productos con stock en cero.", "Solo Disponibles:"),
          bullet("Permite definir topes de presupuesto para cotizaciones.", "Rango de Precios ($ COP):"),
          bullet("Filtrado por Marca (3M, Steelpro, Croydon), Material (Cuero, Nitrilo, Policarbonato) y Norma de Protección (ANSI Z87.1, Dieléctrico 18kV, N95).", "Filtros Técnicos Especiales:"),
          bullet("Permite contrastar hasta 3 productos lado a lado en especificaciones técnicas y precios.", "Comparador de Productos:"),
          bullet("Guía interactiva de medidas corporales en centímetros para calzado y uniformes.", "Recomendación de Talla:"),

          // ======================== CAPÍTULO 5 ========================
          h1("5. Carrito de Compras Industrial (RF11, RF12)"),
          p("El carrito garantiza que ninguna orden de compra supere las unidades físicas existentes en almacén:"),
          bullet("Cada combinación de producto, talla y color se registra de manera independiente.", "Variantes de Producto (RF12):"),
          bullet("Si un producto cuenta con 5 unidades en bodega, el cliente no podrá añadir 6 unidades ni aumentarlas dentro del carrito; el sistema mostrará la advertencia 'Límite de Stock Alcanzado'.", "Control Estricto de Stock (RF11):"),
          bullet("Permite introducir códigos promocionales activos (ej: PROMO10), verificando monto mínimo de compra y calculando el descuento antes del total.", "Cupones de Descuento:"),

          new Paragraph({ pageBreakBefore: true }),

          // ======================== CAPÍTULO 6 ========================
          h1("6. Checkout, Facturación y Medios de Pago (RF04, RF13)"),
          h2("6.1 Datos de Facturación y Despacho"),
          p("Para consolidar la compra, el cliente diligencia los datos fiscales y de entrega:"),
          bullet("Nombre Completo o Razón Social de la empresa."),
          bullet("Cédula de Ciudadanía o NIT tributario."),
          bullet("Teléfono de contacto directo para el operador logístico."),
          bullet("Dirección física exacta y Ciudad de entrega."),

          h2("6.2 Métodos de Pago Habilitados (RF13)"),
          bullet("Acepta tarjetas de crédito (Visa, Mastercard, Amex), tarjetas débito y saldo digital. Validación inmediata.", "Pasarela Mercado Pago:"),
          bullet("Débito electrónico de cuentas de ahorro o corrientes de cualquier entidad bancaria en Colombia (Bancolombia, Banco de Bogotá, Davivienda, etc.).", "Pasarela PSE:"),

          p("Al procesarse el pago, la orden se guarda en Supabase con estado 'Pendiente', se descuenta el stock de inmediato y se genera el número de orden consecutivo."),

          // ======================== CAPÍTULO 7 ========================
          h1("7. Historial 'Mis Pedidos' y Factura Oficial en PDF (RF06, RF14)"),
          h2("7.1 Seguimiento Logístico en Tiempo Real (RF06)"),
          p("El cliente puede acceder a 'Mis Pedidos' y presionar el botón 'Seguimiento' para auditar la orden:"),
          bullet("Etapa 1: Pago Aprobado y Orden Confirmada."),
          bullet("Etapa 2: Alistamiento de dotación y EPP en bodega central."),
          bullet("Etapa 3: En camino con la empresa transportadora asignada y número de guía."),
          bullet("Etapa 4: Pedido Entregado satisfactoriamente."),

          h2("7.2 Descarga de Factura de Venta en Formato PDF (RF14)"),
          p("Tanto en la tabla de pedidos como en el detalle individual, el cliente y el administrador disponen del botón oficial 'Descargar Factura en PDF':"),
          bullet("Emite un documento con el logotipo oficial de Tecnomatic MAV en alta resolución."),
          bullet("Número consecutivo único reglamentario (ejemplo: FACT-000105)."),
          bullet("Identificación tributaria de la empresa (NIT 901.834.120-4), régimen y dirección en Bogotá."),
          bullet("Datos del comprador: Nombre, Cédula/NIT, Teléfono, Correo y Dirección."),
          bullet("Desglose de artículos: Nombre, talla, color, unidades, precio unitario y subtotal."),
          bullet("Liquidación financiera completa: Subtotal gravable, Descuento comercial, IVA del 19% discriminado y Total a Pagar."),
          bullet("Resolución de Facturación Electrónica DIAN y notas legales de garantía."),

          callout(
            "Consejo de Impresión y Descarga",
            "Al hacer clic en el botón PDF se abre una ventana preparada para guardar como archivo PDF o imprimir físicamente. Asegúrese de tener permitidas las ventanas emergentes en su navegador."
          ),

          new Paragraph({ pageBreakBefore: true }),

          // ======================== CAPÍTULO 8 ========================
          h1("8. Módulo de Devoluciones y Garantías (RF07)"),
          h2("8.1 Radicación por Parte del Cliente"),
          p("Para gestionar garantías o cambios de productos entregados:"),
          bullet("Ingrese a 'Mis Pedidos' y presione 'Ver' en la compra respectiva."),
          bullet("Presione el botón 'Devolver' junto al producto objeto de reclamo."),
          bullet("Indique la cantidad de unidades que desea retornar."),
          bullet("Seleccione la categoría del motivo: Defecto de fábrica, Talla incorrecta, No coincide con la descripción, etc."),
          bullet("Escriba la explicación detallada y adjunte el enlace de la fotografía de evidencia."),
          bullet("Seleccione el método de reembolso deseado (saldo en cupón o reintegro al medio de pago)."),

          h2("8.2 Gestión Administrativa de Devoluciones"),
          p("En la pestaña 'Devoluciones', el administrador puede evaluar la evidencia y dictaminar:"),
          bullet("Acepta la devolución, registra notas de recepción y puede emitir un cupón promocional de compensación al cliente.", "Aprobar:"),
          bullet("Rechaza la solicitud con justificación técnica (ejemplo: uso inadecuado o superación del tiempo límite de garantía).", "Rechazar:"),

          // ======================== CAPÍTULO 9 ========================
          h1("9. Panel de Resumen Administrativo (RF08)"),
          h2("9.1 Cuadro de Mando Ejecutivo (RF08)"),
          p("Al ingresar al panel, el administrador visualiza 4 tarjetas con métricas en tiempo real:"),
          bullet("Total de referencias de dotación activas en base de datos.", "1. Total Catálogo:"),
          bullet("Órdenes recibidas pendientes de empaque y despacho.", "2. Pedidos Pendientes:"),
          bullet("Total histórico de compras despachadas con éxito.", "3. Pedidos Entregados:"),
          bullet("Suma acumulada de la facturación real del negocio ($ COP).", "4. Ingresos Totales:"),

          // ======================== CAPÍTULO 10 ========================
          h1("10. Gestión del Catálogo de Productos - CRUD (RF02)"),
          p("Desde 'Catálogo CRUD', el administrador cuenta con las herramientas operativas:"),
          bullet("Formulario para registrar nombre, descripción, precio, stock inicial, stock mínimo para alertas, marca, categoría e imagen.", "Crear Producto:"),
          bullet("Permite actualizar precios, existencias, fotografías o estado (Disponible, Agotado, Inactivo).", "Editar Producto:"),
          bullet("Configura especificaciones de homologación, materiales, certificaciones de seguridad y variantes de talla/color.", "Ficha Técnica:"),
          bullet("Envía productos descontinuados a la papelera manteniendo la integridad de las ventas históricas.", "Eliminar (Papelera):"),

          new Paragraph({ pageBreakBefore: true }),

          // ======================== CAPÍTULO 11 ========================
          h1("11. Gestión de Inventario, Kárdex y Alertas (RF03, RF15)"),
          h2("11.1 Control de Existencias en Tiempo Real (RF03)"),
          p("Ubicado en el menú 'Inventario & Stock', permite la administración rigurosa del inventario físico:"),
          bullet("Incorpora mercancía recibida por compras a fabricantes o proveedores.", "📥 Entrada de Stock:"),
          bullet("Registra retiros por mermas, deterioros o dotaciones internas de personal.", "📤 Salida de Stock:"),
          bullet("Auditoría histórica detallada con fecha, hora, tipo de movimiento, cantidad y observación.", "Kárdex Completo:"),

          h2("11.2 Sistema de Alertas de Stock Bajo (RF15)"),
          p("Cada referencia cuenta con un umbral de 'Stock Mínimo' (por defecto 5 unidades)."),
          bullet("Cuando una venta en línea o POS reduce las existencias por debajo del mínimo, el sistema dispara automáticamente la alerta de reposición."),
          bullet("El producto cambia su indicador visual a 'Stock Bajo' (amarillo) o 'Agotado' (rojo)."),
          bullet("El panel de administración notifica las referencias críticas para coordinar reabastecimiento con los proveedores."),

          // ======================== CAPÍTULO 12 ========================
          h1("12. Gestión Logística de Pedidos (RF05, RF14)"),
          p("Ubicado en el menú 'Pedidos', permite administrar el ciclo de despacho y facturación:"),
          bullet("Buscador por cliente o número de factura con filtros por estado: Todos, Pendiente, Preparando, Enviado, Entregado y Cancelado.", "Bandeja de Pedidos:"),
          bullet("Panel lateral con lista de productos, cantidades, subtotales y datos de entrega.", "Detalle de Compra:"),
          bullet("Permite avanzar el pedido a través de los estados operativos sincronizándose de inmediato con la cuenta del cliente.", "Cambio de Estado:"),
          bullet("Botón directo para generar y descargar la factura oficial en PDF.", "Emisión de Factura PDF:"),

          // ======================== CAPÍTULO 13 ========================
          h1("13. Aprobación y Resolución de Devoluciones (RF07)"),
          p("Permite evaluar las garantías radicadas por los clientes:"),
          bullet("Inspección de fotografías, factura relacionada y motivo reportado.", "Auditoría de Casos:"),
          bullet("Dictamen de aprobación con emisión opcional de cupón compensatorio.", "Resolución Favorable:"),
          bullet("Dictamen de rechazo justificado por causas ajenas a la garantía.", "Resolución Desfavorable:"),
          bullet("Posibilidad de asentar devoluciones presenciales o telefónicas por parte del administrador.", "Registro Manual:"),

          // ======================== CAPÍTULO 14 ========================
          h1("14. Administración de Usuarios y Roles (RF10)"),
          p("Permite gobernar los accesos de todo el personal:"),
          bullet("Crear administradores, contadores o clientes asignando permisos desde un formulario seguro."),
          bullet("Editar datos personales o reasignar roles según cambios organizacionales."),
          bullet("Revocar accesos o eliminar perfiles preservando la auditoría."),

          new Paragraph({ pageBreakBefore: true }),

          // ======================== CAPÍTULO 15 ========================
          h1("15. Panel de Facturación Mostrador / POS (Contador)"),
          p("Diseñado para la atención en tienda física o facturación rápida de mostrador:"),
          bullet("El usuario con rol de Contador (contador@tecnomaticmav.com) accede al módulo de Facturación."),
          bullet("Selecciona el producto del inventario, define el precio y las cantidades vendidas."),
          bullet("Presiona 'Agregar Concepto' para incorporar ítems a la factura en curso."),
          bullet("Al presionar 'Finalizar y Registrar Factura', el sistema asienta la venta en la base de datos, descuenta el stock de bodega en tiempo real y genera el comprobante."),
          bullet("Dispone del botón 'PDF' para entregar de inmediato el recibo impreso al cliente."),

          // ======================== CAPÍTULO 16 ========================
          h1("16. Cotizaciones Institucionales y Atención Empresarial"),
          p("Para compras corporativas al por mayor o dotaciones para licitaciones:"),
          bullet("Acceso público o autenticado al formulario de 'Cotizar'."),
          bullet("Selección de lista de referencias requeridas y volúmenes estimados."),
          bullet("Captura de datos de la empresa, persona de contacto y plazos de entrega."),
          bullet("Registro centralizado en la base de datos para seguimiento del equipo comercial."),

          // ======================== CAPÍTULO 17 ========================
          h1("17. Preguntas Frecuentes y Soporte Técnico"),
          p("• ¿Qué hacer si no se visualiza la ventana de impresión de la factura en PDF?"),
          p("Verifique que su navegador no esté bloqueando las ventanas emergentes (pop-ups). Habilite los permisos para el sitio de Tecnomatic MAV y vuelva a presionar el botón PDF.", { spaceBefore: 0, spaceAfter: 100 }),

          p("• ¿Cómo verificar la conexión a la base de datos?"),
          p("Observe el indicador superior en la barra de navegación: '⚡ Supabase Conectado' indica operación en la nube en tiempo real. Si observa '⚡ Supabase Demo', presione el botón para verificar sus credenciales.", { spaceBefore: 0, spaceAfter: 100 }),

          p("• Canales de Atención y Soporte:"),
          bullet("ventas@tecnomaticmav.com / soporte@tecnomaticmav.com", "Correo Institucional:"),
          bullet("+57 (1) 745-8900 / +57 300 123 4567", "Línea Telefónica / WhatsApp:"),
          bullet("Carrera 68D # 13-45, Zona Industrial, Bogotá D.C., Colombia.", "Sede Central:"),
        ],
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  try {
    fs.writeFileSync(OUT_PATH, buffer);
    console.log("¡Documento Word generado exitosamente con Tabla de Contenido en:", OUT_PATH);
  } catch (err) {
    if (err.code === "EBUSY") {
      const altPath = path.join(__dirname, "..", "Manual_de_Usuario_Tecnomatic_MAV_Con_Tabla_Contenido.docx");
      fs.writeFileSync(altPath, buffer);
      console.log("El archivo principal estaba abierto en Word. Se guardó como:", altPath);
    } else {
      throw err;
    }
  }
}

generateDocx().catch((err) => {
  console.error("Error generando documento Word:", err);
  process.exit(1);
});

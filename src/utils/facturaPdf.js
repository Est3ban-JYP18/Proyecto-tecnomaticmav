import Logo from "../assets/Logo.png";

/**
 * Genera y abre una ventana de visualización e impresión para descarga en PDF
 * de la Factura de Venta / Comprobante de Compra oficial de Tecnomatic MAV.
 * Cumple con el requerimiento RF14.
 */
export function generarFacturaPDF({ factura, detalles = [], usuario = null }) {
  const idFactura = factura.idFacturas || factura.id || "0001";
  const consecutivo = `FACT-${String(idFactura).padStart(6, "0")}`;
  
  const fechaEmision = factura.Fecha
    ? new Date(factura.Fecha).toLocaleString("es-CO", {
        dateStyle: "long",
        timeStyle: "short",
      })
    : new Date().toLocaleString("es-CO", {
        dateStyle: "long",
        timeStyle: "short",
      });

  const clienteNombre =
    factura.datosEnvio?.nombres ||
    (factura.Nombres
      ? `${factura.Nombres || ""} ${factura.Apellidos || ""}`.trim()
      : usuario?.nombre || `${usuario?.Nombres || usuario?.nombres || "Cliente"} ${usuario?.Apellidos || usuario?.apellidos || ""}`.trim());

  const clienteCedula =
    factura.datosEnvio?.cedula ||
    usuario?.cedula ||
    usuario?.Cedula ||
    "Consumidor Final (222222222222)";

  const clienteCorreo =
    factura.datosEnvio?.correo ||
    factura.Correo ||
    usuario?.correo ||
    usuario?.Correo ||
    "cliente@tecnomaticmav.com";

  const clienteTelefono =
    factura.datosEnvio?.telefono ||
    factura.Telefono ||
    usuario?.telefono ||
    usuario?.Telefono ||
    "300 000 0000";

  const clienteDireccion =
    factura.datosEnvio?.direccion ||
    usuario?.direccion ||
    usuario?.Direccion ||
    "Dirección registrada en plataforma";

  const clienteCiudad =
    factura.datosEnvio?.ciudad ||
    usuario?.ciudad ||
    usuario?.Ciudad ||
    "Bogotá D.C., Colombia";

  const metodoPago =
    factura.Metodo_Pago ||
    factura.metodoPago ||
    "Pasarela de Pago Electrónico (Mercado Pago / PSE)";

  const estadoPedido = factura.Estado || "Confirmado";

  // Cálculos de Subtotal, IVA 19% y Total
  const total = Number(factura.Total || 0);
  // En Colombia el valor con IVA incluido: base = total / 1.19, IVA = total - base
  const subtotalBase = Math.round(total / 1.19);
  const iva = total - subtotalBase;
  const descuento = Number(factura.descuento || factura.Descuento || 0);

  // Renderizar filas de artículos
  const filasArticulos = (detalles.length > 0 ? detalles : [
    {
      Nombre_Producto: "Dotación y Elementos de Protección Industrial",
      Cantidad: 1,
      Precio_Unitario: total,
      Talla: "Estándar",
      Color: "Único"
    }
  ]).map((item, index) => {
    const cant = Number(item.Cantidad || item.cantidad || 1);
    const precio = Number(item.Precio_Unitario || item.Precio || item.precio || 0);
    const sub = cant * precio;
    const talla = item.Talla || item.talla || "M";
    const color = item.Color || item.color || "Único";

    return `
      <tr>
        <td style="text-align: center; color: #64748b; font-weight: 500;">${index + 1}</td>
        <td>
          <strong style="color: #0f172a;">${item.Nombre_Producto || item.nombre || "Artículo de Dotación"}</strong>
          <div style="font-size: 11px; color: #64748b; margin-top: 2px;">
            Variante: Talla <strong>${talla}</strong> | Color <strong>${color}</strong>
          </div>
        </td>
        <td style="text-align: center; font-weight: 600;">${cant}</td>
        <td style="text-align: right;">$${precio.toLocaleString("es-CO")}</td>
        <td style="text-align: right; font-weight: 700; color: #0047AB;">$${sub.toLocaleString("es-CO")}</td>
      </tr>
    `;
  }).join("");

  const contenidoHTML = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <title>Factura ${consecutivo} - Tecnomatic MAV</title>
      <style>
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        }
        body {
          background-color: #f8fafc;
          padding: 24px;
          color: #1e293b;
        }
        .invoice-card {
          max-width: 820px;
          margin: 0 auto;
          background: #ffffff;
          border-radius: 16px;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.01);
          padding: 40px;
          border: 1px solid #e2e8f0;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          border-bottom: 2px solid #0047AB;
          padding-bottom: 24px;
          margin-bottom: 24px;
        }
        .brand {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .brand img {
          width: 54px;
          height: 54px;
          border-radius: 12px;
          object-fit: cover;
          border: 1px solid #cbd5e1;
        }
        .brand-text h1 {
          font-size: 22px;
          color: #0047AB;
          font-weight: 800;
          letter-spacing: -0.5px;
        }
        .brand-text span {
          color: #20B2AA;
        }
        .brand-text p {
          font-size: 11.5px;
          color: #64748b;
          margin-top: 2px;
        }
        .invoice-meta {
          text-align: right;
        }
        .invoice-badge {
          background: #0047AB;
          color: #ffffff;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 700;
          display: inline-block;
          margin-bottom: 6px;
        }
        .consecutivo {
          font-size: 18px;
          font-weight: 800;
          color: #0f172a;
        }
        .date {
          font-size: 12px;
          color: #64748b;
          margin-top: 3px;
        }
        .info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
          background: #f8fafc;
          padding: 18px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          margin-bottom: 28px;
          font-size: 13px;
        }
        .info-block h3 {
          font-size: 12px;
          text-transform: uppercase;
          color: #0047AB;
          font-weight: 800;
          letter-spacing: 0.5px;
          margin-bottom: 8px;
        }
        .info-block p {
          margin-bottom: 4px;
          line-height: 1.4;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 24px;
          font-size: 13px;
        }
        th {
          background: #0047AB;
          color: #ffffff;
          padding: 10px 14px;
          text-align: left;
          font-weight: 600;
          font-size: 12px;
          letter-spacing: 0.3px;
        }
        th:first-child { border-top-left-radius: 8px; }
        th:last-child { border-top-right-radius: 8px; }
        td {
          padding: 12px 14px;
          border-bottom: 1px solid #e2e8f0;
        }
        .summary-container {
          display: flex;
          justify-content: flex-end;
          margin-top: 10px;
          margin-bottom: 24px;
        }
        .summary-box {
          width: 320px;
          background: #f8fafc;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          padding: 16px;
          font-size: 13px;
        }
        .summary-row {
          display: flex;
          justify-content: space-between;
          padding: 5px 0;
          color: #475569;
        }
        .summary-row.total {
          border-top: 2px solid #cbd5e1;
          margin-top: 8px;
          padding-top: 10px;
          font-weight: 800;
          font-size: 17px;
          color: #0047AB;
        }
        .footer-notes {
          border-top: 1px dashed #cbd5e1;
          padding-top: 18px;
          font-size: 11px;
          color: #64748b;
          line-height: 1.5;
        }
        .actions-bar {
          text-align: center;
          margin-bottom: 20px;
        }
        .btn-print {
          background: #20B2AA;
          color: #ffffff;
          border: none;
          padding: 10px 26px;
          font-size: 14px;
          font-weight: 700;
          border-radius: 25px;
          cursor: pointer;
          box-shadow: 0 4px 14px rgba(32, 178, 170, 0.4);
          transition: all 0.2s;
        }
        .btn-print:hover {
          background: #17938c;
          transform: translateY(-1px);
        }
        @media print {
          body {
            background: #ffffff;
            padding: 0;
          }
          .actions-bar {
            display: none !important;
          }
          .invoice-card {
            box-shadow: none;
            border: none;
            padding: 0;
            max-width: 100%;
          }
        }
      </style>
    </head>
    <body>
      <div class="actions-bar">
        <button class="btn-print" onclick="window.print()">
          🖨️ Imprimir / Guardar como PDF
        </button>
      </div>

      <div class="invoice-card">
        <!-- HEADER -->
        <div class="header">
          <div class="brand">
            <img src="${Logo}" alt="Logo Tecnomatic MAV" />
            <div class="brand-text">
              <h1>Tecnomatic <span>MAV</span></h1>
              <p>Seguridad y Dotación Industrial Integral</p>
              <p>NIT: 901.834.120-4 • Régimen Común</p>
              <p>Cra 68D # 13-45, Bogotá D.C. • Tel: +57 (1) 745-8900</p>
            </div>
          </div>
          <div class="invoice-meta">
            <span class="invoice-badge">FACTURA ELECTRÓNICA DE VENTA</span>
            <div class="consecutivo">${consecutivo}</div>
            <div class="date">Fecha: ${fechaEmision}</div>
            <div class="date">Estado: <strong>${estadoPedido}</strong></div>
          </div>
        </div>

        <!-- INFO GRID -->
        <div class="info-grid">
          <div class="info-block">
            <h3>Datos del Adquiriente (Cliente)</h3>
            <p><strong>Nombre / Razón:</strong> ${clienteNombre}</p>
            <p><strong>Cédula / NIT:</strong> ${clienteCedula}</p>
            <p><strong>Correo:</strong> ${clienteCorreo}</p>
            <p><strong>Teléfono:</strong> ${clienteTelefono}</p>
          </div>
          <div class="info-block">
            <h3>Detalles de Entrega y Pago</h3>
            <p><strong>Dirección:</strong> ${clienteDireccion}</p>
            <p><strong>Ciudad / Destino:</strong> ${clienteCiudad}</p>
            <p><strong>Forma de Pago:</strong> ${metodoPago}</p>
            <p><strong>Garantía:</strong> 30 días calendario por defectos</p>
          </div>
        </div>

        <!-- TABLA DE ARTÍCULOS -->
        <table>
          <thead>
            <tr>
              <th style="width: 5%; text-align: center;">#</th>
              <th style="width: 50%;">Descripción del Producto / Variantes</th>
              <th style="width: 12%; text-align: center;">Cantidad</th>
              <th style="width: 15%; text-align: right;">Precio Unit.</th>
              <th style="width: 18%; text-align: right;">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${filasArticulos}
          </tbody>
        </table>

        <!-- TOTALES Y LIQUIDACIÓN -->
        <div class="summary-container">
          <div class="summary-box">
            <div class="summary-row">
              <span>Subtotal Gravable:</span>
              <span>$${subtotalBase.toLocaleString("es-CO")}</span>
            </div>
            ${
              descuento > 0
                ? `<div class="summary-row" style="color: #059669; font-weight: 600;">
                     <span>Descuento Comercial:</span>
                     <span>-$${descuento.toLocaleString("es-CO")}</span>
                   </div>`
                : ""
            }
            <div class="summary-row">
              <span>IVA (19% Incluido):</span>
              <span>$${iva.toLocaleString("es-CO")}</span>
            </div>
            <div class="summary-row total">
              <span>TOTAL FACTURA:</span>
              <span>$${total.toLocaleString("es-CO")} COP</span>
            </div>
          </div>
        </div>

        <!-- FOOTER Y NOTAS LEGALES -->
        <div class="footer-notes">
          <p><strong>Resolución de Facturación Electrónica DIAN:</strong> No. 18764002938472 con vigencia de 12 meses autorizada para facturación por computador.</p>
          <p>Esta factura de venta se asimila a una letra de cambio según los términos del Código de Comercio Art. 774. Los elementos de protección personal (EPP) y dotación cumplen con los estándares y certificaciones vigentes ANSI / NIOSH / OSHA según ficha técnica.</p>
          <p style="margin-top: 6px; text-align: center; color: #94a3b8;">
            © ${new Date().getFullYear()} Tecnomatic MAV S.A.S. • Todos los derechos reservados • Soporte: soporte@tecnomaticmav.com
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  const ventanaImpresion = window.open("", "_blank");
  if (ventanaImpresion) {
    ventanaImpresion.document.write(contenidoHTML);
    ventanaImpresion.document.close();
  } else {
    const iframe = document.createElement("iframe");
    iframe.style.display = "none";
    document.body.appendChild(iframe);
    iframe.contentDocument.write(contenidoHTML);
    iframe.contentDocument.close();
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
    setTimeout(() => document.body.removeChild(iframe), 2000);
  }
}

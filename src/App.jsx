import { Component, useState, useEffect } from "react";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Registrarse from "./pages/Registrarse";
import Productos from "./components/Productos";
import Navbar from "./components/Navbar";
import Informacion from "./components/Informacion";
import Footer from "./components/Footer";
import TablaCotizaciones from "./components/TablaCotizaciones";
import TablaProductos from "./components/TablaProductos";
import Carrito from "./components/Carrito";
import Panel from "./components/Panel";
import TablaUsuarios from "./components/TablaUsuarios";
import MisPedidos from "./components/MisPedidos";
import Devoluciones from "./components/Devoluciones";
import GestionStock from "./components/GestionStock";
import Cotizar from "./components/Cotizar";
import Swal from "sweetalert2";

const normalizarUsuario = (parsedUser) => {
  if (!parsedUser || typeof parsedUser !== "object") return null;
  const user = { ...parsedUser };
  if (user.Roles_idRoles && !user.rol) {
    if (user.Roles_idRoles === 1) user.rol = "admin";
    else if (user.Roles_idRoles === 2) user.rol = "contador";
    else user.rol = "cliente";
  }
  return user;
};

class PageErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error("Error al renderizar la vista:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container py-5 text-center">
          <div className="card border-0 shadow-sm p-4 mx-auto" style={{ maxWidth: "460px", borderRadius: "20px" }}>
            <h5 className="fw-bold mb-2" style={{ color: "#0047AB" }}>
              Ocurrió un problema al cargar la vista
            </h5>
            <p className="text-muted small mb-3">
              Tu sesión está guardada. Haz clic abajo para volver al inicio sin recargar todo el sitio.
            </p>
            <button
              type="button"
              className="btn text-white fw-semibold"
              style={{ backgroundColor: "#20B2AA", borderRadius: "12px" }}
              onClick={() => {
                this.setState({ hasError: false });
                this.props.onRecover?.();
              }}
            >
              Ir al Inicio
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  const [pagina, setPagina] = useState("home");
  const [usuario, setUsuario] = useState(() => {
    try {
      const user = localStorage.getItem("usuario");
      if (!user) return null;
      return normalizarUsuario(JSON.parse(user));
    } catch {
      return null;
    }
  });

  // Estado del Carrito de Compras Global
  const [carrito, setCarrito] = useState(() => {
    const saved = localStorage.getItem("carrito");
    try {
      // Los artículos antiguos no tenían talla; se conservan como talla M.
      return saved
        ? JSON.parse(saved).map((item) => ({
            ...item,
            Talla: item.Talla || "M",
            Color: item.Color || "Único",
          }))
        : [];
    } catch {
      return [];
    }
  });

  // Persistir carrito en localStorage
  useEffect(() => {
    localStorage.setItem("carrito", JSON.stringify(carrito));
  }, [carrito]);

  // Manejar retorno desde la pasarela de Mercado Pago
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get("status") || params.get("collection_status");
    const orderId = params.get("orderId") || params.get("external_reference");

    if (status) {
      if (status === "approved" || status === "success") {
        Swal.fire({
          icon: "success",
          title: "¡Pago Aprobado con Mercado Pago!",
          html: `
            <p>Tu pago ha sido procesado de forma exitosa.</p>
            ${orderId ? `<p class="small text-muted">Referencia de pedido: <strong>#${orderId}</strong></p>` : ""}
          `,
          confirmButtonColor: "#20B2AA",
          confirmButtonText: "Ver mis pedidos",
        }).then(() => {
          setPagina("misPedidos");
        });
      } else if (status === "pending" || status === "in_process") {
        Swal.fire({
          icon: "info",
          title: "Pago en Proceso",
          html: `
            <p>Tu pago con Mercado Pago está siendo validado por la entidad bancaria.</p>
            ${orderId ? `<p class="small text-muted">Referencia de pedido: <strong>#${orderId}</strong></p>` : ""}
          `,
          confirmButtonColor: "#0047AB",
          confirmButtonText: "Ver mis pedidos",
        }).then(() => {
          setPagina("misPedidos");
        });
      } else if (status === "failure" || status === "rejected") {
        Swal.fire({
          icon: "error",
          title: "Pago No Completado",
          text: "El pago fue cancelado o rechazado en Mercado Pago. Puedes reintentar con otro medio de pago.",
          confirmButtonColor: "#0047AB",
        });
      }

      // Limpiar los parámetros de la URL sin recargar la página
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  // Restablecer el scroll al cambiar de vista para evitar quedar debajo del hero
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pagina]);

  const handleLogin = (user) => {
    if (Swal.isVisible()) {
      Swal.close();
    }
    setUsuario(normalizarUsuario(user));
    setPagina("home");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  // Funciones de Carrito
  const agregarAlCarrito = (producto, talla = "M", color = "Único") => {
    const stockDisponible =
      producto.Stock !== undefined ? Number(producto.Stock) : 9999;

    if (stockDisponible <= 0) {
      Swal.fire({
        icon: "error",
        title: "Producto Agotado",
        text: "Lo sentimos, este producto no cuenta con unidades disponibles en este momento.",
        confirmButtonColor: "#0047AB",
      });
      return;
    }

    setCarrito((prev) => {
      // Cada combinación producto + talla tiene su propia línea en el carrito.
      const index = prev.findIndex(
        (item) =>
          item.idProductos === producto.idProductos && item.Talla === talla && item.Color === color,
      );
      const cantidadTotalProducto = prev
        .filter((item) => item.idProductos === producto.idProductos)
        .reduce((total, item) => total + item.cantidad, 0);
      if (index > -1) {
        const nuevo = [...prev];
        if (cantidadTotalProducto < stockDisponible) {
          nuevo[index].cantidad += 1;
        } else {
          Swal.fire({
            icon: "warning",
            title: "Límite de Stock Alcanzado",
            text: `No puedes agregar más unidades de las disponibles (${stockDisponible} unidades en inventario).`,
            confirmButtonColor: "#0047AB",
          });
        }
        return nuevo;
      } else {
        if (cantidadTotalProducto >= stockDisponible) {
          Swal.fire({
            icon: "warning",
            title: "Límite de Stock Alcanzado",
            text: `No puedes agregar más unidades de las disponibles (${stockDisponible} unidades en inventario).`,
            confirmButtonColor: "#0047AB",
          });
          return prev;
        }
        return [...prev, { ...producto, Talla: talla, Color: color, cantidad: 1 }];
      }
    });
  };

  const eliminarDelCarrito = (id, talla, color) => {
    setCarrito((prev) =>
      prev.filter((item) => !(item.idProductos === id && item.Talla === talla && (item.Color || "Único") === color)),
    );
  };

  const actualizarCantidad = (id, talla, color, cantidad) => {
    setCarrito((prev) =>
      prev.map((item) => {
        if (item.idProductos === id && item.Talla === talla && (item.Color || "Único") === color) {
          const stockDisponible =
            item.Stock !== undefined ? Number(item.Stock) : 9999;
          const cantidadOtrasTallas = prev
            .filter((otro) => !(otro.idProductos === id && otro.Talla === talla && (otro.Color || "Único") === color))
            .reduce((total, otro) => total + otro.cantidad, 0);
          const maximoParaEstaTalla = Math.max(
            0,
            stockDisponible - cantidadOtrasTallas,
          );
          if (cantidad > maximoParaEstaTalla) {
            Swal.fire({
              icon: "warning",
              title: "Límite de Stock Alcanzado",
              text: `Solo hay ${stockDisponible} unidades disponibles de este producto.`,
              confirmButtonColor: "#0047AB",
            });
            return { ...item, cantidad: Math.max(1, maximoParaEstaTalla) };
          }
          return { ...item, cantidad: Math.max(1, cantidad) };
        }
        return item;
      }),
    );
  };

  const vaciarCarrito = () => {
    setCarrito([]);
  };

  const renderPagina = () => {
    switch (pagina) {
      case "login":
        return <Login onLogin={handleLogin} setPagina={setPagina} />;

      case "registro":
        return <Registrarse onRegister={handleLogin} setPagina={setPagina} />;

      case "productos":
        return (
          <Productos
            agregarAlCarrito={agregarAlCarrito}
            carrito={carrito}
            usuario={usuario}
            setPagina={setPagina}
          />
        );

      case "carrito":
        return (
          <Carrito
            carrito={carrito}
            eliminarDelCarrito={eliminarDelCarrito}
            actualizarCantidad={actualizarCantidad}
            vaciarCarrito={vaciarCarrito}
            usuario={usuario}
            setPagina={setPagina}
          />
        );

      case "informacion":
        return <Informacion />;

      case "tablaCotizaciones":
        return usuario?.rol === "admin" ? (
          <TablaCotizaciones />
        ) : (
          <Home setPagina={setPagina} />
        );

      case "tablaProductos":
        return usuario?.rol === "admin" ? (
          <TablaProductos />
        ) : (
          <Home setPagina={setPagina} />
        );

      case "tablaUsuarios":
        return usuario?.rol === "admin" ? (
          <TablaUsuarios />
        ) : (
          <Home setPagina={setPagina} />
        );

      case "devoluciones":
        return usuario?.rol === "admin" ? (
          <Devoluciones />
        ) : (
          <Home setPagina={setPagina} />
        );

      case "gestionStock":
        return usuario?.rol === "admin" ? (
          <GestionStock />
        ) : (
          <Home setPagina={setPagina} />
        );

      case "misPedidos":
        console.log("Usuario en MisPedidos:", usuario);
        return usuario?.rol === "cliente" ? (
          <MisPedidos usuario={usuario} setPagina={setPagina} />
        ) : (
          <Home setPagina={setPagina} />
        );

      case "cotizar":
      case "cotizaciones":
        return <Cotizar setPagina={setPagina} />;

      case "panel":
        return usuario?.rol === "contador" ? (
          <Panel usuario={usuario} />
        ) : (
          <Home setPagina={setPagina} />
        );

      default:
        return <Home setPagina={setPagina} />;
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar
        setPagina={setPagina}
        usuario={usuario}
        cantidadCarrito={carrito.reduce((acc, p) => acc + p.cantidad, 0)}
      />
      <main className="flex-fill">
        <PageErrorBoundary key={pagina} onRecover={() => setPagina("home")}>
          {renderPagina()}
        </PageErrorBoundary>
      </main>
      <Footer setPagina={setPagina} />
    </div>
  );
}

export default App;

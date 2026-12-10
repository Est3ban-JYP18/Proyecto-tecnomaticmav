import { useRef, useState } from "react";
import {
  ACCEPT_IMAGE_ATTR,
  formatearTamanoArchivo,
  resolverImagenEvidencia,
  subirImagenLocal,
} from "../utils/imageUpload";

function SelectorImagenLocal({
  value,
  onChange,
  carpeta = "evidencias",
  label = "Imagen desde tu computador (Opcional)",
  helperText = "Formatos seguros: JPG, PNG, WEBP o GIF (máx. 5 MB). No se permiten enlaces externos.",
  disabled = false,
}) {
  const inputRef = useRef(null);
  const [procesando, setProcesando] = useState(false);
  const [arrastrando, setArrastrando] = useState(false);
  const [error, setError] = useState("");
  const [meta, setMeta] = useState(null);

  const previewUrl = resolverImagenEvidencia(value);

  const manejarArchivo = async (file) => {
    if (!file || disabled) return;
    setError("");
    setProcesando(true);
    try {
      const resultado = await subirImagenLocal(file, carpeta);
      setMeta({
        nombre: resultado.originalName,
        tamano: formatearTamanoArchivo(resultado.sizeBytes),
        dimensiones: `${resultado.width}×${resultado.height}px`,
      });
      onChange?.(resultado.url);
    } catch (err) {
      setError(err?.message || "No se pudo cargar la imagen seleccionada.");
    } finally {
      setProcesando(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const handleInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) manejarArchivo(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setArrastrando(false);
    if (disabled || procesando) return;
    const file = e.dataTransfer?.files?.[0];
    if (file) manejarArchivo(file);
  };

  const handleQuitar = () => {
    setError("");
    setMeta(null);
    if (inputRef.current) inputRef.current.value = "";
    onChange?.("");
  };

  return (
    <div>
      {label && (
        <label className="form-label fw-bold text-secondary mb-1 d-block">
          <i className="bi bi-shield-check text-success me-1"></i>
          {label}
        </label>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_IMAGE_ATTR}
        className="d-none"
        disabled={disabled || procesando}
        onChange={handleInputChange}
      />

      <div
        onClick={() => !disabled && !procesando && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled && !procesando) setArrastrando(true);
        }}
        onDragLeave={() => setArrastrando(false)}
        onDrop={handleDrop}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !disabled && !procesando) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className="p-3 rounded-3 text-center transition-all"
        style={{
          border: arrastrando
            ? "2px dashed #0047AB"
            : "2px dashed #cbd5e1",
          backgroundColor: arrastrando
            ? "rgba(0, 71, 171, 0.06)"
            : "#ffffff",
          cursor: disabled || procesando ? "not-allowed" : "pointer",
        }}
      >
        {procesando ? (
          <div className="py-2">
            <span className="spinner-border spinner-border-sm text-primary me-2" />
            <span className="small text-muted fw-semibold">
              Validando y optimizando imagen...
            </span>
          </div>
        ) : previewUrl ? (
          <div className="d-flex align-items-center justify-content-between gap-3 text-start flex-wrap">
            <div className="d-flex align-items-center gap-3">
              <img
                src={previewUrl}
                alt="Vista previa seleccionada"
                className="rounded-3 border shadow-sm"
                style={{ width: "64px", height: "64px", objectFit: "cover" }}
              />
              <div>
                <div className="small fw-bold text-dark">
                  {meta?.nombre || "Imagen cargada desde el equipo"}
                </div>
                <div className="text-success" style={{ fontSize: "11.5px" }}>
                  <i className="bi bi-check-circle-fill me-1"></i>
                  Imagen local verificada
                  {meta ? ` (${meta.dimensiones} · ${meta.tamano})` : ""}
                </div>
              </div>
            </div>

            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                style={{ borderRadius: "8px", fontSize: "12px" }}
                onClick={(e) => {
                  e.stopPropagation();
                  inputRef.current?.click();
                }}
              >
                <i className="bi bi-folder2-open me-1"></i>
                Cambiar
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                style={{ borderRadius: "8px", fontSize: "12px" }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleQuitar();
                }}
              >
                <i className="bi bi-trash"></i>
              </button>
            </div>
          </div>
        ) : (
          <div className="py-1">
            <i
              className="bi bi-cloud-arrow-up text-primary d-block mb-1"
              style={{ fontSize: "1.6rem" }}
            ></i>
            <div className="small fw-bold text-dark">
              Haz clic para buscar una imagen en tu computador o arrástrala aquí
            </div>
            <div className="text-muted mt-1" style={{ fontSize: "11.5px" }}>
              {helperText}
            </div>
          </div>
        )}
      </div>

      {error && (
        <div
          className="alert alert-danger py-2 px-3 mt-2 mb-0 d-flex align-items-center gap-2"
          style={{ fontSize: "12px", borderRadius: "10px" }}
        >
          <i className="bi bi-exclamation-triangle-fill"></i>
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}

export default SelectorImagenLocal;

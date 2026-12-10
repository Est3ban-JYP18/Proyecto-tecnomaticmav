from pathlib import Path
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

OUTPUT_PATH = Path(r"E:\Proyecto-tecnomaticmav-limpio\Proyecto-tecnomaticmav\Manual_Despliegue_TecnomaticMAV_Vercel_Netlify.docx")

NAVY = "1B365D"
PRIMARY_BLUE = "006699"
LIGHT_BLUE = "F0F4F8"
GRAY_BORDER = "CCCCCC"
CODE_BG = "F4F5F7"
CALLOUT_BG = "EBF3FA"
CALLOUT_BORDER = "006699"
PLACEHOLDER_BG = "F9FAFB"
PLACEHOLDER_BORDER = "9AA5B1"

def set_cell_background(cell, hex_color):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), hex_color)
    tc_pr.append(shd)

def set_cell_border(cell, color=GRAY_BORDER, sz="6", val="single"):
    tc_pr = cell._tc.get_or_add_tcPr()
    borders = OxmlElement("w:tcBorders")
    for edge in ("top", "left", "bottom", "right"):
        el = OxmlElement(f"w:{edge}")
        el.set(qn("w:val"), val)
        el.set(qn("w:sz"), sz)
        el.set(qn("w:color"), color)
        borders.append(el)
    tc_pr.append(borders)

def set_cell_margins(cell, top=140, bottom=140, left=180, right=180):
    tc_pr = cell._tc.get_or_add_tcPr()
    mar = OxmlElement("w:tcMar")
    for key, val in (("top", top), ("bottom", bottom), ("start", left), ("end", right)):
        el = OxmlElement(f"w:{key}")
        el.set(qn("w:w"), str(val))
        el.set(qn("w:type"), "dxa")
        mar.append(el)
    tc_pr.append(mar)

def apply_font(run, size=10, bold=False, italic=False, color_rgb=(0,0,0), font_name="Calibri"):
    run.font.name = font_name
    run._element.rPr.rFonts.set(qn("w:ascii"), font_name)
    run._element.rPr.rFonts.set(qn("w:hAnsi"), font_name)
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = RGBColor(*color_rgb)

def add_heading_1(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(16)
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.keep_with_next = True
    r = p.add_run(text)
    apply_font(r, size=15, bold=True, color_rgb=(27, 54, 93))
    return p

def add_heading_2(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(12)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.keep_with_next = True
    r = p.add_run(text)
    apply_font(r, size=12.5, bold=True, color_rgb=(0, 102, 153))
    return p

def add_heading_3(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(8)
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.keep_with_next = True
    r = p.add_run(text)
    apply_font(r, size=11, bold=True, color_rgb=(51, 51, 51))
    return p

def add_paragraph(doc, text, bold_prefix=None, space_after=5):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.line_spacing = 1.15
    if bold_prefix and text.startswith(bold_prefix):
        r_b = p.add_run(bold_prefix)
        apply_font(r_b, size=10, bold=True, color_rgb=(40, 40, 40))
        r_rest = p.add_run(text[len(bold_prefix):])
        apply_font(r_rest, size=10, color_rgb=(50, 50, 50))
    else:
        r = p.add_run(text)
        apply_font(r, size=10, color_rgb=(50, 50, 50))
    return p

def add_bullet(doc, text, bold_prefix=None):
    p = doc.add_paragraph(style="List Bullet")
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.line_spacing = 1.15
    if bold_prefix and text.startswith(bold_prefix):
        r_b = p.add_run(bold_prefix)
        apply_font(r_b, size=10, bold=True, color_rgb=(40, 40, 40))
        r_rest = p.add_run(text[len(bold_prefix):])
        apply_font(r_rest, size=10, color_rgb=(50, 50, 50))
    else:
        r = p.add_run(text)
        apply_font(r, size=10, color_rgb=(50, 50, 50))
    return p

def add_code_block(doc, code_str):
    t = doc.add_table(rows=1, cols=1)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.autofit = False
    cell = t.rows[0].cells[0]
    cell.width = Inches(6.5)
    set_cell_background(cell, CODE_BG)
    set_cell_border(cell, color="D1D5DB", sz="4", val="single")
    set_cell_margins(cell, top=100, bottom=100, left=150, right=150)
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.line_spacing = 1.05
    r = p.add_run(code_str.strip())
    apply_font(r, size=8.5, font_name="Consolas", color_rgb=(30, 41, 59))
    p_spacer = doc.add_paragraph()
    p_spacer.paragraph_format.space_after = Pt(4)

def add_screenshot_placeholder(doc, number, title, description):
    t = doc.add_table(rows=1, cols=1)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.autofit = False
    cell = t.rows[0].cells[0]
    cell.width = Inches(6.5)
    set_cell_background(cell, PLACEHOLDER_BG)
    set_cell_border(cell, color=PLACEHOLDER_BORDER, sz="6", val="dashed")
    set_cell_margins(cell, top=160, bottom=160, left=200, right=200)
    
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(4)
    r1 = p.add_run(f"📸 [PEGAR AQUÍ CAPTURA {number}: {title.upper()}]\n")
    apply_font(r1, size=9.5, bold=True, color_rgb=(0, 102, 153))
    
    r2 = p.add_run(description + "\n(Haz clic aquí y presiona Ctrl + V para insertar la imagen)")
    apply_font(r2, size=8.5, italic=True, color_rgb=(100, 116, 139))
    
    p_spacer = doc.add_paragraph()
    p_spacer.paragraph_format.space_after = Pt(4)

def add_table_custom(doc, headers, rows, widths):
    t = doc.add_table(rows=1, cols=len(headers))
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.autofit = False
    
    # Headers
    for i, label in enumerate(headers):
        c = t.rows[0].cells[i]
        c.width = Inches(widths[i])
        set_cell_background(c, NAVY)
        set_cell_border(c, color="A0AEC0", sz="4")
        set_cell_margins(c, top=100, bottom=100, left=120, right=120)
        c.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        p = c.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_after = Pt(0)
        r = p.add_run(label)
        apply_font(r, size=9, bold=True, color_rgb=(255, 255, 255))
        
    for n, row_vals in enumerate(rows):
        row_cells = t.add_row().cells
        bg_col = "FFFFFF" if n % 2 == 0 else LIGHT_BLUE
        for i, val in enumerate(row_vals):
            c = row_cells[i]
            c.width = Inches(widths[i])
            set_cell_background(c, bg_col)
            set_cell_border(c, color=GRAY_BORDER, sz="4")
            set_cell_margins(c, top=80, bottom=80, left=120, right=120)
            c.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            p = c.paragraphs[0]
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = 1.1
            if i == 0:
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            r = p.add_run(str(val))
            apply_font(r, size=8.5, bold=(i == 0), color_rgb=(40, 40, 40))
            
    p_spacer = doc.add_paragraph()
    p_spacer.paragraph_format.space_after = Pt(4)

def build_document():
    doc = Document()
    sec = doc.sections[0]
    sec.top_margin = Inches(0.8)
    sec.bottom_margin = Inches(0.8)
    sec.left_margin = Inches(0.85)
    sec.right_margin = Inches(0.85)
    
    # Header & Footer
    footer = sec.footer
    f_p = footer.paragraphs[0]
    f_p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    f_r = f_p.add_run("Manual Técnico de Despliegue Cloud • Tecnomatic MAV | ")
    apply_font(f_r, size=8.5, color_rgb=(120, 120, 120))
    # Page field
    begin = OxmlElement("w:fldChar"); begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText"); instr.set(qn("xml:space"), "preserve"); instr.text = " PAGE "
    end = OxmlElement("w:fldChar"); end.set(qn("w:fldCharType"), "end")
    f_r._r.extend([begin, instr, end])
    
    # Titulo Principal
    p_title = doc.add_paragraph()
    p_title.paragraph_format.space_before = Pt(8)
    p_title.paragraph_format.space_after = Pt(2)
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_title = p_title.add_run("MANUAL TÉCNICO DE DESPLIEGUE EN LA NUBE")
    apply_font(r_title, size=20, bold=True, color_rgb=(27, 54, 93))
    
    p_sub = doc.add_paragraph()
    p_sub.paragraph_format.space_after = Pt(14)
    p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_sub = p_sub.add_run("Implementación en Producción con Vercel y Netlify • Guía de Evidencias y Troubleshooting")
    apply_font(r_sub, size=11, italic=True, color_rgb=(0, 102, 153))
    
    # Cuadro de Metadatos
    headers_meta = ["Proyecto", "Tecnologías Frontend", "BaaS / Base de Datos", "Plataformas Cloud", "Fecha"]
    rows_meta = [["Tecnomatic MAV", "React 19, Vite 8, Tailwind/CSS", "Supabase (PostgreSQL)", "Vercel & Netlify", "Octubre 2026"]]
    add_table_custom(doc, headers_meta, rows_meta, [1.3, 1.5, 1.4, 1.3, 1.0])
    
    # 1. Introducción
    add_heading_1(doc, "1. Introducción y Alcance")
    add_paragraph(doc, "El propósito de este documento es proporcionar el registro técnico paso a paso del empaquetado, configuración y despliegue del sistema web Tecnomatic MAV. El sistema fue desarrollado bajo la arquitectura Single Page Application (SPA) utilizando React 19 y Vite como entorno de construcción.")
    add_paragraph(doc, "Para garantizar disponibilidad continua, baja latencia y alta concurrencia, la aplicación se publica en dos proveedores de computación perimetral (Edge Computing):")
    add_bullet(doc, "Vercel: Plataforma perimetral optimizada para despliegues de frameworks modernos con integración nativa de CI/CD.", "Vercel: ")
    add_bullet(doc, "Netlify: Plataforma líder en arquitecturas JAMstack con soporte robusto para enrutamiento SPA y balanceo distribuido.", "Netlify: ")
    
    # 2. Configuración y Preparación
    add_heading_1(doc, "2. Configuración del Proyecto y Enrutamiento SPA")
    add_paragraph(doc, "Al trabajar con aplicaciones SPA de React, el servidor web debe estar configurado para reescribir todas las solicitudes entrantes hacia el archivo raíz index.html. Sin esta configuración, al actualizar el navegador en una ruta interna (como /catalogo o /cotizaciones), el servidor respondería con un error 404 Not Found.")
    
    add_heading_2(doc, "2.1. Archivo de Configuración para Vercel (vercel.json)")
    add_paragraph(doc, "Se implementó el archivo vercel.json en la raíz del proyecto para definir el comando de compilación, el directorio de salida y la regla de reescritura universal:")
    add_code_block(doc, """{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}""")
    
    add_heading_2(doc, "2.2. Archivos de Configuración para Netlify (netlify.toml y _redirects)")
    add_paragraph(doc, "Para Netlify se establecieron dos directivas redundantes para asegurar máxima compatibilidad:")
    add_paragraph(doc, "1. netlify.toml (en la raíz del proyecto):")
    add_code_block(doc, """[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200""")
    add_paragraph(doc, "2. public/_redirects (copiado automáticamente a dist/ durante el build):")
    add_code_block(doc, "/*    /index.html   200")
    
    add_heading_2(doc, "2.3. Validación de Compilación Local")
    add_paragraph(doc, "Antes de iniciar los despliegues remotos, se ejecutó una compilación limpia en la terminal de desarrollo para comprobar que no existieran errores de importación o dependencias faltantes:")
    add_code_block(doc, "npm run build")
    add_paragraph(doc, "El resultado confirmó la generación de los paquetes JS y CSS en la carpeta dist/ en menos de 1 segundo.")
    
    add_screenshot_placeholder(doc, "1", "Compilación Exitosa en Local", 
                               "Captura de pantalla de la terminal mostrando el comando 'npm run build' y la lista de assets generados en dist/ con el mensaje '✓ built in ...'")
    
    # 3. Despliegue en Vercel
    add_heading_1(doc, "3. Despliegue en Vercel")
    
    add_heading_2(doc, "3.1. Autenticación con Vercel CLI")
    add_paragraph(doc, "Para conectar el proyecto local directamente con la nube de Vercel de manera confiable, se empleó la herramienta oficial Vercel CLI:")
    add_code_block(doc, "npx vercel login")
    add_paragraph(doc, "El comando genera un desafío de autenticación en la terminal que se autoriza de forma segura abriendo el navegador web y vinculando la cuenta institucional/personal.")
    
    add_screenshot_placeholder(doc, "2", "Autenticación en Vercel CLI", 
                               "Captura de la consola con la opción seleccionada de inicio de sesión y la confirmación en el navegador indicando 'Success! Logged in'.")
    
    add_heading_2(doc, "3.2. Enlace y Despliegue a Entorno Preview")
    add_paragraph(doc, "Una vez autenticado, se procedió a vincular el proyecto y generar el primer despliegue previo:")
    add_code_block(doc, "npx vercel")
    add_paragraph(doc, "Parámetros registrados durante el asistente interactivo:")
    add_bullet(doc, "Equipo / Scope: prueba-e6ad", "Scope: ")
    add_bullet(doc, "Proyecto: proyecto-tecnomaticmav", "Proyecto: ")
    add_bullet(doc, "Directorio raíz: ./", "Directorio raíz: ")
    add_bullet(doc, "Resultado: ✓ Ready in 15s con enlace de vista previa generado.", "Resultado: ")
    
    add_screenshot_placeholder(doc, "3", "Despliegue a Entorno Preview", 
                               "Captura de la consola mostrando la vinculación con 'proyecto-tecnomaticmav', el tiempo de compilación y la URL de preview.")
    
    add_heading_2(doc, "3.3. Despliegue Definitivo a Producción")
    add_paragraph(doc, "Para pasar la versión aprobada al dominio oficial de producción con certificados SSL globales activos:")
    add_code_block(doc, "npx vercel --prod")
    add_paragraph(doc, "Vercel asignó de manera inmediata el dominio oficial de producción: https://proyecto-tecnomaticmav.vercel.app")
    
    add_screenshot_placeholder(doc, "4", "Despliegue a Producción Vercel", 
                               "Captura de la consola ejecutando 'npx vercel --prod' con la URL definitiva de producción.")
    
    add_heading_2(doc, "3.4. Configuración de Variables de Entorno en Vercel")
    add_paragraph(doc, "Para permitir la conexión con el backend de Supabase (autenticación de usuarios, inventario y cotizaciones), se agregaron las siguientes variables en Vercel Project Settings > Environment Variables:")
    
    headers_env = ["Nombre de Variable", "Descripción", "Ámbito (Scope)"]
    rows_env = [
        ["VITE_SUPABASE_URL", "URL del proyecto en Supabase (https://ssjqphfzebgrgskjkccc.supabase.co)", "Production / Preview"],
        ["VITE_SUPABASE_ANON_KEY", "Clave pública anónima JWT para consultas seguras RLS", "Production / Preview"]
    ]
    add_table_custom(doc, headers_env, rows_env, [2.2, 3.1, 1.2])
    
    add_screenshot_placeholder(doc, "5", "Variables de Entorno en Dashboard de Vercel", 
                               "Captura de pantalla de la sección Settings > Environment Variables en Vercel mostrando VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.")
    
    add_screenshot_placeholder(doc, "6", "Aplicación Web en Vivo en Vercel", 
                               "Captura del navegador web navegando en la URL de producción de Vercel con la tienda de Tecnomatic MAV cargada.")
    
    # 4. Despliegue en Netlify
    add_heading_1(doc, "4. Despliegue en Netlify")
    add_paragraph(doc, "Para contar con redundancia y respaldo de alta disponibilidad, se realizó el despliegue paralelo en la plataforma Netlify.")
    
    add_heading_2(doc, "4.1. Ejecución del Despliegue a Producción")
    add_paragraph(doc, "Se puede realizar mediante dos métodos equivalentes:")
    add_bullet(doc, "Método A (Terminal): Ejecutando 'npx netlify login' y posteriormente 'npx netlify deploy --prod --dir=dist'.", "Método A: ")
    add_bullet(doc, "Método B (Netlify Drop): Accediendo a app.netlify.com/drop y arrastrando la carpeta dist generada.", "Método B: ")
    
    add_screenshot_placeholder(doc, "7", "Despliegue en Netlify", 
                               "Captura de la terminal ejecutando el comando de despliegue en Netlify o del navegador en Netlify Drop con el sitio publicado.")
    
    add_heading_2(doc, "4.2. Inyección de Variables de Entorno en Netlify")
    add_paragraph(doc, "En el panel de administración de Netlify (Site configuration > Environment variables), se configuraron las mismas variables de conexión de Supabase para que la base de datos responda de forma transparente.")
    
    add_screenshot_placeholder(doc, "8", "Variables de Entorno en Netlify", 
                               "Captura del panel de Netlify en la sección Environment Variables con las claves VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.")
    
    add_screenshot_placeholder(doc, "9", "Aplicación Web en Vivo en Netlify", 
                               "Captura del navegador web con la tienda Tecnomatic MAV funcionando bajo el dominio asignado por Netlify.")
    
    # 5. Bitacora de Incidencias
    add_heading_1(doc, "5. Bitácora de Resolución de Incidencias (Troubleshooting)")
    add_paragraph(doc, "Durante la ejecución del despliegue se presentaron retos técnicos comunes en arquitecturas modernas. A continuación se documenta su diagnóstico y resolución:")
    
    headers_tb = ["Incidencia Detectada", "Causa Técnica", "Acción Correctiva Implementada"]
    rows_tb = [
        [
            "Error pathspec en Git Commit",
            "Omisión del flag '-m' al ingresar el mensaje del commit, provocando que Git interpretara el texto como una ruta de archivo inexistente.",
            "Ejecutar correctamente: git commit -m \"despliegue en Vercel y Netlify\"."
        ],
        [
            "Error 126 en Vercel (Permission denied: node_modules/.bin/vite)",
            "En repositorios subidos a Git desde Windows con la carpeta node_modules incluida, los binarios se registran con permisos 644 (no ejecutables). Al clonar en los servidores Linux de Vercel, el sistema operativo rechaza la ejecución.",
            "Se excluyó node_modules en .gitignore y se utilizó el despliegue directo con Vercel CLI (o configurando Override en Build Settings con 'chmod +x node_modules/.bin/*')."
        ],
        [
            "Repositorio ajeno no listado en Vercel",
            "GitHub restringe por seguridad el acceso de aplicaciones de terceros a repositorios de otras cuentas o repositorios creados recientemente sin permisos explícitos de la GitHub App.",
            "Ajustar permisos en 'Configure GitHub App' en Vercel o desplegar directamente mediante Vercel CLI sin intermediarios."
        ],
        [
            "Rutas 404 al recargar en SPA",
            "Los servidores de archivos estáticos buscan carpetas físicas para cada ruta web (ej. /catalogo/index.html) que no existen en una SPA.",
            "Creación de vercel.json con 'rewrites' y public/_redirects con regla '/* /index.html 200'."
        ]
    ]
    add_table_custom(doc, headers_tb, rows_tb, [1.8, 2.5, 2.2])
    
    # 6. Conclusiones y Enlaces
    add_heading_1(doc, "6. Conclusiones y Enlaces del Proyecto")
    add_paragraph(doc, "El proceso de despliegue culminó con éxito, logrando una arquitectura desacoplada donde el código frontend se distribuye globalmente a través de CDNs perimetrales en Vercel y Netlify, mientras que la base de datos relacional y servicios de autenticación operan de forma centralizada en Supabase.")
    add_bullet(doc, "URL de Producción (Vercel): https://proyecto-tecnomaticmav.vercel.app", "Vercel: ")
    add_bullet(doc, "URL de Producción (Netlify): [Completar con enlace asignado por Netlify]", "Netlify: ")
    add_bullet(doc, "Repositorio Oficial: https://github.com/Est3ban-JYP18/Proyecto-tecnomaticmav", "GitHub: ")
    add_bullet(doc, "Backend en la Nube: Supabase PostgreSQL (Cloud Database)", "Supabase: ")
    
    doc.save(str(OUTPUT_PATH))
    print(f"Documento generado exitosamente en: {OUTPUT_PATH}")

if __name__ == "__main__":
    build_document()

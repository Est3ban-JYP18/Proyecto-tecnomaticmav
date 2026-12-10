-- =============================================================================
-- TECNOMATIC MAV - CONFIGURACIÓN DE ALMACENAMIENTO SEGURO DE IMÁGENES LOCALES
-- =============================================================================
-- Ejecuta este script en Supabase > SQL Editor.
-- Crea el bucket público `imagenes-productos` restringido únicamente a
-- imágenes raster seguras (JPG, PNG, WEBP, GIF) de hasta 5 MB.
--
-- Al subir archivos al bucket, en la columna "Imagen" solo se guarda una URL
-- corta del propio Supabase Storage (~110 caracteres), por lo que no hace falta
-- modificar las columnas usadas por la vista `vista_productos`.
-- =============================================================================

-- 1. Crear o actualizar bucket seguro (sin SVG ni archivos ejecutables)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'imagenes-productos',
  'imagenes-productos',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE
SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

-- 2. Políticas de lectura y carga para el bucket `imagenes-productos`
DROP POLICY IF EXISTS "Lectura publica de imagenes tecnomatic" ON storage.objects;
CREATE POLICY "Lectura publica de imagenes tecnomatic"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'imagenes-productos');

DROP POLICY IF EXISTS "Carga local de imagenes tecnomatic" ON storage.objects;
CREATE POLICY "Carga local de imagenes tecnomatic"
ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'imagenes-productos');

DROP POLICY IF EXISTS "Actualizar imagenes tecnomatic" ON storage.objects;
CREATE POLICY "Actualizar imagenes tecnomatic"
ON storage.objects FOR UPDATE
TO anon, authenticated
USING (bucket_id = 'imagenes-productos')
WITH CHECK (bucket_id = 'imagenes-productos');

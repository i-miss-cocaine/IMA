  El mecanismo actual restaura hojas completas directamente tras ingresar el token `"RESTORE-CONFIRMED"`, sin brindar una previsualización detallada del impacto. Una restauración accidental puede sobrescribir transacciones recientes, revertir calificaciones cerradas o desvincular relaciones operativas.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Simulación de restauración (Dry-Run sin efectos secundarios):*
     - Comparar hoja por hoja el archivo de respaldo seleccionado contra la base viva de Google Sheets sin alterar datos.
     - Resumen cuantitativo y cualitativo: registros idénticos, registros existentes solo en el respaldo, registros existentes solo en el estado actual, registros modificados, colisiones de IDs y dependencias rotas.
  2. *Alcance del análisis de impacto:*
     - Evaluar efectos sobre: Matrículas, Calificaciones, Expedientes, Cargos, Pagos, Asientos Contables, Planillas, Inventario, Usuarios, Relaciones Familiares y Parámetros Institucionales.
     - Mostrar advertencias explícitas sobre datos que se perderían, recuperarían o sobrescribirían.
     - Comprobación de compatibilidad de esquemas entre el backup y la versión actual de la base de datos.
  3. *Restauración selectiva controlada y salvaguardas:*
     - Permitir restauración selectiva por conjunto de datos solo si no se vulnera la integridad referencial.
     - Parámetro configurable para la protección de notas históricas (`PRESERVAR_CALIFICACIONES_HISTORICAS_EN_RESTORE`).
     - Validación de integridad de archivo: hashes SHA-256, estructura JSON y metadatos del backup.
     - Requerir confirmación reforzada y crear obligatoriamente un respaldo del estado vivo inmediatamente antes de aplicar la restauración definitiva.
     - Ejecutar suite de integridad referencial posterior al proceso de recuperación.
- **Criterios de Aceptación:**
  - [ ] La simulación se ejecuta sin modificar ninguna celda o documento vivo.
  - [ ] Se identifican con precisión matemática registros agregados, eliminados y modificados.
  - [ ] Se detectan conflictos de identificadores y advertencias por sobrescritura de transacciones posteriores.
  - [ ] Se genera automáticamente un respaldo previo al inicio de cualquier restauración definitiva.
  - [ ] La restauración queda auditada y es seguida por chequeos de integridad referencial automáticos.
  - [ ] Se comprueba la respuesta controlada ante una restauración fallida y su protocolo de contingencia.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 4170-4217; clave TASK-089; asignación única: Otros -->

---

<!-- ID: TASK-089 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-089] [P0] Ampliación de Pruebas Automatizadas End-to-End y Cobertura de Fallos Interdepartamentales
- **Orden de Ejecución:** 7
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `tests/regression/academic-grading-suite.js`
  - `backend/developer-service/Code.gs` (`runEndToEndInterdepartmentalRegressionSuite`)
- **Subcapacidades Relacionadas:** F30-14, F30-01.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección D (INT-01 a INT-16) y Sección H.
- **Problema Detectado y Riesgos:**
  Aunque existen 53 pruebas pasando, la auditoría evidenció que las pruebas actuales se concentran en lógica unitaria de evaluación y asistencia, mientras que los recorridos completos interdepartamentales (INT-01 a INT-16) presentan una cobertura de fallo, recuperación y concurrencia que debe ser automatizada y sistematizada para evitar regresiones invisibles en producción.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Cobertura automatizada de los 16 recorridos interdepartamentales (INT-01 a INT-16):*
     - INT-01: Admisión y Matrícula Completa con generación de cargos arancelarios.
     - INT-02: Cambio de Grado/Sección con preservación de historial de calificaciones.
     - INT-03: Registro, revisión de actas, cierre y publicación de calificaciones ponderadas.
     - INT-04: Registro de asistencia, deduplicación atómica y despacho de alertas tempranas.
     - INT-05: Confirmación de pago, comprobante fiscal SAR y asiento contable por partida doble.
     - INT-06: Anulación de pago, reversión contable y reactivación de saldo en cargo.
     - INT-07: Contratación de personal, habilitación de usuario RBAC y alta en nómina salarial.
     - INT-08: Modificación de roles y revocación inmediata de sesiones activas.
     - INT-09: Solicitud, validación presupuestaria y aprobación jerárquica de compras (> L 50,000).
     - INT-10: Recepción de mercancía física, actualización de Kardex y cuenta por pagar.
     - INT-11: Procesamiento de planilla con deducciones hondureñas (IHSS/RAP/ISR) y pólizas contables.
     - INT-12: Emisión y cuadre de reportes institucionales contra fuentes transaccionales.
     - INT-13: Emisión de constancias con CUV y descarga autenticada con tokens firmados.
     - INT-14: Notificación multicanal con clave de deduplicación y control de entrega.
     - INT-15: Recuperación idempotente ante interrupciones de red sin duplicidad de datos.
     - INT-16: Despliegue seguro con validación previa de contratos y chequeos de salud.
  2. *Escenarios obligatorios de fallo, concurrencia y estrés:*
     - Fallo en etapa intermedia con verificación de compensación.
     - Reintentos con payloads idénticos para confirmar idempotencia.
     - Solicitudes concurrentes sobre el mismo estudiante o cuenta.
     - Pérdida de conexión tras confirmación en backend.
     - Permisos revocados en mitad de una transacción.
     - Ejecución sobre datos sintéticos aislados sin alterar tablas de producción.
  3. *Generación de reportes de ejecución:*
     - Detallar: prueba, resultado esperado, resultado observado, duración, versión evaluada y estado.
     - Prohibir que la suite reporte éxito si se omiten pruebas obligatorias.
- **Criterios de Aceptación:**
  - [ ] Los 16 recorridos integrales cuentan con pruebas automatizadas ejecutables en Node.js y Apps Script.
  - [ ] Cada proceso crítico cuenta con casos de prueba de fallo y compensación verificados.
  - [ ] Se verifica la ausencia de duplicados ante solicitudes repetidas.
  - [ ] Los resultados de las pruebas se vinculan formalmente al identificador de versión desplegada.
  - [ ] La suite se ejecuta en un entorno aislado sin corromper la base de datos real.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 4942-4989; clave TASK-109; asignación única: Otros -->

---

<!-- ID: TASK-109 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-109] [P0] Reconocimiento de archivos, detección de estructura y configuración de origen
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 1 (Lectura estructural de archivos base)
- **Componentes Afectados:**
  - `teacher-dashboard.html`: biblioteca SheetJS y modal `#modal-excel-importer`
  - `js/teacher.js`: controlador de carga y lectura mediante `FileReader`, `XLSX.read` y `sheet_to_json`
  - `backend/accounting-service/Code.gs` (`validateImportPreview`, `parseSpreadsheetMetadata`)
- **Subcapacidades Relacionadas:** F35-01, F35-02, F35-05.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md` / Sección C (F35-01, F35-02, F35-05), Matriz CAR-F35-01, CAR-F35-02 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El importador utiliza SheetJS para leer archivos, pero selecciona automáticamente la primera hoja y presupone rígidamente que los encabezados están en la primera fila. No permite elegir hojas, identificar encabezados desplazados ni delimitar las filas y columnas que deben procesarse. Tampoco existe una comprobación suficientemente estricta del archivo antes de analizarlo, generando columnas `__EMPTY` y datos desfasados ante archivos reales con membretes o notas institucionales.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Selección de hojas y análisis de metadatos:*
     - Ampliar la lectura para que el usuario pueda seleccionar la hoja que desea importar cuando el archivo contenga varias.
     - Mostrar los nombres de las hojas disponibles, su cantidad aproximada de filas y columnas y una pequeña muestra de contenido.
     - Detectar automáticamente la fila probable de encabezados mediante el análisis de valores y estructura, sin asumir que corresponde a la primera fila.
  2. *Delimitación y configuración manual de rangos:*
     - Permitir seleccionar manualmente:
       * Hoja de origen.
       * Fila de encabezados.
       * Primera fila de datos.
       * Última fila de datos.
       * Rango de columnas a procesar.
     - Reconocer archivos que contengan títulos institucionales, fechas de generación, nombres de empresas, subtítulos, notas y espacios antes de los encabezados.
     - Detectar filas vacías, columnas completamente vacías y encabezados repetidos dentro de los datos.
     - Permitir procesar archivos sin encabezados, presentando las columnas mediante identificadores temporales descriptivos (Columna A, Columna B, Columna C).
     - Permitir excluir columnas y filas sin modificar el archivo original.
  3. *Reconocimiento estricto de CSV y validación de integridad:*
     - Reconocer correctamente CSV con delimitadores coma (`,`), punto y coma (`;`) y tabulación (`	`), siempre que el formato sea admitido.
     - Detectar o permitir configurar la codificación del CSV (UTF-8, ISO-8859-1/Latin-1), conservando caracteres acentuados, eñes y símbolos.
     - Validar que el contenido real corresponda al formato declarado y no confiar exclusivamente en la extensión del archivo.
     - Detectar archivos dañados, vacíos, protegidos con contraseña o cifrados que no puedan procesarse y explicar claramente el motivo del rechazo.
     - Mantener XLSX y CSV como formatos obligatorios. El formato XLS solo debe ofrecerse si se comprueba que la biblioteca y el flujo completo lo procesan correctamente con sus limitaciones.
  4. *Parametrización configurable en plataforma:*
     - Configuración en `ConfiguracionInstitucional`: `LIMITE_MAXIMO_FILAS_IMPORTACION` (por defecto 2,500 filas) y `LIMITE_MAXIMO_TAMANO_ARCHIVO_MB` (por defecto 15 MB) para evitar procesamientos que excedan las cuotas disponibles.
- **Criterios de Aceptación:**
  - [ ] Un XLSX con varias hojas permite seleccionar cualquiera de ellas mostrando su cantidad de filas.
  - [ ] Un archivo con encabezados en la fila 4 permite detectar o seleccionar esa fila sin generar columnas `__EMPTY` como campos de destino.
  - [ ] Un archivo sin encabezados permite asignar manualmente sus columnas mediante etiquetas temporales.
  - [ ] Las filas y columnas excluidas no aparecen en la validación ni en la importación.
  - [ ] Un CSV separado por punto y coma se procesa correctamente sin mezclar columnas.
  - [ ] Los archivos con codificación incompatible, contenido corrupto o formato no admitido se rechazan sin iniciar importaciones parciales.
  - [ ] El archivo original permanece intacto en el dispositivo del usuario.
- **Dependencias:** Lectura base de archivos en frontend/backend.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 4990-5045; clave TASK-110; asignación única: Otros -->

---

<!-- ID: TASK-110 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-110] [P0] Motor de reconocimiento semántico y correspondencia interactiva de columnas
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 2 (Correspondencia semántica e independencia posicional)
- **Componentes Afectados:**
  - `js/teacher.js`: construcción de correspondencias y controlador UI
  - `#modal-excel-importer` en `teacher-dashboard.html`
  - `backend/accounting-service/Code.gs` (`suggestColumnMappings`, `validateImportPreview`)
  - Hoja de Cálculo: `CatalogoCamposImportacion`
- **Subcapacidades Relacionadas:** F35-03, F35-04.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md` / Sección C (F35-03, F35-04), Matriz CAR-F35-03, CAR-F35-04 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Actualmente se asigna la primera columna del archivo al identificador del registro. No existe reconocimiento semántico, diccionario de sinónimos ni una interfaz para confirmar correspondencias. Esto provoca desalineación de columnas, corrupción de expedientes y registros erróneos cuando los encabezados son diferentes o cuando las columnas cambian de orden.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Motor semántico multivariable:*
     - Implementar un mecanismo de reconocimiento de encabezados basado en:
       * Coincidencia exacta.
       * Normalización de mayúsculas, minúsculas, espacios y tildes.
       * Diccionario de sinónimos contextual por módulo (ej. `Alumno`, `Estudiante`, `Educando` -> `Estudiante Relacionado`; `No. Cuenta`, `Cta`, `Cuenta` -> `Cuenta Relacionada`; `Cantidad`, `Valor`, `Monto`, `Importe` -> `Importe de la Operación`; `Mes a cancelar`, `Periodo` -> `Período Cobrado`; `ID matrícula` -> `Matrícula Relacionada`).
       * Abreviaturas y variaciones frecuentes.
       * Coincidencia aproximada de texto (algoritmo de Levenshtein).
       * Tipo y contenido de los valores encontrados en las celdas.
       * Contexto del módulo y entidad de destino.
  2. *Niveles de confianza y desambiguación:*
     - Calcular un nivel de confianza para las sugerencias:
       * Coincidencia exacta (100%).
       * Coincidencia de alta confianza (>= 80%).
       * Coincidencia probable (60-79%).
       * Coincidencia ambigua (< 60%).
       * Sin correspondencia.
     - Prohibir terminantemente asignar automáticamente campos obligatorios cuando exista ambigüedad.
     - No utilizar la posición de la columna como criterio determinante de correspondencia.
     - Permitir asignación manual, modificación, eliminación y exclusión de correspondencias.
     - Identificar campos obligatorios del destino que todavía no tienen una columna asignada.
     - Detectar cuando dos columnas parecen representar el mismo campo y solicitar que el usuario determine cuál utilizar o si existe una regla de combinación válida (ej. combinar `Primer Nombre` y `Primer Apellido`).
  3. *Interfaz de correspondencias y nombres descriptivos:*
     - Crear una tabla interactiva de correspondencias:
       * Nombre de la columna de origen y ejemplos de valores encontrados.
       * Selector desplegable del campo descriptivo de destino.
       * Tipo de dato esperado (Texto, Fecha, Moneda, Referencia).
       * Estado visual de la correspondencia (Confirmado, Sugerido, Ambiguo, Sin Asignar).
     - Prohibir la exposición de nombres internos técnicos de la base de datos; utilizar descripciones claras y comprensibles.
  4. *Parametrización configurable en plataforma:*
     - Configuración en `ConfiguracionInstitucional`: `UMBRAL_CONFIANZA_MAPEADO_AUTOMATICO` (por defecto 80%) y `EXIGIR_CONFIRMACION_MANUAL_MAPEO` (Valores: `SIEMPRE` vs. `SOLO_SI_HAY_AMBIGUEDADES`).
- **Criterios de Aceptación:**
  - [ ] El ejemplo de pagos se corresponde correctamente aunque las columnas aparezcan en orden totalmente alterado.
  - [ ] El sistema reconoce sinónimos y variaciones ortográficas en español.
  - [ ] Los campos ambiguos se señalan visualmente y requieren confirmación obligatoria.
  - [ ] Las columnas desconocidas pueden excluirse sin bloquear el resto del archivo.
  - [ ] Los campos obligatorios sin correspondencia impiden avanzar al siguiente paso.
  - [ ] La interfaz permite modificar las sugerencias y actualiza la vista previa reactivamente.
  - [ ] Una correspondencia no confirmada no se convierte silenciosamente en una asignación definitiva.
- **Dependencias:** F35-Task01.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5046-5084; clave TASK-111; asignación única: Otros -->

---


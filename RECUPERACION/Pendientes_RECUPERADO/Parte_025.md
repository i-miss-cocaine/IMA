  Existe consulta de trámites enviados por usuarios mediante `getAdministrativeRequests`, pero no existe una bandeja formal de salida para que Secretaría, Dirección, Contabilidad y otros departamentos puedan controlar los documentos que emiten y verificar qué ocurrió después del envío. Actualmente no se diferencian de forma suficiente el envío solicitado, la entrega, la apertura, la lectura y la recepción formal, dejando a la institución sin respaldo legal probatorio ante citaciones o notificaciones oficiales.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Bandeja de salida personal y departamental:*
     - Incorporar vistas de bandeja de salida personal (`mis despachos`) y departamental (`despachos del departamento`).
     - Registrar y consultar cada emisión con:
       * Identificador único de entrega (`entregaId`).
       * Identificador del documento (`documentoId`).
       * Identificador del trámite o expediente relacionado (`tramiteId`).
       * Remitente (`emisorUserId`).
       * Departamento de origen.
       * Destinatario o destinatarios (individual o lista).
       * Fecha y hora ISO de emisión y despacho.
       * Documento y versión exacta enviada.
       * Archivos adjuntos y sus hashes asociados.
       * Medio o canal de entrega (portal institucional, correo, notificación push).
       * Estado individualizado de cada destinatario.
  2. *Diferenciación rigurosa de estados y acontecimientos de entrega:*
     - Diferenciar inequívocamente y sin equiparaciones automáticas:
       * `Preparado`: Documento elaborado en borrador.
       * `Envío Solicitado`: Encolado para despacho.
       * `Enviado`: Emitido por el servidor.
       * `Entregado`: Depositado en el canal o casilla del destinatario.
       * `Abierto o Consultado`: El destinatario abrió o descargó el documento.
       * `Recibido Formalmente`: El destinatario confirmó la recepción expresa.
       * `Respondido`: El trámite derivó en una contestación.
       * `Devuelto o Rechazado`: Rebotado por dirección inválida o rechazo.
       * `Fallido`: Error técnico de transmisión.
     - Regla estricta: La apertura de una notificación o recepción de un correo jamás debe interpretarse como recepción formal de un documento oficial vinculante.
  3. *Acuses de recibo verificables y reenvíos:*
     - Generar acuse de recibo con identificador único, marca temporal, IP y hash del documento recibido al momento en que el destinatario confirme la recepción.
     - En envíos multidestinatario, conservar el estado de entrega y lectura independiente para cada uno.
     - Permitir reenviar documentos ante fallos de entrega sin sobrescribir ni borrar los intentos fallidos previos.
     - Mantener la relación con el expediente original evitando generar copias huérfanas.
  4. *Parametrización configurable en plataforma:*
     - Parámetro en `ConfiguracionInstitucional`: `MODALIDAD_ACUSE_RECIBO_NOTIFICACIONES`: Valores `EXPLICITO_CLIC_CONFIRMACION` (exige botón de aceptación de recibido) vs. `AUTOMATICO_POR_LECTURA` (toma la apertura como recepción con advertencia).
- **Criterios de Aceptación:**
  - [ ] Emitir un documento desde un departamento y comprobar que aparece de inmediato en su bandeja de salida.
  - [ ] Verificar que remitente, destinatario, fecha, versión documental y hashes quedan registrados en `EntregasDocumentales`.
  - [ ] Comprobar que un fallo de transmisión no se marque falsamente como entrega exitosa.
  - [ ] Abrir el documento desde la cuenta del destinatario y verificar que se registra la consulta sin marcarlo automáticamente como "Recibido Formalmente".
  - [ ] Confirmar formalmente la recepción y comprobar la generación del acuse con IP y marca de tiempo.
  - [ ] Enviar a múltiples destinatarios y verificar que cada uno conserva su propio estado de lectura y entrega.
  - [ ] Intentar consultar la bandeja de salida de otro departamento sin autorización y verificar que el acceso es denegado (error 403).
  - [ ] Comprobar que un reenvío conserva el historial del intento previo sin destruirlo.
  - [ ] Modificar una copia posterior del documento y verificar que el acuse original permanece vinculado a la versión efectivamente recibida.
- **Dependencias:** F34-Task04 (integridad criptográfica), F34-Task06 (notificaciones de envío y entrega), historial institucional.
- **Estado:** [ ] Pendiente

---
---
### [TASK-109] [F35-Task01] [P0] Reconocimiento de archivos, detección de estructura y configuración de origen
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

---
---
### [TASK-110] [F35-Task02] [P0] Motor de reconocimiento semántico y correspondencia interactiva de columnas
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

---
---
### [TASK-111] [F35-Task03] [P0] Normalización regional, interpretación de tipos y conservación de valores originales
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 3 (Integridad de tipos y formatos regionales)
- **Componentes Afectados:**
  - `js/teacher.js`: lectura mediante `XLSX.read` y `sheet_to_json` con opciones de texto
  - `backend/accounting-service/Code.gs` (`normalizeImportValue`, `validateImportPreview`)
- **Subcapacidades Relacionadas:** F35-06, F35-07.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md` / Sección C (F35-06) y Matriz CAR-F35-06.
- **Problema Detectado y Riesgos:**
  El procesamiento actual pierde ceros iniciales de identificadores alfanuméricos (`00125` se convierte en `125`), trunca números largos (>15 dígitos) por notación científica o redondeo de punto flotante, y carece de reglas para interpretar fechas ambiguas (`01/02/2026`) e importes con diferentes formatos regionales (`1.250,50` vs `1,250.50`).
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Preservación de ceros a la izquierda y valores originales:*
     - Implementar una capa de interpretación y normalización que considere el tipo de dato esperado por el campo de destino.
     - Conservar el valor original de cada celda y separar ese valor de su representación normalizada.
     - No convertir identificadores a números cuando deban conservarse como texto: preservar ceros a la izquierda en matrículas, cuentas, códigos, teléfonos e identificadores personales.
     - Si Excel almacenó un identificador como número puro, recuperar la representación visible si el formato de celda lo indica; si no hay información suficiente, solicitar una regla explícita en lugar de inventar ceros.
     - Evitar que números largos se conviertan a notación científica o pierdan precisión.
  2. *Normalización regional de fechas e importes:*
     - Reconocer formatos regionales de fecha: `DD/MM/AAAA`, `MM/DD/AAAA`, `AAAA/MM/DD`, guiones, puntos y nombres de meses.
     - Cuando una fecha sea ambigua (ambos componentes <= 12), solicitar al usuario que indique el formato aplicable antes de validar los registros.
     - Permitir establecer una configuración regional para toda la importación y una configuración específica por columna.
     - Normalizar importes con coma o punto decimal, separadores de miles, signos negativos y formatos entre paréntesis, convirtiendo a valor numérico de 2 decimales sin pérdida de centavos.
     - Conservar correctamente acentos, eñes, símbolos monetarios y caracteres especiales.

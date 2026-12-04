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
     - Limpiar espacios invisibles y caracteres de control sin modificar el contenido significativo.
  3. *Parametrización configurable en plataforma:*
     - Configuración en `ConfiguracionInstitucional`: `FORMATO_FECHA_IMPORTACION_PREDETERMINADO` (`DD/MM/AAAA` vs `AAAA-MM-DD`) y `SEPARADOR_DECIMAL_IMPORTACION` (`PUNTO` vs `COMA` vs `AUTO_DETECTAR`).
- **Criterios de Aceptación:**
  - [ ] El código `00125` se conserva como texto `"00125"` cuando representa un identificador.
  - [ ] Los números largos de más de 15 dígitos mantienen su valor exacto sin notación científica.
  - [ ] Las cifras `1.250,50` y `1,250.50` se interpretan correctamente según la configuración seleccionada.
  - [ ] Una fecha ambigua no se convierte silenciosamente en una fecha incorrecta.
  - [ ] Los valores no interpretables se identifican con fila, columna y motivo.
  - [ ] El valor original permanece disponible para consulta e informes de error.
  - [ ] La normalización no altera el archivo original.
- **Dependencias:** F35-Task01, F35-Task02.
- **Estado:** [ ] Pendiente

---
---
### [TASK-112] [F35-Task04] [P0] Esquemas de importación, validaciones de negocio y comprobación de campos obligatorios
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 4 (Validación de reglas particulares por entidad)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`validateImportPreview`, `getImportSchemaByEntity`)
  - `#excel-target-module` en `teacher-dashboard.html`
  - Hoja de Cálculo: `EsquemasImportacionEntidades`
- **Subcapacidades Relacionadas:** F35-07, F35-20.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md` / Sección C (F35-07, F35-20) y Matriz CAR-F35-07, CAR-F35-20.
- **Problema Detectado y Riesgos:**
  `validateImportPreview(payload)` solamente comprueba la presencia del campo identificador. No valida los tipos de datos, campos obligatorios, longitudes máximas y mínimas, catálogos ni reglas particulares de cada entidad, arriesgando la inserción de registros truncados o corruptos.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Esquemas estructurados por entidad:*
     - Definir las reglas de importación por entidad y tipo de información. Cada entidad importable debe disponer de una definición que especifique:
       * Nombre descriptivo.
       * Campos disponibles y campos obligatorios.
       * Tipos de datos y longitudes permitidas.
       * Valores admitidos y catálogos de referencia.
       * Identificadores únicos.
       * Relaciones obligatorias.
       * Restricciones de creación y actualización.
       * Permisos requeridos para operar.
     - Prohibir el uso de un único conjunto de validaciones genéricas para todos los módulos.
  2. *Validación exhaustiva registro por registro:*
     - Validar cada registro individualmente y comprobar la consistencia entre campos relacionados.
     - Identificar valores fuera de los catálogos permitidos.
     - Diferenciar errores bloqueantes de advertencias.
     - Mostrar el valor recibido, el campo de destino y la regla específica incumplida.
     - Mantener la validación del lado servidor como autoridad final, impidiendo que manipulaciones en cliente eludan las comprobaciones.
- **Criterios de Aceptación:**
  - [ ] Un registro sin un campo obligatorio se clasifica inmediatamente como inválido.
  - [ ] Una fecha, cantidad o código incompatible se rechaza con el motivo específico.
  - [ ] Las reglas particulares de una entidad no interfieren con las demás.
  - [ ] Los valores fuera de catálogo se identifican antes de cualquier persistencia.
  - [ ] La validación del frontend no permite omitir las comprobaciones del backend.
  - [ ] Un registro inválido no se presenta como listo para importar.
- **Dependencias:** F35-Task02, F35-Task03.
- **Estado:** [ ] Pendiente

---
---
### [TASK-113] [F35-Task05] [P0] Validación relacional, detección de duplicados y resolución de conflictos
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 5 (Consistencia relacional y prevención de colisiones)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`validateImportReferencesAndDuplicates`)
  - `backend/academic-service/Code.gs`, `backend/user-service/Code.gs`
  - Hojas de Cálculo: `Estudiantes`, `MatriculasEstudiantes`, `CatalogoCuentasContables`, `CargosEstudiante`
- **Subcapacidades Relacionadas:** F35-08, F35-09.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md` / Sección C (F35-08, F35-09) y Matriz CAR-F35-08, CAR-F35-09.
- **Problema Detectado y Riesgos:**
  El importador no comprueba si las referencias de los registros existen en la base de datos ni detecta duplicados dentro del archivo o frente a los registros existentes. Esto permite insertar transacciones huérfanas, pagos a estudiantes inexistentes y operaciones duplicadas masivas.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Validación de referencias cruzadas y entidades relacionadas:*
     - Consultar las entidades relacionadas antes de permitir la importación:
       * Estudiantes (`estudianteId` en `Estudiantes`).
       * Matrículas (`matriculaId` en `MatriculasEstudiantes`).
       * Cuentas y responsables financieros en `CatalogoCuentasContables`.
     - Comprobar que las referencias no solo existan, sino que pertenezcan a la relación correcta (ej. que la cuenta bancaria corresponda al tutor del estudiante).
     - Detectar referencias inexistentes, inactivas, ambiguas o incompatibles, impidiendo la creación de relaciones huérfanas.
  2. *Detección de duplicados internos y externos:*
     - *Duplicados internos:* Detectar filas duplicadas dentro del archivo utilizando identificador principal, identificadores secundarios o combinaciones clave de campos.
     - *Duplicados externos:* Comparar los registros entrantes con los existentes en la plataforma, clasificando como:
       * `Crear`: Registro nuevo que no existe.
       * `Actualizar`: Registro existente que recibiría cambios en campos permitidos.
       * `Sin Cambios`: Registro existente con exactamente la misma información.
       * `Omitir`: Registro descartado por política.
       * `Revisión`: Ambigüedad que requiere intervención manual.
       * `Conflicto`: Inconsistencias o colisiones de datos.
       * `Error`: Datos inválidos.
     - No fusionar estudiantes, responsables o cuentas únicamente porque compartan un nombre común.
  3. *Resolución de conflictos y políticas configurables:*
     - Mostrar los valores actuales y los entrantes en caso de actualización.
     - Permitir resolver manualmente los conflictos antes de ejecutar la importación.
     - Parámetro en `ConfiguracionInstitucional`: `POLITICA_DUPLICADOS_IMPORTACION`: Valores `OMITIR_EXISTENTES` (por defecto) vs. `ACTUALIZAR_EXISTENTES` vs. `RECHAZAR_LOTE_COMPLETO`.
- **Criterios de Aceptación:**
  - [ ] Una matrícula o estudiante inexistente se identifica antes de guardar.
  - [ ] Una cuenta vinculada a un responsable diferente se marca como conflicto relacional.
  - [ ] Dos filas con el mismo identificador dentro del archivo se detectan como duplicadas.
  - [ ] Una operación ya registrada no vuelve a crearse como nueva.
  - [ ] Las actualizaciones muestran las diferencias entre los valores actuales y propuestos.
  - [ ] La validación relacional respeta estrictamente los permisos del usuario.
- **Dependencias:** F35-Task04.
- **Estado:** [ ] Pendiente

---
---
### [TASK-114] [F35-Task06] [P0] Vista previa integral, simulación y autorización obligatoria de importación
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 6 (Simulación completa sin persistencia previa)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`validateImportPreview`)
  - `#modal-excel-importer`, `#btn-submit-excel-import` en `teacher-dashboard.html`
  - `js/teacher.js`
- **Subcapacidades Relacionadas:** F35-10, F35-11.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md` / Sección C (F35-10, F35-11) y Matriz CAR-F35-10, CAR-F35-11.
- **Problema Detectado y Riesgos:**
  La vista previa actual solamente presenta el número total de filas. Además, el botón `#btn-submit-excel-import` envía directamente los datos a persistencia sin exigir una validación aprobada y una confirmación basada en los efectos reales simulados, arriesgando ejecuciones a ciegas.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Simulación completa sin efectos persistentes:*
     - Convertir `validateImportPreview(payload)` en una simulación completa que ejecute correspondencias, normalizaciones, validaciones, relaciones y duplicados sin modificar ninguna celda de negocio.
     - Presentar un resumen cuantitativo: total analizados, nuevos a crear, existentes a actualizar, sin cambios, omitidos, pendientes de revisión y errores bloqueantes.
  2. *Inspección individual y filtros:*
     - Mostrar los registros individualmente con filtros por categoría.
     - Mostrar diferencias entre valores actuales y propuestos en actualizaciones.

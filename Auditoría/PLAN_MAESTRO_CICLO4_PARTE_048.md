# Plan Maestro IMA — Ciclo 4, parte activa 048
**Tarea matriz:** C4-003 · **Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.

## OCR de editor, asistente de importación y marcas de agua

### TASK-448 / F32-TASK10 — OCR asistido del editor PDF y sugerencia de campos overlay
**Canónico provisional:** TASK-448 · **Alias:** F32-TASK10 · **P2**. Ambos describen OCR de páginas escaneadas para sugerir campos editables en el editor PDF, con bounding boxes y confirmación humana. El motor OCR general permanece en TASK-353; no duplicar servicio.

**Fuentes:** TASK-448, Secretaria/Parte_046.md, blob `6f79b3d6b91bebfff52e0b2a785192c0bbfe7ed6`; F32-TASK10, Otros/Parte_060.md, blob `a02d134b046835b45002c4a9d02428fd9cd82c47`.

<!-- ID: TASK-448 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-448] [P2] Motor OCR y Reconocimiento Semántico Asistido para Documentos Escaneados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 12
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs` (`processScannedPdfOcrRecognition`)
  - `js/teacher.js`
- **Subcapacidades Relacionadas:** F32-02, F32-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md` / Sección B (2, 10), Sección G y Backlog F32-Task10.
- **Problema Detectado y Riesgos:**
  Los documentos escaneados antiguos que carecen de texto digital seleccionable no ofrecen detección automática de etiquetas impresas ("Nombre del Estudiante:", "Grado:"), obligando a una transcripción manual.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Detección de contenido escaneado:*
     - Comprobar si las páginas contienen texto digital seleccionable (`page.getTextContent()`).
     - Si la página es predominantemente una imagen de mapa de bits, advertir al usuario y sugerir escaneo OCR asistido.
  2. *Reconocimiento semántico asistido:*
     - Conexión opcional con motor OCR ligero para extraer palabras clave y coordenadas aproximadas en español.
     - Proponer campos de texto situados a la derecha de etiquetas reconocidas ("Nombre:", "DNI:").
     - Mantener el PDF escaneado original intacto en el fondo sin alteraciones destructivas de píxeles.
- **Criterios de Aceptación:**
  - [ ] Detecta con precisión si un PDF requiere OCR y emite la recomendación pertinente.
  - [ ] Las sugerencias semánticas reconocen etiquetas comunes en documentos escolares en español.
  - [ ] El archivo PDF original permanece inalterado.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 16129-16159; clave TASK-449; asignación única: Secretaria -->

---



**Alias F32-TASK10:** integra OCR autorizado (local/proveedor), detección de páginas rasterizadas, español y coordenadas; muestra precisión/idioma, protege documentos sensibles y exige revisión humana antes de crear campos. Se conserva como alias, no implementación separada.

---

### TASK-323 / F35-TASK09 — Asistente guiado de importación responsivo de cuatro pasos
**Canónico provisional:** TASK-323 · **Alias:** F35-TASK09 · **Prioridad:** P1 en TASK-323 vs P2 en F35-TASK09. Mismo entregable UX para carga/origen, correspondencias, validación/simulación y ejecución/resultados. Se conserva conflicto de prioridad.

**Fuentes:** TASK-323, Otros/Parte_046.md, blob `6784385fbaa74a2e202fe23086697321d44ca395`; F35-TASK09, Parte_060.md, blob `a02d134b046835b45002c4a9d02428fd9cd82c47`.

<!-- ID: TASK-323 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-323] [P1] Asistente guiado de importación y mejora integral de la experiencia de usuario
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 14 (Experiencia interactiva guiada y diseño responsivo móvil)
- **Componentes Afectados:**
  - `#modal-excel-importer` en `teacher-dashboard.html`
  - `js/teacher.js`
- **Subcapacidades Relacionadas:** F35-17.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md` / Sección C (F35-17), Matriz CAR-F35-17 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El modal actual es estático, presenta resúmenes crudos de texto y carece de un flujo guiado. Los usuarios no tienen claridad sobre en qué etapa se encuentran, cómo corregir errores o qué impacto real tendrán las operaciones en la base de datos, además de sufrir desbordamiento visual en dispositivos móviles.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Asistente estructurado en 4 etapas:*
     - Reestructurar el modal `#modal-excel-importer` en un asistente interactivo con barra de avance:
       * *Etapa 1. Archivo y Origen:* Selección de archivo, selector de hoja XLSX, delimitador/codificación CSV, delimitación de encabezados desplazados y muestra previa de filas.
       * *Etapa 2. Correspondencias:* Tabla visual de mapeo interactivo con sugerencias semánticas, ejemplos de celdas, nivel de confianza, exclusión de columnas y alerta de obligatorios pendientes.
       * *Etapa 3. Validación y Simulación:* Matriz de efectos cuantificados (Crear, Actualizar, Omitir, Errores), filtros por categoría, comparador de valores anteriores vs nuevos y opciones de corrección.
       * *Etapa 4. Ejecución y Resultados:* Confirmación explícita con resumen final, barra de progreso en tiempo real, estadísticas finales y descarga inmediata de informe de errores CSV.
  2. *Navegación contextual y diseño adaptable:*
     - Permitir regresar a etapas anteriores conservando íntegras las configuraciones y mapeos ya definidos.
     - Indicador visual claro del estado: Validando, Simulando, Importando o Procesando Resultados.
     - Adaptar tablas y controles a dispositivos móviles y pantallas menores a 768px sustituyendo filas anchas por tarjetas responsivas táctiles.
     - Prohibir que los botones de confirmación se habiliten si existen errores bloqueantes sin resolver.
- **Criterios de Aceptación:**
  - [ ] El usuario completa el flujo guiado de principio a fin sin requerir conocimientos técnicos de base de datos.
  - [ ] No es posible saltar etapas obligatorias sin cumplir sus condiciones de validación.
  - [ ] Regresar a una etapa anterior no borra las correspondencias ni configuraciones confirmadas.
  - [ ] Los errores identifican con claridad la fila y columna con instrucciones precisas de solución.
  - [ ] La interfaz funciona de forma fluida y accesible tanto en ordenadores de escritorio como en teléfonos móviles.
- **Dependencias:** Integración completa de las etapas anteriores (F35-Task01 a F35-Task13).
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12032-12057; clave TASK-324; asignación única: Otros -->

---



**Alias F35-TASK09:** cuatro pasos claros, navegación atrás sin pérdida, confirmación bloqueada sin preview válido, responsive/teclado y pruebas de cancelación, sesión expirada y error de red.

---

### TASK-458 / F40-TASK29 — Marcas de agua dinámicas y trazabilidad de copias consultadas
**Canónico provisional:** TASK-458 · **Alias:** F40-TASK29 · **P2**. Mismo entregable de watermark en copias derivadas y registro de usuario/versión/fecha. La marca nunca modifica el original ni su hash.

**Fuentes:** TASK-458, Secretaria/Parte_047.md, blob `f2259a40b1a1080c1872c1fc21907244389f76bd`; F40-TASK29, Otros/Parte_060.md, blob `a02d134b046835b45002c4a9d02428fd9cd82c47`.

<!-- ID: TASK-458 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-458] [P2] Incorporar marcas de agua dinámicas y control de copias visualizadas (F40-20)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P2 (Media / Complementaria)
- **Orden de Ejecución:** 23 (Trazabilidad visual y prevención de fugas de pantalla)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`generateWatermarkedDocumentCopy`)
  - `js/teacher.js`, `js/ui-common.js`
- **Subcapacidades Relacionadas:** F40-26.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-26) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Los documentos descargados o visualizados no incorporan marcas identificatorias. Si un archivo es divulgado mediante captura o impresión, no es posible vincularlo a la sesión que lo obtuvo.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Marcas de agua dinámicas sobre copias derivadas:*
     - Configurar marcas de agua para categorías sensibles con: Identificador/nombre del usuario, Fecha y hora de generación, Identificador de sesión no secreto, Leyenda institucional (ej. "Copia de consulta"), ID parcial del documento.
     - Diferenciar: Visualización protegida, Descarga de copia marcada, y Descarga de original autorizada.
  2. *Preservación del original:*
     - La marca de agua se aplica exclusivamente sobre una copia derivada, sin alterar el binario original ni su hash SHA-256.
     - Evitar cubrir información esencial del documento.
     - Registrar qué usuario generó la copia, fecha y versión.
     - Permitir desactivar la marca en documentos donde interfiera con su validez oficial.
- **Criterios de Aceptación:**
  - [ ] Consultar un documento restringido muestra la marca de agua con los datos del usuario activo.
  - [ ] Descargar una copia marcada registra el evento en auditoría.
  - [ ] El hash del archivo original permanece intacto e inalterado.
  - [ ] La marca de agua no oculta información esencial ni impide la lectura.
- **Dependencias:** F40-Task04, F40-Task06, F40-Task02.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 16496-16534; clave TASK-461; asignación única: Secretaria -->

---



**Requisitos adicionales F40-TASK29:** identidad minimizada, timestamp, código de seguimiento, versión de copia marcada y registro de destinatario; no incluir PII excesiva ni alterar validez del original.

---

### F40-TASK28 — Clasificación asistida de sensibilidad documental
**ID independiente relacionado:** F40-TASK28 · **P2**. No es duplicado de TASK-140:
- TASK-140 define taxonomía/niveles y reglas de acceso por categoría, rol y ámbito.
- F40-TASK28 sugiere categorías mediante tipo/origen/metadatos/OCR con score/explicación y confirmación humana.
- La clasificación automática nunca concede permisos ni sustituye revisión humana; ante ambigüedad, aplicar fallback conservador.

**Fuente:** Otros/Original_legacy/Parte_060.md, blob `a02d134b046835b45002c4a9d02428fd9cd82c47`. TASK-140: Secretaria/Parte_025.md, blob `bfdfd41d84f538baf1c8e0b4f2f46de7af044cd3`.

<!-- ID: F40-TASK28 | Fuentes: AUDITORIAS/AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md -->
### [ ] [F40-TASK28] Implementar clasificación asistida de sensibilidad documental
- **Hallazgo de origen:** F40-25; ausencia de análisis de metadatos/OCR para sugerir categoría.
- **Severidad:** Media / P2. **Objetivo:** ayudar a etiquetar documentos sensibles sin confiar ciegamente en clasificación automática.
- **Acción ejecutable:** sugerir categoría usando tipo, origen, metadatos y texto OCR autorizado; mostrar confianza y explicación; requerir confirmación de usuario autorizado; aplicar etiqueta de sensibilidad a permisos/retención.
- **Archivos/módulos:** servicios Academic/User/Developer, `NivelSensibilidad`, F39-Task04/19/20, OCR y catálogo documental.
- **Dependencias/riesgos:** F40-Task01/06, F39-Task04/19, F38-Task02; riesgo de falsos negativos en datos médicos/financieros o de indexar contenido sensible sin autorización.
- **Alcance:** sugerencia asistida y revisión humana; no asignar automáticamente permisos ni tomar decisiones legales por modelo.
- **Criterios de aceptación:** categorías controladas; score/explicación; revisión humana; fallback conservador para documentos ambiguos; auditoría de cambios; pruebas de falsos positivos/negativos y datos sensibles.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; F40-25 está ausente.

---



## Límites
TASK-353 es el motor OCR; TASK-448 su uso en el editor PDF; TASK-323 la UX del importador; TASK-458 el control de copias; TASK-140 la taxonomía y permisos; F40-TASK28 la sugerencia asistida. No colapsar estos dominios.

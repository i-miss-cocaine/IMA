# Plan Maestro IMA — Ciclo 4, parte activa 031
**Tarea matriz:** C4-003 · **Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.

## Reconciliación del OCR documental
**Decisión provisional:** TASK-335, TASK-353 y TASK-393 describen el mismo motor OCR documental con revisión humana, extracción configurable e indexación. Se conserva **TASK-353** como ficha canónica por ser la especificación técnica más completa; **TASK-335** y **TASK-393** quedan como aliases históricos. No desplegar motores paralelos.
**Prioridad discrepante:** TASK-335/TASK-353 P1; TASK-393 P2. Mantener ambas prioridades en el registro hasta resolver con la matriz vigente.
**TASK-448** no es alias: es una función de editor PDF que detecta páginas rasterizadas y propone campos overlay; usa el OCR como servicio relacionado, pero no registra/extrae datos institucionales por sí mismo.
**Estado:** Pendiente; evidencia de cierre no aportada.

**Fuentes:** TASK-335 `Secretaria/Pendientes_legacy/Parte_039.md` (blob `0c03b0f88cfec35d885943741dd52196cf162bf6`); TASK-353 `Parte_041.md` (blob `65d2b4e677014edebf8fce979b09e59455ea6af9`); TASK-393 `Parte_044.md` (blob `a491fdc95c678ece81026f00c0a75a16096c7451`); TASK-448 `Parte_046.md` (blob `6f79b3d6b91bebfff52e0b2a785192c0bbfe7ed6`).

---

## TASK-353 — Motor OCR para documentos escaneados con corrección asistida
**ID canónico provisional:** TASK-353 · **Aliases:** TASK-335, TASK-393 · **Prioridad:** P1/P2 en conflicto.

<!-- ID: TASK-353 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-353] [P1] Motor OCR para documentos escaneados con corrección asistida
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 6 (Reconocimiento óptico de caracteres y validación humana)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`processDocumentOCR`, `saveVerifiedOCRData`)
  - `backend/accounting-service/Code.gs`
  - `js/teacher.js`, `teacher-dashboard.html`
  - Almacenamiento: Google Drive institucional
- **Subcapacidades Relacionadas:** F41-05.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-05), E (E2E-41-06) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  No existen funciones operativas de OCR en el backend. Los documentos PDF escaneados o fotografías de actas y certificados antiguos requieren transcripción manual obligatoria, limitando la digitalización masiva y generando cuellos de botella operativos.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Ingesta y reconocimiento óptico:*
     - Admitir PDFs escaneados e imágenes compatibles (JPG, PNG, TIFF) de una o varias páginas.
     - Validar tamaño, formato y legibilidad; detectar páginas en blanco, rotadas o con resolución deficiente.
     - Reconocer texto impreso en español (tildes, eñes, números, fechas y caracteres especiales).
     - Extraer bloques, líneas, palabras y coordenadas espaciales cuando el motor lo permita.
  2. *Extracción estructurada de entidades:*
     - Definir campos a extraer según el tipo documental (nombre, identidad, fecha, número de acta, notas).
     - Diferenciar valores detectados de valores confirmados; señalar campos dudosos o no reconocidos.
  3. *Interfaz comparativa de revisión humana:*
     - Mostrar el documento original escaneado a la izquierda y los campos extraídos a la derecha.
     - Resaltar en la imagen la ubicación del campo seleccionado para verificación inmediata.
     - Permitir al usuario corregir el texto, confirmar valores, marcar campos ilegibles o descartar el resultado.
     - Prohibir terminantemente que datos dudosos de OCR se asienten en la base de datos sin confirmación humana explícita.
  4. *Trazabilidad y resiliencia:*
     - Registrar usuario responsable, motor utilizado, fecha, texto bruto original y valores corregidos.
     - Procesar documentos extensos por páginas o bloques permitiendo reanudar trabajos interrumpidos.
- **Criterios de Aceptación:**
  - [ ] Un PDF escaneado sin texto vectorial es procesado extrayendo su contenido textual visible.
  - [ ] Documentos de varias páginas se procesan manteniendo la correspondencia página por página.
  - [ ] La interfaz comparativa resalta campos dudosos y permite su corrección manual antes de guardar.
  - [ ] La confirmación de datos queda formalmente asociada al usuario responsable en la bitácora.
  - [ ] El archivo escaneado original permanece intacto en custodia protegida en Google Drive.
  - [ ] Documentos ilegibles generan mensajes claros de error sin inventar datos ficticios.
- **Dependencias:** F41-Task06, almacenamiento documental y controles de seguridad de Fase 40.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12952-12989; clave TASK-354; asignación única: Secretaria -->

---



### Requisitos adicionales absorbidos desde TASK-335
- Reconocimiento español de múltiples páginas, párrafos y tablas, con correspondencia biunívoca del texto y página original y corrección de orientación/rotación.
- Extracción de nombres, identidades, fechas, números de acta y notas.
- Indexación del texto reconocido para búsqueda documental por contenido respetando permisos.
- El texto OCR nunca crea registros oficiales sin revisión y aprobación humana.

### Requisitos adicionales absorbidos desde TASK-393
- Esquemas de campos por tipo documental: partidas de nacimiento, certificados, DNI/identidades, constancias y admisión.
- Campos: nombres/apellidos, fecha/lugar de nacimiento, identidad, tutores, emisión e institución emisora.
- No sobrescribir registros institucionales existentes sin autorización y confirmación humana explícita.

---

## TASK-448 — OCR semántico asistido para el editor PDF
**ID independiente relacionado:** TASK-448 · **Prioridad:** P2 · **Estado:** Pendiente.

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



**Relación:** TASK-448 consume/recomienda OCR para sugerir ubicación de campos de texto sobre un PDF rasterizado. No sustituye el motor TASK-353 ni su flujo de extracción/confirmación de datos.

## Criterios transversales
- Original escaneado inmutable y en custodia protegida.
- Datos dudosos no se guardan sin confirmación humana trazable.
- Procesamiento por páginas/bloques reanudable, con límites de tamaño/legibilidad y errores explícitos.
- Indexación respeta los permisos documentales.
- TASK-340 (búsqueda documental por metadatos/contenido) es consumidor relacionado, no duplicado del motor OCR.

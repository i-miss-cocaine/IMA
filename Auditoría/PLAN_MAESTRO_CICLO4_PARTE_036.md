# Plan Maestro IMA — Ciclo 4, parte activa 036
**Tarea matriz:** C4-003 · **Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.

## Reconciliación del repositorio documental unificado
**Decisión:** TASK-212, TASK-340 y TASK-444 no son duplicados exactos; son capas complementarias de una misma capacidad:
- TASK-212: explorador institucional/UI, navegación, previsualización, acciones y permisos.
- TASK-340: motor/indexación de metadatos y contenido OCR.
- TASK-444: clasificación, etiquetas, favoritos/recientes y filtros avanzados.
Se mantienen los tres IDs y criterios; la implementación debe compartir repositorio, índice y autorización, no crear tres motores o catálogos paralelos.

**Fuentes:** TASK-212 `Secretaria/Pendientes_legacy/Parte_033.md`, blob `b8e6db115c7a5ea2c5c0aee599fe92f3f155fe39`; TASK-340 `Parte_040.md`, blob `b65dc2fb015920701098a60dd8885bd2f346078e`; TASK-444 `Parte_045.md`, blob `48f54700491b867bc3ebc22f70c7238c67559d97`.

---

## TASK-212 — Explorador documental institucional unificado
**Prioridad:** P1 · **Estado:** Pendiente.

<!-- ID: TASK-212 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-212] Explorador documental institucional unificado
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md` / Sección E (F22-01), Sección G (Defecto 4) y Plan de Trabajo TAREA 22-05
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Visibilidad institucional, búsqueda 360° de expedientes y eliminación de dispersión documental)
- **Archivos Involucrados:**
  - `dashboard-director.html`
  - `dashboard-secretaria.html`
  - `js/secretaria.js`
  - `backend/accounting-service/Code.gs` (nueva función `searchUnifiedDocumentRepository`)
- **Dependencias Expuestas:** Persistencia documental existente, Google Drive, expedientes estudiantiles y laborales, permisos RBAC/ABAC y registros de trámites.
- **Descripción del Alcance:**
  Los documentos se encuentran distribuidos entre diferentes hojas, carpetas y módulos sin una interfaz centralizada que permita consultar y administrar el archivo documental institucional de forma integral.
  Requerimientos Funcionales Detallados:
  1. Organización y clasificación multidimensional:
     - Desarrollar un explorador centralizado para navegar por: Expedientes de estudiantes, Expedientes familiares, Expedientes de empleados, Departamentos institucionales, Tipos de documentos, Solicitudes y trámites, Documentos emitidos, Documentos pendientes de aprobación, Documentos firmados, Documentos vencidos, Documentos archivados, y Documentos financieros/administrativos.
     - La clasificación debe utilizar metadatos y relaciones documentales, no depender exclusivamente de la ubicación física del archivo en Drive.
  2. Búsqueda y filtros combinables:
     - Filtros por: Nombre del estudiante o empleado, Identificador institucional, Grado y sección, Departamento, Categoría documental, Tipo de trámite, Fechas (creación, emisión, vencimiento), Estado, Responsable, Firmante, Código CUV y Número correlativo.
     - Ordenamiento por fecha, nombre, categoría y estado.
  3. Visualización y acciones autorizadas:
     - Previsualizar el documento (PDF e imágenes), descargarlo, consultar metadatos, ver historial, consultar firmas y evidencias, ver expediente al que pertenece, acceder a versiones anteriores y archivar.
     - Reunir información de registros existentes sin crear copias innecesarias de archivos en Drive.
     - Paginación o carga progresiva, filtros persistentes durante navegación y diseño adaptable a móvil, tablet y escritorio.
- **Criterios de Aceptación:**
  - [ ] Un documento escolar emitido aparece en el explorador.
  - [ ] Un documento laboral aparece en el explorador.
  - [ ] Un archivo adjunto a una solicitud aparece relacionado con ella.
  - [ ] Un mismo documento puede localizarse desde su expediente y desde su categoría sin duplicarse.
  - [ ] Los filtros pueden combinarse.
  - [ ] La búsqueda por CUV y número correlativo funciona.
  - [ ] La previsualización y descarga respetan los permisos.
  - [ ] Un usuario no puede consultar documentos de expedientes ajenos a su ámbito de autorización.
  - [ ] El explorador identifica correctamente documentos pendientes, firmados, vencidos y archivados.
  - [ ] La consulta no depende de que los archivos permanezcan en una carpeta física con un nombre determinado.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8515-8554; clave TASK-213; asignación única: Secretaria -->

---



---

## TASK-340 — Búsqueda documental unificada por metadatos y contenido
**Prioridad:** P1 · **Estado:** Pendiente.

<!-- ID: TASK-340 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-340] [P1] Implementación de búsqueda documental unificada por metadatos y contenido
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 13 (Indexación y motor de búsqueda documental transversal)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`searchDocumentsByMetadataAndContent`, `rebuildDocumentSearchIndex`)
  - `js/secretary.js`, `js/teacher.js`
  - Hoja de Cálculo: `IndiceBusquedaDocumental`
- **Subcapacidades Relacionadas:** 4.5.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección 4 (4.5) y Matriz CAR-F39-14.
- **Problema Detectado y Riesgos:**
  Localizar un documento histórico o expediente archivado exige conocer su carpeta exacta o nombre de archivo. No existe una búsqueda unificada que permita localizar archivos por metadatos combinados ni por texto contenido en PDFs u OCRs.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Búsqueda avanzada multicriterio:*
     - Búsqueda combinada por: nombre, tipo documental, departamento, estudiante, docente, identidad/DNI, número de acta, rango de fechas y estado de digitalización.
     - Búsqueda por contenido en texto indexado de PDFs y documentos procesados por OCR.
  2. *Seguridad y rendimiento:*
     - Mantener un índice estructurado en `IndiceBusquedaDocumental` para evitar recorrer archivos en Google Drive en tiempo real.
     - Respetar estrictamente los permisos del usuario activo: la búsqueda no debe devolver resultados de expedientes o departamentos no autorizados.
- **Criterios de Aceptación:**
  - [ ] Localiza documentos mediante palabras contenidas únicamente en el texto extraído u OCR.
  - [ ] Permite combinar filtros de departamento, estudiante, tipo y fecha en una sola consulta.
  - [ ] Los usuarios sin permisos sobre un departamento no visualizan sus documentos en los resultados.
- **Dependencias:** F39-Task01, F39-Task05, F39-Task08.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12602-12630; clave TASK-343; asignación única: Secretaria -->

---



---

## TASK-444 — Búsqueda avanzada, clasificación y administración del repositorio documental
**Prioridad:** P2 · **Estado:** Pendiente.

<!-- ID: TASK-444 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-444] [F31-T21] [P2] Búsqueda Avanzada, Clasificación y Administración del Repositorio Documental
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 23
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`searchDocumentRepositoryAdvanced`, `manageDocumentCategoriesAndTags`)
  - `js/teacher.js`, `js/ui-common.js`
- **Subcapacidades Relacionadas:** F31-12.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-12) y Backlog de Implementación F31-T21.
- **Problema o Carencia:**
  El catálogo actual filtra plantillas básicas por departamento y categoría, pero a medida que el acervo documental crece con cientos de emisiones y plantillas departamentales, se requiere una búsqueda avanzada y clasificación ágil para localizar archivos sin latencia.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Búsqueda avanzada y filtros combinados:*
     - Búsqueda por nombre, código interno, descripción, categoría, departamento, etiquetas personalizadas y responsable.
     - Filtros por estado: Activas, En Borrador, En Revisión, Aprobadas, Archivadas y Obsoletas.
     - Búsqueda de documentos emitidos por CUV, número correlativo, estudiante, empleado o fecha de emisión.
  2. *Organización y acceso seguro:*
     - Marcado de plantillas favoritas y lista de documentos utilizados recientemente.
     - Aplicación estricta de permisos RBAC sobre los resultados para impedir que usuarios no autorizados descubran la existencia de documentos confidenciales.
- **Criterios de Aceptación:**
  - [ ] Los filtros de búsqueda se combinan de forma fluida retornando resultados en menos de 1 segundo.
  - [ ] Es posible localizar cualquier documento emitido mediante su CUV o número correlativo.
  - [ ] Los resultados de búsqueda respetan rigurosamente el alcance de permisos del usuario en sesión.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 16077-16102; clave TASK-447; asignación única: Secretaria -->

---



## Dependencias y límites
- TASK-212 consume la búsqueda de TASK-340 y la clasificación de TASK-444.
- TASK-340 consume el texto OCR de TASK-353 y debe respetar permisos del usuario al indexar y devolver resultados.
- TASK-444 amplía filtros, etiquetas y administración; no debe duplicar el índice ni la navegación del explorador.
- TASK-085/TASK-153 gobiernan acceso/ownership; ningún resultado o preview puede filtrar existencia o contenido de documentos fuera del ámbito.

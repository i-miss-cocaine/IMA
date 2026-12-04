  - [ ] Las certificaciones alcanzadas son consultables por Dirección y Recursos Humanos.
  - [ ] El sistema respeta la política configurable de bloqueo o advertencia ante falta de certificación previa.
- **Estado:** [ ] Pendiente

---
---
### [TASK-438] [F30-Task15] [P2] Protocolo Formal de Autorización de Go-Live y Certificación Departamental
- **Orden de Ejecución:** 20
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`submitDepartmentalCertificationApproval`, `getDepartmentalCertifications`, `generateGoLiveAcceptanceCertificate`)
  - `dashboard-direccion.html`
  - Hoja: `CertificacionesInstitucionales`, `ActasGoLive`
- **Subcapacidades Relacionadas:** F30-14, F30-15.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección E (CERT-01 a CERT-13) y Sección H.
- **Problema Detectado y Riesgos:**
  El paso a producción de nuevas versiones en Google Apps Script depende de despliegues manuales sin un protocolo colegiado formal que valide y documente el visto bueno de los responsables departamentales (Dirección, Secretaría, Contabilidad, Docencia, TI), arriesgando publicaciones sin consenso institucional.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Ficha formal y estados del despliegue:*
     - Estados: `En_Preparacion`, `En_Validacion_Tecnica`, `Pendiente_Aprobacion`, `Aprobado`, `Rechazado`, `En_Despliegue`, `En_Observacion`, `Completado`, `Revertido`.
     - Ficha de despliegue obligatoria: versión, cambios incluidos, módulos involucrados, migraciones requeridas, análisis de riesgos, resultados de pruebas automatizadas, respaldo previo verificado y estrategia de reversión.
  2. *Checklist automatizado y criterios de reversión:*
     - Validaciones previas de integridad: contratos interservicios, compatibilidad de esquemas, ejecución de suites de regresión al 100% y salud operativa.
     - Bloqueo estricto de aprobación ante fallos críticos pendientes sin excepción formal justificada y autorizada.
     - Criterios objetivos de rollback ante fallos de integridad, degradación severa de rendimiento o interrupción de autenticación.
     - Distinguir entre rollback de código, reversión de configuración y restauración de datos.
  3. *Certificación colegiada por departamento:*
     - Evaluación de las 13 áreas clave: CERT-01 a CERT-13.
     - Registro por departamento: responsable que valida, dictamen (`APROBADA`, `APROBADA_CON_OBSERVACIONES`, `RECHAZADA`), fecha, versión evaluada y pendientes menores aceptados.
     - Generación del Acta Institucional de Certificación y Autorización de Go-Live en PDF descargable con firmas formales.
     - Período de observación post-despliegue con telemetría activa.
- **Criterios de Aceptación:**
  - [ ] Cada despliegue cuenta con su ficha técnica completa y validaciones previas aprobadas.
  - [ ] No es posible autorizar un pase a producción si existen incidencias críticas bloqueantes sin excepción justificada.
  - [ ] Los líderes departamentales emiten y firman digitalmente sus certificaciones de área.
  - [ ] El procedimiento de reversión se encuentra probado y listo para actuar ante contingencias.
  - [ ] Se emite el Acta Oficial de Go-Live y se documentan los resultados del período de observación posterior.
- **Estado:** [ ] Pendiente

---

---

# FASE 31: DISEÑADOR UNIVERSAL DE DOCUMENTOS Y PLANTILLAS

## RESUMEN DE SUB-CAPACIDADES Y TAREAS TÉCNICAS (FASE 31)

| ID | Prioridad | Orden Secuencial | Tarea Técnica / Requisito | Componentes Principales | Subcapacidad | Estado |
|---|---|---|---|---|---|---|
| [F31-T01] | P0 | 1 | Editor Universal de Documentos Enriquecidos (WYSIWYG) | `backend/accounting-service/Code.gs`, `js/teacher.js`, `js/ui-common.js` | F31-01, F31-02, F31-10 | [ ] Pendiente |
| [F31-T02] | P0 | 2 | Motor de Maquetación, Paginación y Fidelidad de Impresión | `backend/accounting-service/Code.gs`, `js/ui-common.js` | F31-02, F31-10 | [ ] Pendiente |
| [F31-T03] | P0 | 3 | Importación Avanzada de Documentos DOCX (Word 2013-2017+) | `backend/accounting-service/Code.gs`, `js/teacher.js` | F31-08 | [ ] Pendiente |
| [F31-T04] | P0 | 4 | Importación Avanzada de PDF y Reutilización de Documentos Preimpresos | `js/teacher.js`, `backend/accounting-service/Code.gs` | F31-09, F31-02 | [ ] Pendiente |
| [F31-T05] | P0 | 5 | Sistema de Campos Dinámicos, Variables Institucionales y Secciones Repetibles | `backend/accounting-service/Code.gs`, `backend/academic-service/Code.gs` | F31-06, F31-23 | [ ] Pendiente |
| [F31-T06] | P0 | 6 | Generación Masiva de Documentos y Procesamiento Resiliente por Lotes | `backend/accounting-service/Code.gs` | F31-07, F31-19 | [ ] Pendiente |
| [F31-T07] | P1 | 7 | Constructor Visual Universal de Formularios Digitales | `backend/user-service/Code.gs`, `js/ui-common.js` | F31-04, F31-11 | [ ] Pendiente |
| [F31-T08] | P1 | 8 | Motor Centralizado de Reglas Condicionales y Formularios Dinámicos | `backend/user-service/Code.gs`, `js/ui-common.js` | F31-05 | [ ] Pendiente |
| [F31-T09] | P1 | 9 | Guardado de Borradores, Continuidad de Formularios y Recuperación de Respuestas | `backend/user-service/Code.gs`, `js/ui-common.js` | F31-05, F31-18 | [ ] Pendiente |
| [F31-T10] | P1 | 10 | Sistema de Estilos Institucionales y Componentes Documentales Reutilizables | `backend/accounting-service/Code.gs`, `js/ui-common.js` | F31-03 | [ ] Pendiente |
| [F31-T11] | P1 | 11 | Integración Automática de Documentos Emitidos con Expedientes y Procesos | `backend/accounting-service/Code.gs`, `backend/academic-service/Code.gs` | F31-16, F31-22 | [ ] Pendiente |
| [F31-T12] | P1 | 12 | Ampliación del Catálogo Universal de Documentos y Trámites Departamentales | `backend/accounting-service/Code.gs`, `backend/user-service/Code.gs` | F31-22 | [ ] Pendiente |
| [F31-T13] | P1 | 13 | Gestión Avanzada de Versiones y Ciclo de Vida Inmutable de Plantillas | `backend/accounting-service/Code.gs` | F31-13 | [ ] Pendiente |
| [F31-T14] | P1 | 14 | Administración Granular de Permisos y Flujos de Aprobación Documental | `backend/accounting-service/Code.gs`, `backend/user-service/Code.gs` | F31-14 | [ ] Pendiente |
| [F31-T15] | P1 | 15 | Seguridad Avanzada y Validación Criptográfica de Archivos Documentales | `backend/academic-service/Code.gs`, `backend/user-service/Code.gs` | F31-15, F31-17 | [ ] Pendiente |
| [F31-T16] | P1 | 16 | Fortalecimiento de Firmas, Conformidades y Evidencias de Aprobación | `backend/user-service/Code.gs` | F31-11, F31-15 | [ ] Pendiente |
| [F31-T23] | P1 | 17 | Banco de Pruebas Documentales y Validación de Fidelidad Multi-Formato | `tests/regression/academic-grading-suite.js`, `backend/developer-service/Code.gs` | F31-19, F31-20 | [ ] Pendiente |
| [F31-T24] | P1 | 18 | Optimización del Rendimiento y Resiliencia del Procesamiento Documental | `backend/accounting-service/Code.gs`, `backend/developer-service/Code.gs` | F31-19 | [ ] Pendiente |
| [F31-T17] | P2 | 19 | Optimización de Experiencia Móvil, Accesibilidad y Usabilidad del Diseñador | `js/ui-common.js`, `css/style.css` | F31-18 | [ ] Pendiente |
| [F31-T18] | P2 | 20 | Generación de Códigos QR Dinámicos y Verificación Documental CUV Ampliada | `backend/accounting-service/Code.gs`, `js/teacher.js` | F31-23 | [ ] Pendiente |
| [F31-T19] | P2 | 21 | Plantillas Multilingües Sincronizadas y Localización Documental | `backend/accounting-service/Code.gs` | F31-23 | [ ] Pendiente |
| [F31-T20] | P2 | 22 | Revisión Colaborativa y Comentarios en Borradores de Plantillas | `backend/accounting-service/Code.gs`, `js/teacher.js` | F31-14, F31-20, F31-23 | [ ] Pendiente |
| [F31-T21] | P2 | 23 | Búsqueda Avanzada, Clasificación y Administración del Repositorio Documental | `backend/accounting-service/Code.gs`, `js/teacher.js` | F31-12 | [ ] Pendiente |
| [F31-T22] | P2 | 24 | Auditoría Documental Ampliada, Trazabilidad y Métricas Operativas | `backend/user-service/Code.gs`, `backend/accounting-service/Code.gs` | F31-20 | [ ] Pendiente |

---
---
### [TASK-439] BLOQUE 3. EXPERIENCIA, VERIFICACIÓN Y CAPACIDADES AVANZADAS — PRIORIDAD P2

---
### [TASK-440] [F31-T17] [P2] Optimización de Experiencia Móvil, Accesibilidad y Usabilidad del Diseñador
- **Orden de Ejecución:** 19
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `js/ui-common.js`, `js/teacher.js`, `css/style.css`
- **Subcapacidades Relacionadas:** F31-18.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-18) y Backlog de Implementación F31-T17.
- **Problema o Carencia:**
  Las herramientas de diseño visual y edición de campos superpuestos sobre PDF presentan limitaciones en dispositivos móviles (dificultad para arrastrar con precisión táctil, controles fuera de vista o menús contextuales invasivos).
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Adaptación táctil del editor visual:*
     - Controles táctiles precisos para mover, redimensionar y alinear cajas de texto superpuestas en pantallas pequeñas.
     - Soporte para gestos de pellizco para zoom (pinch-to-zoom) y desplazamiento panorámico sin deseleccionar elementos.
     - Modo de previsualización de lectura independiente de las barras de herramientas de edición.
  2. *Accesibilidad WCAG 2.2 AA y formularios móviles:*
     - Formularios multipágina optimizados para diligenciamiento vertical sin desplazamientos horizontales.
     - Navegación por teclado completa con indicador de foco visible en todos los botones y campos interactivos.
     - Contraste de colores accesible, mensajes de validación contextuales junto al campo correspondiente y soporte para lectores de pantalla (`aria-live`).
- **Criterios de Aceptación:**
  - [ ] Se puede completar y firmar un formulario institucional multipágina desde un teléfono móvil con fluidez.
  - [ ] Se pueden ajustar campos superpuestos con precisión táctil sin desbordar el área visible.
  - [ ] Cumple con las pautas de accesibilidad WCAG 2.2 AA en contrastes, etiquetas y navegación asistida.
- **Estado:** [ ] Pendiente

---
---
### [TASK-441] [F31-T18] [P2] Generación de Códigos QR Dinámicos y Verificación Documental CUV Ampliada
- **Orden de Ejecución:** 20
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`injectQRCodeInDocumentPdf`, `verifySchoolDocumentByCUV`)
  - `js/teacher.js`
  - Hoja: `DocumentosEscolaresEmitidos`
- **Subcapacidades Relacionadas:** F31-23.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-23) y Backlog de Implementación F31-T18.
- **Problema o Carencia:**
  Actualmente el Código Único de Verificación (CUV) se plasma únicamente como texto alfanumérico, exigiendo que terceros que deseen autenticar un certificado deban escribir manualmente el código en lugar de escanear un código QR con su smartphone.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Generación e incrustación de Código QR:*
     - Generar automáticamente código QR dinámico por cada documento emitido que encadene la URL oficial de verificación: `https://[dominio]/verify?cuv=CUV-YYYY-XXXXXX`.
     - Configurar tamaño, posición y visibilidad del QR en la plantilla (membrete o pie de página).
     - Garantizar contraste y legibilidad óptima tanto en pantalla como al imprimir en blanco y negro.
  2. *Portal público de verificación seguro:*
     - Desplegar resultado oficial: estado del documento (`Válido`, `Revocado`, `Sustituido`), fecha de emisión, tipo documental, nombre del titular y emisor institucional.
     - Protección estricta de datos personales: no exponer notas individuales confidenciales, teléfonos ni direcciones en la consulta pública.
     - Registro de auditoría de consultas de verificación para detectar posibles sondeos maliciosos.
- **Criterios de Aceptación:**
  - [ ] Cada documento oficial emitido incorpora un código QR escaneable y nítido.
  - [ ] Al escanear el QR se abre la página oficial confirmando la validez del documento en menos de 2 segundos.
  - [ ] La consulta pública no expone información sensible protegida por la ley de privacidad.
  - [ ] El QR permanece asociado de forma inmutable al documento emitido.
- **Estado:** [ ] Pendiente

---
---
### [TASK-442] [F31-T19] [P2] Plantillas Multilingües Sincronizadas y Localización Documental
- **Orden de Ejecución:** 21
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`configureMultilingualDocumentTemplate`, `getLocalizedTemplateContent`)
  - Hoja: `PlantillasEscolares`
- **Subcapacidades Relacionadas:** F31-23.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-23) y Backlog de Implementación F31-T19.
- **Problema o Carencia:**
  Para emitir documentos en otros idiomas (como constancias en inglés para aplicaciones al extranjero), las instituciones suelen duplicar plantillas de forma manual, ocasionando desincronización de formatos y divergencias de mantenimiento.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Estructura multilingüe sincronizada:*
     - Asociar múltiples variantes lingüísticas (Español / Inglés) a una misma plantilla lógica maestra.
     - Mantener idénticos los identificadores de variables dinámicas, reglas de formato y esquemas de CUV.
     - Permitir traducir textos fijos, etiquetas y encabezados sin alterar el origen de los datos institucionales.
  2. *Localización y selección en emisión:*
     - Selector de idioma al momento de emitir el documento individual o por lotes.
     - Aplicación de formatos regionales correspondientes al idioma seleccionado (fechas y puntuación decimal).
     - Advertir al usuario si una variante lingüística se encuentra desactualizada respecto a la plantilla principal.
- **Criterios de Aceptación:**
  - [ ] Se pueden crear y vincular traducciones oficiales dentro de una misma plantilla maestra.
  - [ ] El documento se genera en el idioma elegido manteniendo la sustitución exacta de las variables dinámicas.
  - [ ] Los correlativos y códigos CUV se mantienen consistentes independientemente del idioma de emisión.
- **Estado:** [ ] Pendiente

---
---
### [TASK-443] [F31-T20] [P2] Revisión Colaborativa y Comentarios sobre Plantillas
- **Orden de Ejecución:** 22
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`addTemplateReviewComment`, `getTemplateReviewComments`, `resolveTemplateReviewComment`)
  - `js/teacher.js`
  - Hoja: `ComentariosRevisionPlantillas`
- **Subcapacidades Relacionadas:** F31-14, F31-20, F31-23.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-14, F31-23) y Backlog de Implementación F31-T20.
- **Problema o Carencia:**
  La creación y ajuste de nuevas plantillas institucionales antes de su aprobación carece de un espacio de comunicación interna formal, obligando a coordinadores, secretaría y dirección a realizar observaciones fuera del sistema.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Comentarios y notas de revisión:*
     - Permitir a revisores autorizados insertar comentarios asociados al documento completo o a fragmentos específicos.
     - Registrar autor, fecha y hora, estado de la observación (`Pendiente`, `Resuelta`, `Descartada`) y respuestas en hilo.
     - Solicitar modificaciones formales al creador de la plantilla antes de elevarla a publicación.
  2. *Aislamiento y trazabilidad:*
     - Los comentarios de revisión son de carácter estrictamente interno y no aparecen jamás en el documento PDF emitido.
     - Condicionar la aprobación directiva final a la resolución de las observaciones obligatorias pendientes.
- **Criterios de Aceptación:**
  - [ ] Los revisores pueden dejar y responder observaciones sobre versiones en borrador.
  - [ ] Las notas de revisión se conservan para auditoría y nunca se filtran al archivo final generado.

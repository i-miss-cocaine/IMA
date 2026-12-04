  - **Límites y no duplicación:** FASE2-T10 y TAREA-04 son antecedentes históricos; AUDITORÍA FASE2-07 ya detectó la falta de consumidores de `renderPaginatedTable` y amplió TASK-429. Se conserva ese hallazgo sin crear duplicado. TASK-453 continúa cubriendo el motor de filtros específico de bandejas documentales; TASK-249 cubre reportes; TASK-486 cubre navegación/restauración.
  - **Criterios de aceptación adicionales:** (1) filtros por texto, número cero, booleanos, fechas y campos no permitidos producen resultados verificables; (2) combinar y retirar filtros actualiza filas, contador y página; (3) ordenar ascendente/descendente conserva orden estable entre páginas; (4) cambio de página remota conserva filtros/orden y transmite criterios al servidor; (5) errores/cargas/vacíos tienen estados diferenciados y reintento; (6) vista personal de un usuario no aparece en otra sesión/identidad; (7) compartir/revocar una vista no amplía permisos ni ámbito de datos del destinatario; (8) restaurar vista predeterminada recupera criterios originales; (9) pruebas de navegación detalle/atrás se coordinan con TASK-486.

- **Estado:** [ ] Pendiente

---
---
### [TASK-430] [F28-T10] [P2] Profesionalización de la Identidad Visual y Unificación del Sistema de Diseño Institucional
- **Tipo:** Profesionalización Visual y Calidad de Presentación.
- **Componentes Afectados:**
  - Sistema global de estilos (Tailwind CSS, variables CSS institucionales)
  - Vistas y plantillas de todos los departamentos (`app/html/`, `dashboards/`)
  - Componentes compartidos de cabecera, navegación lateral, modales, botones y tarjetas
- **Subcapacidades Relacionadas:** M04, P01, P04, A01, A05.
- **Estado de Partida:** Requiere mejoras.
- **Dependencias:** [F28-T05], Tailwind CSS, sistema de componentes compartidos.
- **Problema Detectado y Riesgos:**
  Aunque los paneles son funcionales, la plataforma presenta disparidad de estilos entre departamentos (algunos módulos lucen con colores brillantes, bordes excesivamente redondeados o apariencias semejantes a plantillas genéricas o de juguete). Un sistema de gestión educativa de nivel empresarial requiere una identidad visual sobria, madura y profesional, orientada a la productividad académica y administrativa.
- **Requisitos Funcionales y Visuales Convergentes:**
  1. *Línea Gráfica de Referencia Institucional:*
     - Adoptar la madurez, sobriedad y balance visual de plataformas consolidadas de gestión educativa como **PowerSchool SIS** y **Moodle Institucional**:
       - Paleta cromática corporativa: Azul marino institucional (`#1e3a8a`, `#1e40af`), pizarra neutro (`#0f172a`, `#334155`), fondos en gris suave (`#f8fafc`, `#f1f5f9`) y acentos funcionales controlados (verde esmeralda para éxito, rojo carmesí para alertas críticas, ámbar para advertencias).
       - Supresión de estridencias: Eliminar gradientes decorativos innecesarios, sombras excesivas y bordes redondeados infantiles. Usar radios sutiles (`rounded-md`, `rounded-lg`).
  2. *Escala Tipográfica y Jerarquía Clara:*
     - Tipografía institucional legible (Inter / Roboto / System UI).
     - Escala tipográfica estricta: Encabezados H1 (1.5rem, semibold), H2 (1.25rem, semibold), H3 (1.125rem, medium), cuerpo de texto (0.875rem / 14px), etiquetas y pies (0.75rem / 12px).
     - Espaciados y ritmos visuales consistentes (múltiplos de 4px / 8px).
  3. *Consistencia Interdepartamental:*
     - Unificar la estructura de cabecera (*topbar*), menú lateral (*sidebar*), barra de herramientas y pie de página en todos los dashboards (Docente, Estudiante, Contabilidad, Dirección, Secretaría).
     - Ningún módulo debe parecer una aplicación desconectada o creada por otro equipo.
  4. *Coherencia en Modos Claro y Oscuro:*
     - Definir tokens de color semánticos (`--bg-surface`, `--text-primary`, `--border-subtle`).
     - Garantizar que en modo oscuro las tablas, formularios y modales conserven contraste suficiente y descansen la vista sin perder legibilidad.
- **Criterios de Aceptación:**
  - [ ] Todos los módulos y dashboards comparten un lenguaje visual homogéneo, sobrio y profesional comparable a PowerSchool SIS.
  - [ ] Se eliminan elementos visuales estridentes o de apariencia infantil en favor de una interfaz ejecutiva y académica.
  - [ ] Los contrastes de color cumplen estrictamente las pautas WCAG 2.2 AA en temas claro y oscuro.
  - [ ] La navegación móvil mantiene la misma seriedad y pulcritud institucional que la versión de escritorio.
- **Estado:** [ ] Pendiente

- **Ampliación C1.67 / T-UX-24 (2026-11-06):**
  - **AUD-NG-215 (MEDIO/P2):** concretar el contrato visual de acciones y estados. La hoja css/style.css define .btn-ima, .btn-ima-primary, .btn-ima-cancel, .btn-ima-danger y .btn-ima-ghost, pero una muestra de 12 vistas encuentra uso de btn-ima-* solo en Estudiante y Docente; los demás paneles construyen botones principalmente con clases Tailwind locales. No se garantiza jerarquía equivalente entre acciones principales/secundarias/destructivas.
  - En css/style.css existen tokens semánticos --color-success, --color-warning, --color-danger y --color-info, pero no se encontraron componentes/clases reutilizables de alertas/estados de éxito, error, advertencia, carga o ausencia de datos (por ejemplo .alert-ima, .status-badge, .btn-loading, .empty-state). js/ui-common.js mezcla alert(), Swal.fire() y HTML/Tailwind construido localmente.
  - En renderMyTicketsList (js/ui-common.js, 3918-3923) y renderAdminTicketsUI (4121-4126), el mismo estado “Información recibida” usa variantes distintas (purple-50/text-purple-700/border-purple-200 frente a purple-100/text-purple-800/border-purple-300/font-bold); “Se necesita información” también difiere por animate-pulse. Extraer un mapa semántico compartido de estados, sin cambiar las transiciones de negocio.
  - **Criterios adicionales:** (1) definir variantes compartidas primary, secondary, destructive y quiet, incluidos disabled/loading; (2) definir patrones compartidos para success/error/warning/info/loading/empty con texto, icono y semántica accesible, no solo color; (3) migrar botones equivalentes de las vistas principales al contrato común; (4) unificar el mapa de estados de tickets y otros consumidores; (5) probar consistencia visual y contraste en temas institucionales claro/oscuro; (6) coordinar TASK-492 (estados de campos), TASK-493 (modal detalle), TASK-494 (overlays) y TASK-495 (indicador de conectividad), sin absorber sus alcances.
  - **Límites:** TASK-430 mantiene el sistema visual institucional general; TASK-492 mantiene el contrato de campos de formulario; TASK-493 el modal compartido; TASK-494 capas responsivas; TASK-495 significado de estados de conectividad. Esta ampliación concreta acciones/estados transversales de T-UX-24 y no crea una tarea duplicada.

---
## FASE 29 — MIGRACIÓN, VALIDACIÓN Y TRANSICIÓN OPERATIVA
---
### [TASK-431] [F29-Task17] [P2] Interoperabilidad con Bases de Datos Relacionales y Fuentes Externas
- **Orden de Ejecución:** 17
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs` (`importStructuredRelationalDump`)
  - Especificaciones de esquemas de datos
- **Subcapacidades Relacionadas:** F29-01, F29-02.
- **Estado de Partida:** Ausente.
- **Dependencias Principales:** [F29-Task01], [F29-Task03], [F29-Task04], [F29-Task10].
- **Problema Detectado y Riesgos:**
  La migración desde sistemas con bases de datos MySQL/PostgreSQL depende de transformaciones manuales en hojas de cálculo, aumentando el tiempo y el riesgo de corromper claves foráneas.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Intercambio estructurado multiformato:*
     - Admitir paquetes JSON/CSV relacionales respetando claves primarias y foráneas.
     - Mapear claves foráneas hacia las correspondencias internas resueltas.
  2. *Extracciones incrementales seguras:*
     - Soportar marcas de tiempo (*timestamps*) para extraer únicamente datos nuevos o modificados sin duplicar.
     - Prohibición de incluir credenciales o conexiones en bitácoras o exportaciones.
- **Criterios de Aceptación:**
  - [ ] Se importa un paquete de tablas relacionadas resolviendo correctamente las claves foráneas.
  - [ ] Las extracciones incrementales no duplican registros previamente procesados.
  - [ ] Ninguna credencial de conexión queda expuesta en logs.
- **Estado:** [ ] Pendiente

---
---
### [TASK-432] [F29-Task19] [P2] Migración Histórica de Nómina, Empleados y Obligaciones Laborales
- **Orden de Ejecución:** 19
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`importPayrollHistoricalRecords`)
  - Hojas: `BoletasPago`, `PlanillasNomenclatura`
- **Subcapacidades Relacionadas:** F29-07, F29-09.
- **Estado de Partida:** Requiere mejoras.
- **Dependencias Principales:** [F29-Task01], [F29-Task02], [F29-Task03], [F29-Task06].
- **Problema Detectado y Riesgos:**
  No existe una utilidad para importar boletas de pago anteriores ni para conservar el historial de deducciones de IHSS y RAP de ciclos pasados.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Importación de boletas y acumulados de nómina:*
     - Asociar boletas históricas al empleado mediante identidad o No. de afiliación IHSS.
     - Homologar conceptos salariales, deducciones y aportaciones patronales.
     - Evitar que los registros históricos generen pagos o deducciones operativas nuevas.
- **Criterios de Aceptación:**
  - [ ] Se importan boletas históricas quedando vinculadas al expediente del empleado.
  - [ ] Los acumulados concilian con los reportes de planillas de la fuente.
  - [ ] Los registros históricos no generan pagos operativos.
- **Estado:** [ ] Pendiente

---
---
### [TASK-433] [F29-Task20] [P2] Gestión de Pruebas Piloto por Departamento y Grupo de Usuarios
- **Orden de Ejecución:** 20
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`setDepartmentPilotStatus`, `isDepartmentInPilotMode`)
  - `js/ui-common.js`
  - Hoja: `PilotosDepartamentales`
- **Subcapacidades Relacionadas:** F29-14.
- **Estado de Partida:** Ausente.
- **Dependencias Principales:** [F29-Task08], [F29-Task13], [F29-Task14], [F29-Task25].
- **Problema Detectado y Riesgos:**
  No se dispone de un mecanismo para habilitar la plataforma de forma controlada a departamentos seleccionados (ej. Secretaría o Preescolar) mientras el resto sigue en el sistema legado.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Administrador de pilotos y feature flags:*
     - Definir departamento, nivel educativo, grado, sección y usuarios participantes.
     - Habilitar operaciones de consulta previas a operaciones de escritura.
  2. *Aislamiento y registro de incidencias del piloto:*
     - Evitar que un proceso se ejecute simultáneamente en ambos sistemas sin sincronización explícita.
     - Formulario accesible para registrar discrepancias y retroalimentación de los usuarios piloto.
- **Criterios de Aceptación:**
  - [ ] Se habilita la operación piloto para un grupo sin afectar a los usuarios del sistema anterior.
  - [ ] Se registran y categorizan las incidencias del piloto para su resolución previa al Go-Live.
- **Estado:** [ ] Pendiente

---
---
### [TASK-434] BLOQUE 3. DOCUMENTACIÓN, CAPACITACIÓN Y PREPARACIÓN INSTITUCIONAL (P2)

---
### [TASK-435] [F30-Task12] [P2] Manuales Operativos y Guías de Usuario por Departamento con Ayuda Contextual
- **Orden de Ejecución:** 17
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `docs/manuals/` (`manual-direccion.md`, `manual-secretaria.md`, `manual-coordinacion.md`, `manual-docentes.md`, `manual-contabilidad.md`, `manual-rrhh.md`, `manual-operaciones.md`, `manual-estudiantes-familias.md`, `manual-administracion-tecnica.md`)
  - `js/ui-common.js` (modal interactivo de ayuda contextual y buscador)
- **Subcapacidades Relacionadas:** F30-11.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-11).
- **Problema Detectado y Riesgos:**
  Existe documentación técnica de arquitectura, pero faltan manuales de usuario final orientados a procedimientos integrales por rol. Los usuarios dependen continuamente del equipo de desarrollo para solventar inquietudes operativas rutinarias.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Manuales por departamento y rol:*
     - Dirección, Secretaría, Coordinación Académica, Docentes, Contabilidad/Tesorería, Recursos Humanos, Operaciones, Estudiantes, Padres/Tutores y Administración Técnica.
     - Contenido por procedimiento: propósito, requisitos previos, roles necesarios, paso a paso detallado, datos requeridos, validaciones del sistema, documentos emitidos, notificaciones automáticas, errores comunes y acciones de contingencia.
  2. *Referencias visuales y actualización gráfica:*
     - Capturas de pantalla actualizadas y diagramas de flujo de trabajo reales.
     - Explicación de estados de trámites, matrículas, notas, pagos y cierres de actas.
  3. *Ayuda contextual integrada y versionado:*
     - Botón de ayuda interactiva en cada dashboard que abre la guía correspondiente a la vista activa.
     - Motor de búsqueda por palabras clave y categorías temáticas.
     - Versionado de manuales con registro de fecha de última revisión.
     - Procedimiento para reportar errores técnicos adjuntando evidencias sin exponer datos PII innecesarios.
- **Criterios de Aceptación:**
  - [ ] Cada rol institucional dispone de su manual correspondiente publicado y accesible desde el panel.
  - [ ] Los procedimientos coinciden fielmente con el comportamiento real del sistema.
  - [ ] El buscador de ayuda contextual retorna guías relevantes por rol y palabra clave.
  - [ ] Las actualizaciones de software desencadenan la revisión de los manuales afectados.
- **Estado:** [ ] Pendiente

---
---
### [TASK-436] [F30-Task14] [P2] Runbooks y Procedimientos de Contingencia y Recuperación Operativa
- **Orden de Ejecución:** 18
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `docs/runbooks/` (`runbook-caida-servicio.md`, `runbook-indisponibilidad-sheets.md`, `runbook-fallo-autenticacion.md`, `runbook-concurrencia-bloqueos.md`, `runbook-recuperacion-pagos.md`, `runbook-contingencia-offline.md`, `runbook-cuotas-correo.md`, `runbook-restauracion-backup.md`, `runbook-rollback-despliegue.md`)
- **Subcapacidades Relacionadas:** F30-11, F30-08.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-11) y Sección F.
- **Problema Detectado y Riesgos:**
  Ante una falla crítica de infraestructura, agotamiento de cuotas en Google Apps Script o indisponibilidad de red, el personal técnico de guardia carece de protocolos estandarizados (Runbooks) para diagnosticar, mitigar y restablecer los servicios sin improvisaciones que puedan dañar datos.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Runbooks técnicos de contingencia:*
     - Caída o latencia crítica de microservicios.
     - Indisponibilidad o errores de acceso a Google Sheets / Drive.
     - Fallos de autenticación o invalidación masiva de sesiones.
     - Bloqueos de concurrencia y contención en `LockService`.
     - Pagos o matrículas registradas sin confirmación completa.
     - Inconsistencias entre cargos arancelarios y pólizas contables.
     - Fallos de sincronización fuera de línea (`PersistenceManager`).
     - Agotamiento de cuotas de correo y Google APIs.
     - Restauración de copias de seguridad desde Drive.
     - Reversión o rollback técnico post-despliegue.
  2. *Estructura estandarizada por protocolo:*
     - Síntomas observables, posibles causas raíz, severidad, verificaciones iniciales, acciones autorizadas, acciones prohibidas, procedimiento paso a paso de recuperación, criterios de escalamiento y validaciones posteriores.
     - Preservación de evidencias forenses previa a cualquier reinicio o intervención.

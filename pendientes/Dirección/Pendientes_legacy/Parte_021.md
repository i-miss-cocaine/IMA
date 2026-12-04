  3. Cierre y liquidación laboral:
     - Generar hojas de cálculo y reportes de finiquito laboral desglosando bases de cálculo, deducciones de ley (IHSS, RAP, ISR) y saldos de vacaciones pendientes con campos para firmas de conformidad.
  4. Seguridad y protección documental:
     - Excluir diagnósticos médicos confidenciales de reportes generales; registrar en auditoría qué usuario generó y descargó cada expediente sensible.
- **Criterios de Aceptación:**
  - El PDF descargado refleja fielmente el historial del expediente seleccionado con formato formal institucional.
  - Los archivos de Excel generados mantienen los formatos de fecha, números y fórmulas consistentes.
  - Los datos médicos confidenciales y salariales están estrictamente aislados según el rol del solicitante.
  - Se registra la bitácora de descarga de expedientes con usuario, fecha y motivo.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 13340-13373; clave TASK-367; asignación única: Dirección -->

---

<!-- ID: TASK-367 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-367] Automatizar la conversión de candidatos seleccionados en expedientes de empleados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_16_RECURSOS_HUMANOS.md` / Sección B (F16-05) y Sección H (P2)
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Eficiencia administrativa en reclutamiento y continuidad del ciclo laboral)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `manageJobVacancy`
  - `submitJobCandidate`
  - `createEmployeeRecord`
  - `VacantesLaborales`
  - `CandidatosVacantes`
  - `ExpedientesLaborales`
  - `ContratosLaborales`
  - `F16-Task04`
- **Dependencias Expuestas:** `CandidatosVacantes`, `ExpedientesLaborales`, `ContratosLaborales`, `ChecklistIncorporacion`
- **Descripción del Alcance:**
  El sistema cuenta con gestión de vacantes y postulantes mediante `manageJobVacancy` y `submitJobCandidate`, pero la formalización de un candidato contratado requiere capturar nuevamente sus datos de forma manual, propiciando errores tipográficos o duplicidades.
  Requerimientos Funcionales Detallados:
  1. Conversión fluida de postulante a colaborador:
     - Acción en interfaz para formalizar la contratación de un candidato con estado `Seleccionado`.
     - Precargar automáticamente los datos personales, teléfono, correo electrónico y CV previamente registrados en `CandidatosVacantes`.
     - Validar que la persona no tenga ya un expediente laboral activo previo (detección por DNI/identificación).
     - Crear o vincular el expediente laboral en `ExpedientesLaborales` y registrar el primer contrato en `ContratosLaborales`.
     - Disparar automáticamente la plantilla de checklist de incorporación (`F16-Task04`).
     - Actualizar el estado de la vacante restando las plazas disponibles y marcando la candidatura como `Contratado`.
- **Criterios de Aceptación:**
  - Un candidato seleccionado se convierte en empleado con un solo flujo guiado reutilizando sus datos.
  - Se detectan y alertan posibles expedientes duplicados antes de formalizar la contratación.
  - Se crea el expediente y el contrato inicial quedando enlazados a la lista de onboarding correspondiente.
  - El historial del proceso de selección y entrevistas permanece archivado y consultable.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 14054-14078; clave TASK-391; asignación única: Dirección -->

---

<!-- ID: TASK-391 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-391] Indicadores de eficiencia operativa y análisis de demanda de transporte
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección C (3.12) y Plan de Implementación TAREA 29
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Analítica gerencial, toma de decisiones de rutas y costos por alumno)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nueva función `getTransportEfficiencyMetrics`)
  - `TransporteRutas`
  - `TransporteAsignaciones`
  - `TransporteViajes`
- **Dependencias Expuestas:** `TransporteRutas`, `TransporteViajes`, `F21-Task27`
- **Descripción del Alcance:**
  Dirección no cuenta con indicadores para evaluar si una ruta es rentable, si está sobreocupada o si existen zonas residenciales con demanda insatisfecha.
  Requerimientos Funcionales Detallados:
  1. Indicadores de eficiencia:
     - Tasa de ocupación promedio de la flota por ruta y jornada.
     - Índice de puntualidad y duración promedio de recorridos.
     - Costo operativo promedio por estudiante transportado.
     - Identificación de zonas geográficas con alta demanda de transporte sin cobertura.
- **Criterios de Aceptación:**
  - Se calculan métricas fundamentadas en datos reales de viajes y asignaciones.
  - Dirección visualiza gráficos de rendimiento de la flota vehicular.
- **Estado:** [ ] Pendiente.
- **Avance verificado C1.739 (2026-11-15):** se implementó getTransportEfficiencyMetrics y el panel de analítica de Dirección para ocupación, puntualidad y duración por ruta/jornada. La ocupación usa abordajes reales y marca cuando recurre a asignaciones activas como estimación; se conserva la sobrecapacidad superior al 100%. Nuevo contrato Node.js y CI/sintaxis PASS (Department Scope 43673593703; Identity Mapping 43673593702; Department Reference Consumers 43673593667).
- **Brechas pendientes:** costo operativo por estudiante sigue sin fuente de combustible/costos; demanda geográfica sin cobertura sigue sin solicitudes georreferenciadas ni regla de cobertura. Ambos indicadores se muestran como SIN_DATOS, sin estimaciones inventadas. E2E Apps Script/Sheets pendiente (BETA-FUNC-095).
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 14079-14099; clave TASK-392; asignación única: Dirección -->

---

<!-- ID: TASK-430 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-24.md ; Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-430] [F28-T10] [P2] Profesionalización de la Identidad Visual y Unificación del Sistema de Diseño Institucional
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Tipo:** tarea existente ampliada; no crear tarea paralela.
- **Hallazgo/severidad:** AUD-NG-215, MEDIO/P2; variantes compartidas no se adoptan transversalmente y renderizadores difieren en estados equivalentes.
- **Objetivo:** establecer sistema de diseño consistente entre departamentos.
- **Acción:** migrar botones a variantes comunes; definir patrones para éxito, error, advertencia, carga, información y vacío; unificar “Información recibida” y “Se necesita información” entre renderizadores; retirar estilos locales divergentes tras migración.
- **Archivos:** css/style.css, js/ui-common.js y 12 vistas principales inspeccionadas.
- **Dependencias:** TASK-492 (campos), TASK-493 (modal), TASK-494 (overlays), TASK-495 (conectividad).
- **Alcance:** botones, alertas, badges, carga/vacío y renderizadores; no sustituye accesibilidad ni contrato de campos.
- **Criterios:** controles equivalentes usan variantes compartidas; jerarquía primaria/secundaria/destructiva coherente; estados semánticos iguales tienen reglas equivalentes; patrones comunes disponibles; excepciones documentadas; revisión visual y de contraste/foco.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia:** pendiente; sin pruebas visuales/runtime.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15688-15713; clave TASK-433; asignación única: Dirección -->

---

<!-- ID: TASK-433 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-433] [P2] Gestión de Pruebas Piloto por Departamento y Grupo de Usuarios
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15784-15813; clave TASK-437; asignación única: Dirección -->

---

<!-- ID: TASK-437 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-437] [P2] Módulo de Inducción, Capacitación y Certificación de Competencias del Personal
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 19
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `js/games-adapter.js`, `dashboard-direccion.html`, `dashboard-recursos-humanos.html`
  - Hoja: `CapacitacionesPersonal`, `CursosInduccion`

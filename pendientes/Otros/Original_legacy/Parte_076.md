<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15748-15783; clave TASK-436; asignación única: Otros -->

---

<!-- ID: TASK-436 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-436] [P2] Runbooks y Procedimientos de Contingencia y Recuperación Operativa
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
     - Definición de responsables titulares y sustitutos.
     - Objetivos cuantitativos de recuperación: RTO (Recovery Time Objective) y RPO (Recovery Point Objective) por proceso.
     - Realización de simulacros controlados periódicos para validar la viabilidad práctica de los Runbooks.
- **Criterios de Aceptación:**
  - [ ] Los 9 Runbooks de contingencia se encuentran completamente redactados y validados.
  - [ ] Se definen roles de emergencia, responsables de sustitución y rutas de escalamiento técnico.
  - [ ] Los procedimientos de contingencia han sido puestos a prueba mediante simulaciones controladas.
  - [ ] Las instrucciones documentadas corresponden a las herramientas y capacidades reales de la plataforma.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 16306-16334; clave TASK-455; asignación única: Otros -->

---

<!-- ID: TASK-455 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-455] [P2] Herramienta de diagnóstico y control de calidad del catálogo de ayudas
- **Prioridad:** P2 (Media / Mejora)
- **Orden de Ejecución:** 11 (Mantenimiento, integridad y calidad del catálogo de metadatos)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`diagnoseUIMetadataQuality`)
  - `dashboard-direccion.html`, `js/config.js`
  - Hoja de Cálculo: `AuditoriaCalidadMetadatos`
- **Subcapacidades Relacionadas:** F38-05, F38-06, F38-14.
- **Origen del Hallazgo:** `AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md` / Sección 8 (Mejoras Adicionales 8.3, 8.5) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  A medida que la plataforma incorpora nuevos módulos y formularios, pueden acumularse campos sin metadatos, claves duplicadas, descripciones obsoletas o contradicciones entre los textos de ayuda y las validaciones reales del backend.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Motor automatizado de diagnóstico de metadatos:*
     - Implementar `diagnoseUIMetadataQuality(payload)` en backend que analice `MetadatosInterfaz`:
       * Campos y controles relevantes sin metadatos asignados.
       * Claves duplicadas o referencias a elementos inexistentes en la interfaz.
       * Descripciones vacías, ejemplos que no cumplen las restricciones declaradas o textos técnicos incomprensibles.
       * Metadatos huérfanos que ya no son consumidos por ningún formulario activo.
  2. *Vista previa y control administrativo:*
     - Permitir a los administradores filtrar por módulo y previsualizar cómo se renderizan los tooltips y textos de ayuda antes de publicarlos oficialmente.
- **Criterios de Aceptación:**
  - [ ] El diagnóstico detecta claves duplicadas, inexistentes o incompletas en el catálogo.
  - [ ] Permite previsualizar el renderizado visual de los metadatos sin alterar registros de negocio.
  - [ ] La herramienta genera un reporte consolidado con indicadores de cobertura de ayuda por módulo.
- **Dependencias:** F38-Task02, F38-Task03.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 16435-16465; clave TASK-459; asignación única: Otros -->

---

<!-- ID: TASK-459 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-459] [P2] Validación previa avanzada y simulación de impacto de importaciones
- **Prioridad:** P2 (Media / Complementaria)
- **Orden de Ejecución:** 9 (Simulación de consecuencias y control de celdas vacías)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`simulateImportImpactPreview`)
  - `js/teacher.js`, `teacher-dashboard.html`
- **Subcapacidades Relacionadas:** F41-01, F41-02.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-01), E (E2E-41-02) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La previsualización actual se limita a revisar encabezados y correspondencias básicas, pero no permite simular las consecuencias que la importación tendrá sobre la base de datos antes de escribir. Celdas vacías en el archivo importado pueden borrar silenciosamente información preexistente en registros actualizados.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Clasificación predictiva de filas antes de confirmar:*
     - Comparar registros del archivo contra la base de datos clasificando cada fila en: `Nueva (INSERT)`, `Actualización (UPDATE)`, `Sin cambios`, `Duplicada en archivo`, `Incompatible`, `Conflicto de integridad`.
     - Mostrar comparativa lado a lado: valor actual vs valor propuesto para campos modificados.
  2. *Política de tratamiento de celdas vacías:*
     - Identificar campos vacíos que sobreescribirían datos existentes.
     - Permitir configurar la regla: `IGNORAR_VACIOS_CONSERVAR_ACTUAL` (predeterminada) vs `SOBREESCRIBIR_VACIAR_CAMPO` (solo con autorización expresa).
  3. *Exclusión selectiva y resumen de impacto:*
     - Permitir al usuario desmarcar o excluir filas específicas antes de ejecutar la importación.
     - Advertir si la importación intenta alterar identificadores críticos o relaciones activas.
     - Mostrar resumen consolidado del impacto antes de solicitar confirmación final.
- **Criterios de Aceptación:**
  - [ ] Ningún cambio se asienta en la base de datos hasta que el usuario confirme la simulación.
  - [ ] Campos vacíos en el archivo no borran información existente a menos que se autorice explícitamente.
  - [ ] Filas conflictivas pueden excluirse individualmente manteniendo el resto de la importación.
  - [ ] El resumen de la simulación coincide con el resultado final de la operación.
- **Dependencias:** F41-Task07, F41-Task01, F41-Task02.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 16466-16495; clave TASK-460; asignación única: Otros -->

---

<!-- ID: TASK-460 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-460] [P2] Centro de control y diagnóstico de importaciones masivas
- **Prioridad:** P2 (Media / Complementaria)
- **Orden de Ejecución:** 10 (Consola de monitoreo, estadísticas y gestión de errores)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`getImportDiagnosticsDashboardData`)
  - `dashboard-direccion.html`, `js/config.js`
  - Hoja de Cálculo: `AuditoriaMigraciones`
- **Subcapacidades Relacionadas:** F41-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-10), E (E2E-41-12) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Las importaciones se registran en `AuditoriaMigraciones`, pero no existe una consola centralizada que permita a Secretaría y Dirección consultar el historial de lotes, tasas de error por departamento, descargar registros rechazados o supervisar reversiones sin inspeccionar manualmente las hojas de cálculo.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Consola unificada de historial y métricas:*
     - Mostrar listado de importaciones con: archivo, usuario, fecha, departamento, total filas, exitosas, fallidas y estado (`completada`, `parcial`, `fallida`, `revertida`).
     - Filtros por estado, tipo de importación, usuario y periodo.
     - Métricas de duración, rendimiento y tasa de rechazos.
  2. *Diagnóstico granular y descarga de errores:*
     - Inspeccionar el detalle fila por fila de cualquier lote identificando causa exacta del error.
     - Permitir descargar un archivo Excel con las filas rechazadas y el motivo de error para su rápida corrección.
     - Mostrar botones de acción contextuales: `Reanudar lote`, `Revertir lote` o `Descargar errores`, habilitados únicamente cuando la operación sea aplicable y segura.
- **Criterios de Aceptación:**
  - [ ] Usuarios autorizados pueden consultar sus lotes de importación con filtros multicriterio.
  - [ ] Los administradores visualizan el historial institucional consolidado respetando roles.
  - [ ] Permite descargar las filas fallidas con el mensaje de error correspondiente.
  - [ ] Las acciones de reanudación y reversión solo están disponibles cuando el lote cumple las condiciones técnicas.
- **Dependencias:** F41-Task01, F41-Task02, F41-Task07.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 16832-16869; clave TASK-473; asignación única: Otros -->

---

<!-- ID: TASK-483 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-09.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-13.md ; Pendientes.md -->
### [ ] [TASK-483] Completar el menú lateral responsivo y específico por rol en todos los dashboards
- **Hallazgo de origen:** AUD-NG-186; T-UX-09.
- **Severidad:** Medio.
- **Objetivo:** proporcionar navegación coherente por rol en todos los dashboards, con sidebar desktop y drawer móvil funcional.
- **Acción ejecutable:** definir matriz de rutas por rol; generar navegación desde esa matriz; integrar en todos los dashboards incluidos Developer y dashboard dinámico; corregir inserción del botón móvil para que no herede un contenedor oculto; implementar sidebar desktop, transición de colapso y estado activo accesible; separar acciones inmediatas de enlaces.
- **Archivos/módulos afectados:** js/ui-common.js, js/secretary.js, dashboards HTML y estilos compartidos.
- **Dependencias y riesgos:** TASK-253 y TASK-430 son referencias relacionadas, no sustituyen este alcance; ampliar con AUD-NG-194 en T-UX-13.
- **Alcance:** navegación lateral por rol, cobertura de paneles y responsive.
- **Criterios de aceptación:** cada rol ve solo rutas autorizadas; todos los dashboards tienen navegación funcional en móvil/escritorio; botón hamburguesa visible en viewport móvil; transición de colapso operativa; aria-expanded/aria-controls y foco activo correctos; pruebas por rol/viewport.
- **Prioridad:** P2.
- **Estado:** Pendiente.
- **Evidencia de cierre:** matriz de rutas, pruebas por rol y capturas/pruebas responsive.
- **Hallazgo de origen:** AUD-NG-194; ampliación de AUD-NG-186/TASK-483.
- **Objetivo:** garantizar que el menú pueda abrirse desde móvil y que el estado de navegación sea perceptible y accesible.
- **Acción ejecutable:** mover el disparador fuera de nav.hidden.md:flex o ubicarlo en un contenedor visible en móvil; cargar el módulo en Developer y exponer el encabezado requerido en dashboard dinámico; actualizar aria-expanded/aria-controls y estado activo; distinguir enlaces de acciones inmediatas; preservar la matriz de rutas por rol.
- **Archivos/módulos afectados:** js/ui-common.js, dashboards HTML, Developer y dashboard dinámico.
- **Dependencias y riesgos:** AUD-NG-186/TASK-483; T-UX-19 y T-UX-20 son referencias relacionadas, no sustituyen este alcance.
- **Alcance:** ampliación de TASK-483, no crear una tarea paralela.
- **Criterios de aceptación:** disparador visible y operable en los 11 dashboards revisados; menú carga para Developer/dynamic-dashboard; estado activo y semántica ARIA correctos; teclado/táctil permiten navegar; las rutas visibles respetan el rol.
- **Evidencia de cierre:** pruebas por dashboard, rol y viewport móvil/escritorio.
- **Origen del Hallazgo:** AUD-NG-186 en Auditoria.txt (T-UX-09; reconciliación con T-UX-13 y T-UX-20). Ampliación de evidencia: AUD-NG-194 (T-UX-13, disparador móvil oculto y estado activo/semántica incompletos).
- **Severidad/Clasificación:** Medio / P2.
- **Archivos Involucrados:** `js/ui-common.js`, `css/style.css`, dashboards HTML.
- **Dependencias Expuestas:** `initRoleNavigationMenu`, `openMobileHamburgerDrawer`, `toggleRoleMenuAccordionSection`, `#main-header`, navegación desktop, `#desktop-sidebar-container`, `#btn-desktop-sidebar-toggle`, roles institucionales y rutas de dashboards.
- **Descripción del Alcance:**
  1. Sustituir el drawer genérico por una estructura de navegación derivada de la matriz de roles/rutas autorizadas. Separar enlaces comunes, opciones exclusivas por rol y acciones inmediatas.
  2. Incluir rutas reales para cada dashboard y rol (incluidos Coordinación, Dirección, Secretaría y Desarrollador cuando corresponda); no mostrar secciones completas de otros roles como menú común.
  3. Implementar una navegación desktop real con su contenedor y control de colapso, o eliminar los controles muertos si la arquitectura elegida es otra.
  4. Integrar la navegación móvil en los dashboards que usan encabezados alternativos o layouts dinámicos, sin depender exclusivamente de `#main-header`.
  5. Implementar apertura/cierre y acordeones con transición verificable, cierre por fondo/enlace y respeto a `prefers-reduced-motion`.
  6. Mantener estado accesible con `aria-expanded`, `aria-controls`, foco y navegación por teclado/táctil.
  7. Insertar el disparador móvil en un contenedor visible en el viewport objetivo. No anidar un botón `md:hidden` dentro de un `nav.hidden.md:flex` ni depender de un selector ausente.
  8. Representar las acciones inmediatas (por ejemplo, abrir un modal de gráficas) con controles de acción, no con enlaces `javascript:void(0)`.
  9. Identificar la ruta activa visual y semánticamente (por ejemplo, `aria-current="page"`) y mantener sincronizado el estado de los acordeones.
- **Criterios de Aceptación:**
  - Cada rol solo ve las rutas que le corresponden y dispone de acceso a su dashboard principal.
  - Coordinación, Dirección, Secretaría y Desarrollador no quedan sin su ruta principal en el menú cuando este sea aplicable.
  - El menú desktop existe y su control colapsa/expande el contenedor real; no hay listeners asociados a IDs inexistentes.
  - El drawer se puede abrir, cerrar y recorrer en los dashboards aplicables, incluidos los layouts alternativos definidos en alcance.

- **Orden de Ejecución:** 8 (Orientación guiada en procesos contables de alta complejidad)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getHelpGuidesCatalog`)
  - `js/ui-common.js`, `js/accounting.js`
  - Dashboard: `dashboard-contabilidad.html`
- **Subcapacidades Relacionadas:** F38-12, F38-14.
- **Origen del Hallazgo:** `AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md` / Sección C (F38-12), Matriz CAR-F38-12 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La conciliación bancaria asistida es una operación crítica que requiere comprender la correspondencia entre extractos bancarios externos y asientos contables internos (`MovimientosCajaBancos`). La falta de una guía paso a paso incrementa el riesgo de conciliaciones erróneas, duplicación de movimientos o cuadres forzados.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Estructura secuencial de la guía (`GUIDE-ACCOUNTING-RECONCILIATION`):*
     - *Paso 1: Preparación:* Selección de cuenta bancaria, período, identificación de saldos iniciales/finales y fecha de corte.
     - *Paso 2: Comprensión de Movimientos:* Diferenciar cargos, abonos, referencias, fechas e importes.
     - *Paso 3: Coincidencias:* Explicar coincidencia exacta vs sugerida por referencia y monto (dentro de tolerancia 0.01).
     - *Paso 4: Movimientos sin Coincidencia:* Procedimiento ante comisiones bancarias o transferencias no registradas en libros.
     - *Paso 5: Duplicados y Diferencias:* Identificación del saldo pendiente de conciliar y advertencias ante discrepancias no resueltas.
     - *Paso 6: Finalización y Consecuencias:* Explicar el impacto de cerrar la conciliación en el libro banco y advertir que modificar movimientos conciliados afecta saldos históricos.
  2. *Integración con el catálogo y permisos:*
     - Registrar la guía en `getHelpGuidesCatalog` restringida a los roles `Contador`, `Subdirector` y `Director`.
- **Criterios de Aceptación:**
  - [ ] La guía de conciliación está disponible directamente desde el módulo bancario de Contabilidad.
  - [ ] Cada paso corresponde a los controles reales del panel financiero.
  - [ ] El usuario distingue con claridad entre asociar un movimiento y crear un asiento de ajuste.
  - [ ] Se advierten las consecuencias contables antes de cerrar una conciliación oficial.
  - [ ] La guía no permite ejecutar operaciones fuera de los permisos del rol activo.
- **Dependencias:** F38-Task02, F38-Task06.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 13032-13046; clave TASK-356; asignación única: Contabilidad -->

---

<!-- ID: TASK-485 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-11.md ; Pendientes.md -->
### [ ] [TASK-485] Activar un enrutador contextual único con soporte de historial y rutas directas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-188; T-UX-11.
- **Severidad:** Alto.
- **Objetivo:** hacer que navegación, URL y estado de vista representen el mismo destino.
- **Acción ejecutable:** inicializar initNoLoopHistoryManager en la carga común; procesar estados {view, params} desde el listener central; resolver hash/ruta inicial al cargar; validar destinos y mostrar error controlado cuando no existan; normalizar navegación entre paneles.
- **Archivos/módulos afectados:** js/ui-common.js, módulos de dashboard y handlers de navegación.
- **Dependencias y riesgos:** AUD-NG-162 para diferenciar sesión expirada de permiso insuficiente; TASK-483 para visibilidad de rutas.
- **Alcance:** router, historial del navegador y navegación directa.
- **Criterios de aceptación:** abrir URL directa muestra vista correcta; atrás/adelante restaura destino; vista inválida produce estado/error explícito; listener se inicializa una sola vez; navegación no crea bucles.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pruebas de carga directa, pushState/popstate y destinos inválidos.
- **Origen del Hallazgo:** AUD-NG-188 en Auditoria.txt (T-UX-11, navegación contextual).
- **Severidad/Clasificación:** Alto / P1.
- **Archivos Involucrados:** `js/ui-common.js`, `js/teacher.js`, dashboards HTML y módulos de navegación relacionados.
- **Dependencias Expuestas:** `switchActiveView`, `initNoLoopHistoryManager`, `handlePopState`, `window.navigateTo`, `pushNav`, `popNav`, `syncNavWithState`, `history.pushState`, `history.replaceState`, `popstate`, URL/hash, sesión y permisos efectivos.
- **Descripción del Alcance:**
  1. Definir un contrato único de rutas/estados para vistas, secciones de dashboard, navegación jerárquica y overlays; evitar gestores paralelos que no procesen los mismos tipos de estado.
  2. Garantizar que el consumidor de estados `{view, params}` se inicialice una sola vez antes de aceptar navegación. Actualmente `initNoLoopHistoryManager` está definido, pero no se encontró una invocación en los módulos y páginas inspeccionados.
  3. Resolver la ruta inicial desde URL/hash al cargar o recargar, además de procesar `popstate`; no depender de que el usuario haya llegado desde otra vista.
  4. Validar rutas contra un registro de vistas existentes y contra el rol/permisos efectivos. Una ruta inexistente o no autorizada debe mostrar una salida comprensible y no dejar la interfaz en estado ambiguo.
  5. Unificar o integrar explícitamente la navegación propia de `js/teacher.js` (`navigateTo`, `pushNav`, `popNav`, `syncNavWithState`) con el contrato compartido, sin romper el historial de modales ni crear ciclos de pushState/popstate.
  6. Integrar las páginas de Dirección, RH, Contabilidad, Estudiante, Docente y los demás dashboards cubiertos por el contrato.
  7. Reutilizar la diferenciación entre sesión vencida/revocada y permiso insuficiente de AUD-NG-162; la navegación no debe confirmar ni simular una operación guardada ante expiración.
- **Criterios de Aceptación:**
  - La inicialización del gestor es explícita, idempotente y ocurre en todos los dashboards que lo requieren.
  - Abrir una vista y pulsar atrás/adelante restaura la vista correcta; no se ignoran los estados `view` ni se producen bucles de historial.
  - Una URL directa con ruta/hash válido abre la vista correspondiente tras carga y recarga, sin navegación previa.
  - Un hash/ruta inexistente o no autorizado produce una vista de error/retorno controlado; nunca un retorno silencioso que mantenga contenido incorrecto.
  - Los estados de modal, sección, vista y navegación jerárquica no se pisan ni cierran vistas ajenas.
  - Los paneles de Estudiante, Docente, Dirección, RH y Contabilidad usan el contrato común o un adaptador documentado que garantiza el mismo comportamiento.
  - Una sesión expirada durante una operación no muestra confirmación de guardado; los errores de permiso conservan la sesión válida.
  - Pruebas reproducibles cubren carga directa, recarga, atrás/adelante, ruta inválida, acceso denegado, sesión vencida y coexistencia con modales.
- **Relaciones y límites:** AUD-NG-162 cubre el contrato de expiración; T-UX-13/TASK-483 cubren menú/rutas visibles por rol. TASK-485 se limita al enrutamiento y ciclo de vida del historial, sin duplicar esas correcciones.
- **Estado:** [ ] Pendiente.

---

<!-- ID: TASK-486 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-11.md ; Pendientes.md -->
### [ ] [TASK-486] Preservar y restaurar el estado real de listas y vistas de detalle al navegar
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-189; T-UX-11.
- **Severidad:** Alto.
- **Objetivo:** conservar filtros, búsqueda, orden, página y contexto al entrar a detalle y regresar.
- **Acción ejecutable:** definir snapshot por vista/lista; capturar parámetros de la vista saliente antes de navegar; restaurar snapshot al regresar; evitar almacenar parámetros del destino bajo la vista incorrecta; unificar comportamiento entre paneles.
- **Archivos/módulos afectados:** js/ui-common.js y consumidores de listas/detalles en dashboards.
- **Dependencias y riesgos:** TASK-485 para router/historial; TASK-429 para paginación restaurable.
- **Alcance:** estado de listas, filtros y vistas de detalle.
- **Criterios de aceptación:** entrar a detalle y regresar conserva búsqueda, filtros, orden, página y scroll; cambios de datos se reconcilian sin perder contexto; snapshot está aislado por vista/usuario; pruebas cubren paneles distintos.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pruebas de navegación ida/vuelta en dashboards.
- **Origen del Hallazgo:** AUD-NG-189 en Auditoria.txt (T-UX-11, conservación de contexto).
- **Severidad/Clasificación:** Alto / P1.
- **Archivos Involucrados:** `js/ui-common.js`, `js/teacher.js`, `js/student.js`, `js/accounting.js` y dashboards HTML.
- **Dependencias Expuestas:** `VIEW_STATES_CACHE`, `switchActiveView`, `stateParams`, `history.state`, filtros, búsqueda, ordenamiento, paginación, selección, scroll, vistas de detalle y `navStack`.
- **Descripción del Alcance:**
  1. Capturar el estado de la vista que se abandona (filtros, consulta, orden, página, pestaña, selección y scroll cuando aplique) antes de cambiar de destino.
  2. Corregir el contrato de `switchActiveView`: actualmente asigna al caché de la vista saliente el `stateParams` recibido para el destino y, al volver, solo restaura scroll; no consume `cached.params`.
  3. Restaurar el snapshot al volver desde detalle o mediante atrás/adelante, sin reconstruir la lista con valores por defecto ni ejecutar consultas innecesarias.
  4. Mantener el estado al abrir una vista de detalle desde una URL directa y al regresar; el flujo no debe depender de una navegación previa.
  5. Integrar el stack jerárquico de Docente y los estados de listas de Estudiante, Contabilidad, Dirección y RH con el contrato común, o documentar adaptadores con equivalencia comprobable.
  6. Aislar los snapshots por usuario, rol y vista; evitar persistir datos personales sensibles en URL o almacenamiento no apropiado.
- **Criterios de Aceptación:**
  - Desde una lista filtrada y paginada, abrir un registro y regresar conserva exactamente filtros, búsqueda, orden, página, selección y scroll que correspondan.
  - El snapshot guardado pertenece a la vista saliente y no contiene parámetros del destino.
  - Al restaurar, se consumen los parámetros almacenados y el contenido coincide con el estado visual.
  - Abrir un registro directamente y volver conduce a una lista/ubicación de retorno válida o a un fallback explícito.
  - Los estados de un usuario/rol no se reutilizan para otro usuario/rol.
  - Pruebas reproducibles cubren cambios de filtros, página, orden, detalle, recarga, atrás/adelante y datos ausentes.
- **Relaciones y límites:** TASK-485 proporciona el enrutador/historial; TASK-486 implementa snapshot/restauración del contexto de vistas. T-UX-15 cubre filtros/paginación como funcionalidad propia, pero no sustituye la preservación de su estado durante navegación.
- **Estado:** [ ] Pendiente.

---

<!-- ID: TASK-487 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-12.md ; Pendientes.md -->
### [ ] [TASK-487] Integrar indicadores operativos reales en los paneles de Estudiante, Docente y Contabilidad
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-190; T-UX-12.
- **Severidad:** Alto.
- **Objetivo:** que los resúmenes de cada panel se alimenten de datos reales y tengan accesos útiles.
- **Acción ejecutable:** conectar consolidadores a los dashboards; corregir el campo incompatible del resumen estudiantil; sustituir el resumen contable estático/cero por consulta real; distinguir ausencia de datos de fallo; enlazar indicadores a las vistas correspondientes.
- **Archivos/módulos afectados:** js/student.js, js/teacher.js, js/accounting.js y sus dashboards.
- **Dependencias y riesgos:** TASK-483 para navegación; no mostrar métricas ficticias ni valores cero por indisponibilidad.
- **Alcance:** indicadores de los tres roles.
- **Criterios de aceptación:** cada KPI deriva de fuente real y documentada; ausencia/indisponibilidad tiene estado diferenciado; accesos abren la vista filtrada correcta; pruebas por rol y datasets vacíos/no vacíos.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pruebas de datos y navegación por dashboard.
- **Origen del Hallazgo:** AUD-NG-190 en Auditoria.txt (T-UX-12; consolidación y calidad de los resúmenes por rol).
- **Severidad/Clasificación:** Alto / P1.
- **Archivos Involucrados:** `js/student.js`, `student-dashboard.html`, `js/teacher.js`, `teacher-dashboard.html`, `js/accounting.js`, `dashboard-contabilidad.html` y los servicios backend que suministran las métricas académicas, de tareas y financieras.
- **Dependencias Expuestas:** `consolidateStudentDashboardSummary`, `consolidateTeacherDashboardSummary`, `consolidateAccountingDashboardSummary`, `renderResumenModule`, datos de actividades/entregas, asignaciones docentes, estudiantes, ingresos, egresos, cuentas pendientes y contexto de usuario/período.
- **Descripción del Alcance:**
  1. Integrar los tres consolidadores con sus dashboards y fuentes de datos autorizadas. Actualmente cada helper solo aparece declarado en su módulo; no se encontró consumidor que lo invoque ni elementos del HTML que presenten sus resultados.
  2. Estudiante: construir el resumen desde el modelo real de actividades. El módulo procesa entregas mediante `actividad.entrega.estado`, mientras el helper cuenta pendientes con `!actividad.entregado`; alinear el contrato y diferenciar tareas de exámenes para que el total no mezcle categorías ni clasifique como pendientes actividades ya entregadas/revisadas.
  3. Docente: obtener y consolidar clases/asignaciones vigentes, estudiantes y entregas que realmente requieren revisión; enlazar cada indicador con la lista o acción correspondiente y respetar las asignaciones del docente autenticado.
  4. Contabilidad: sustituir el contenido estático de `renderResumenModule` por indicadores alimentados por servicios financieros reales. Integrar el helper contable con las respuestas efectivas de ingresos, egresos, saldo y facturas/cuentas pendientes, sin asumir nombres de campos que el backend no entregue.
  5. Separar visual y semánticamente indicadores de resumen, avisos, tareas que requieren atención y listas operativas; evitar duplicar en las tarjetas los registros completos de las tablas.
  6. Distinguir explícitamente valor cero, dato no disponible, carga pendiente y error. No convertir objetos ausentes, respuestas incompletas ni fallos de servicio en métricas de cero.
  7. Aplicar contexto de usuario, rol, asignación académica, período lectivo/financiero y frescura de los datos; no reutilizar resultados de otro usuario ni de otro período.
  8. Proporcionar accesos directos funcionales a las tareas prioritarias y verificar que cada destino y acción esté autorizado en servidor.
- **Criterios de Aceptación:**
  - Los tres helpers se invocan desde los flujos reales de sus dashboards y sus resultados se muestran en componentes visibles.
  - El resumen estudiantil distingue tareas, exámenes, pendientes y entregas según los estados reales del modelo; no depende de una propiedad inexistente o desactualizada.
  - El resumen docente coincide con las clases, estudiantes y entregas que corresponden al docente autenticado y al período activo.
  - El resumen contable presenta importes y pendientes reconciliables con las respuestas del servicio financiero; no conserva el placeholder textual como panel principal.

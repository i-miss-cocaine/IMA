     - Agrupar alertas repetitivas de un mismo incidente para evitar saturación de notificaciones.
  6. Panel de consumo y capacidad en UI:
     - Vista administrativa filtrable por servicio y período con porcentaje de utilización, procesos con mayor consumo y alertas activas.
  7. Protección preventiva no destructiva:
     - Posponer procesos no críticos, agrupar operaciones o limitar procesamiento simultáneo ante riesgo inminente de agotamiento, sin bloquear operaciones académicas o financieras esenciales basadas en estimaciones imprecisas.
- **Cambios Necesarios:**
  - Ampliar el sistema de observabilidad en `developer-service` (`checkGoogleApiQuotaUsage`, `recordResourceConsumption`).
  - Crear hoja `MonitoreoCuotasLimites` para inventario y agregados de consumo.
  - Integrar contadores de consumo en llamadas `UrlFetchApp`, `SpreadsheetApp` y `DriveApp`.
  - Incorporar motor de cálculo de proyecciones y umbrales preventivos.
  - Integrar alertas tempranas con `RegistroEventos` y centro de notificaciones.
  - Crear vista de capacidad en el panel de desarrollador/administrador.
- **Comportamiento Esperado:**
  El sistema detecta anticipadamente condiciones de consumo anormal y permite que los responsables actúen antes de que una cuota provoque una interrupción.
- **Criterios de Aceptación:**
  - [ ] Cada servicio supervisado tiene identificados sus límites aplicables o la condición por la que no pueden determinarse.
  - [ ] Las operaciones instrumentadas generan métricas de consumo en tiempo real.
  - [ ] El sistema calcula la utilización respecto al límite correspondiente de forma matemática exacta.
  - [ ] Al alcanzar el 80% del límite configurado, se genera una advertencia preventiva estructurada.
  - [ ] Al alcanzar el umbral crítico, se genera una alerta de alta prioridad hacia los administradores.
  - [ ] Las alertas repetidas de un mismo incidente se agrupan o actualizan, evitando duplicaciones.
  - [ ] El panel administrativo permite identificar con claridad los servicios y operaciones que consumen más recursos.
  - [ ] Una métrica sin datos suficientes se identifica como desconocida, no como consumo cero.
  - [ ] La propia medición no genera una cantidad de llamadas que contribuya significativamente al agotamiento de cuotas.
  - [ ] Los mecanismos de protección no bloquean operaciones críticas por estimaciones no verificadas.
  - [ ] Se comprueba la procedencia y fecha de cada límite registrado.
  - [ ] Las alertas y métricas continúan funcionando tras una interrupción y recuperación del servicio.
- **Estado:** [ ] Pendiente

- getOperationalCapacityMetrics depende de BitacoraTrazabilidad y solo refleja operaciones registradas; instrumentar de forma transversal sin asumir que una bitácora parcial representa todo el tráfico.
- getServiceHealthReport usa un umbral fijo errorsCount > 50, sin ventana temporal ni alerta; getOperationalCapacityMetrics usa umbrales fijos (>10% y >5 errores de cuota).
- El panel no consume métricas válidas y no demuestra alertas preventivas deduplicadas. Medir cuotas/latencia por servicio y acción, declarar explícitamente valores estimados y activar alertas configurables.
- No duplicar AUD-NG-163, que permanece marcado DUPLICADA y consolidado en AUD-NG-131/144/145, TASK-064 y AUD-NG-161.
- Integrar getOperationalCapacityMetrics con el panel. Adaptar el DTO: backend entrega capacidadEstado/resumenGeneral/desgloseServicios y la UI espera totalCalls/successCalls/failedCalls/quotaErrors/serviceMetrics. No mantener dos contratos incompatibles.
- getOperationalCapacityMetrics debe filtrar por ventana temporal y servicio/acción, identificar origen/destino y registrar frescura real. No devolver OPTIMO si no existen eventos o si los datos exceden la antigüedad permitida; devolver NO_MEDIDO/SIN_DATOS.
- Medir disponibilidad, latencia, tasa de error, cuotas, reintentos, procesos pendientes y fallidos de BitacoraEventos, trabajos bloqueados y dependencias. Las métricas deben provenir de telemetría real, no de métricasClient confiadas al navegador.
- Integrar timestamp del último evento medido, período de cálculo, fuente de datos y cobertura de instrumentación. La hora de consulta no sustituye la frescura del dato.
- Configurar umbrales por servicio/acción y alertas deduplicadas; no usar únicamente umbrales fijos (>10%, >5 cuotas o >50 errores acumulados).
- La suite INT-04 debe validar el DTO real de getOperationalCapacityMetrics (hoy espera capacidadOperativa, propiedad inexistente) y fallar de forma visible si no se ejecuta/si falla; no devolver éxito global sin considerar casos fallidos.
- El tablero debe incluir filtros por servicio, periodo y tipo de incidencia; atribución de dependencia; detalle técnico saneado y enlace a diagnóstico/recuperación.
- Estado global no puede ser saludable con servicios esenciales sin medir, colas críticas pendientes, eventos fallidos permanentes o dependencias críticas degradadas.

AUD-NG-163 permanece DUPLICADA y consolidada; no reabrirla como tarea independiente. Progreso: 28/183 identificadores únicos auditados; 155 pendientes. Siguiente tarea: FASE2-T19.
================================================================

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 3312-3371; clave TASK-065; asignación única: Otros -->

---

<!-- ID: TASK-065 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-14.md ; Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-065] [P0] [Resiliencia y Concurrencia - Cola Persistente de Procesamiento Asíncrono, Reintentos Controlados y Circuit Breaker]
- Integrar `queueOfflineAction` con las mutaciones académicas que deban sobrevivir a una desconexión (entregas, formularios y operaciones autorizadas de revisión/calificación).
- Implementar el transporte real utilizado por `syncOfflineQueue`; la sincronización no debe depender de una función global inexistente.
- Persistir estados, intentos, causas de error, próxima ejecución y resultado por operación. Diferenciar pendientes, en curso, sincronizadas y fallidas.
- Hacer que la resolución de conflictos aplique realmente la elección local/servidor, actualice la cola y reenvíe o descarte la operación según la decisión. No ocultar el modal ni mostrar “Conflicto resuelto” antes de persistir la resolución.
- Mantener idempotencia y protección de duplicados durante reintentos y recuperación de conexión.
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - Hojas `ColaTareasAsincronas`, `CircuitBreakerEstados`
  - `js/api.js`
- **Subcapacidades Relacionadas:** F27-005, F27-006, F27-008.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Expuestas:** Idempotencia, registro estructurado, concurrencia (`LockService`) y supervisión de servicios.
- **Problema Detectado:**
  La plataforma dispone de mecanismos de fallback en determinadas operaciones de delegación interservicios, pero los reintentos de llamadas externas pueden ejecutarse dentro del hilo sincrónico de la solicitud original. Esto provoca que una operación del usuario permanezca esperando mientras el sistema intenta comunicarse repetidamente con un servicio secundario, consumiendo tiempo de ejecución, arriesgando timeouts de 6 minutos y saturando servicios con fallos temporales.
- **Requisitos Funcionales:**
  1. Cola persistente de tareas en hoja `ColaTareasAsincronas`:
     - Registrar por tarea: `tareaId`, tipo de operación, servicio destino, fecha creación, fecha última ejecución, número de intentos, máx intentos, próxima ejecución, prioridad, estado (`Pendiente`, `EnProceso`, `Completada`, `Reintentable`, `Fallida`, `Suspendida`, `RequiereIntervencion`, `Cancelada`), `solicitudIdOriginal`, payload mínimo y resultado/error.
     - Almacenamiento persistente en base de datos independiente de variables en memoria o duración de ejecución.
  2. Clasificación formal de operaciones:
     - Sincrónicas obligatorias: validación de permisos, confirmación de matrícula, verificación de cobro, lectura de datos indispensables.
     - Asíncronas diferibles: notificaciones multicanal, envío de correos, generación de reportes secundarios, sincronizaciones externas no urgentes.
  3. Desacoplamiento de la solicitud original:
     - Validar la solicitud principal, persistir la tarea secundaria en cola, confirmar almacenamiento y retornar respuesta inmediata al usuario.
  4. Motor centralizado de reintentos con retroceso exponencial:
     - Diferenciar errores temporales (red, timeouts) de permanentes (403, 400).
     - Retroceso exponencial con variación aleatoria (`jitter`), límite máximo de intentos y de tiempo de permanencia.
     - No reintentar indefinidamente ni reintentar errores permanentes de datos o credenciales.
  5. Patrón Circuit Breaker por dependencia externa:
     - Estados: `Cerrado` (operación normal), `Abierto` (suspensión de llamadas no esenciales ante fallos recurrentes), `Semiabierto` (pruebas controladas de recuperación).
     - Configuración aislada por dependencia para que la caída de un proveedor no afecte a los demás.
  6. Control de concurrencia y prevención de duplicados:
     - Evitar que dos ejecutores procesen la misma tarea con `LockService`.
     - Detectar y recuperar tareas abandonadas por interrupción de Apps Script.
  7. Panel de administración y gestión manual:
     - Vista de tareas pendientes, fallidas, reintentos y estado de circuitos con opción de reintento manual idempotente.
- **Cambios Necesarios:**
  - Crear hojas `ColaTareasAsincronas` y `CircuitBreakerEstados`.
  - Implementar middleware en backend (`enqueueAsyncTask`, `processAsyncTaskQueue`, `executeWithCircuitBreaker`).
  - Separar acciones secundarias en `user-service`, `accounting-service` y `academic-service`.
  - Integrar activador programado (`Time-driven trigger`) para procesar la cola en segundo plano.
  - Conectar con firmas de idempotencia (`getIdempotencyPayloadSignature`).
- **Comportamiento Esperado:**
  Una falla de un servicio secundario deja una tarea pendiente y permite que la operación principal continúe cuando sea seguro. La plataforma procesa las tareas posteriormente, controla los reintentos y suspende temporalmente llamadas a servicios con fallos repetidos.
- **Criterios de Aceptación:**
  - [ ] Una tarea asíncrona permanece almacenada persistentemente después de finalizar la solicitud HTTP original.
  - [ ] La solicitud principal no espera innecesariamente a que se completen operaciones secundarias (respuesta < 2s).
  - [ ] Una tarea conserva su identificador y estado durante todo su ciclo de vida.
  - [ ] Los errores temporales generan reintentos conforme a la política de retroceso exponencial.
  - [ ] Los errores permanentes no generan ciclos de reintentos indefinidos.
  - [ ] Un servicio con fallos repetidos activa su Circuit Breaker pasando a estado Abierto.
  - [ ] El circuito semiabierto permite pruebas controladas de recuperación.
  - [ ] La recuperación del servicio restablece el procesamiento de tareas pendientes.
  - [ ] Una tarea no puede ejecutarse simultáneamente por dos trabajadores concurrentes.
  - [ ] Una interrupción abrupta de la ejecución no pierde la tarea en cola.
  - [ ] Una tarea con resultado incierto se verifica antes de repetirse.
  - [ ] Las operaciones secundarias fallidas no invalidan una operación principal ya completada con éxito.
  - [ ] El panel administrativo muestra los estados y resultados reales de la cola y permite reintentos seguros.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 3375-3439; clave TASK-067; asignación única: Otros -->

---

<!-- ID: TASK-066 | Fuentes: Pendientes.md -->
### [ ] [TASK-066] P0 — PRIORIDAD CRÍTICA


---

<!-- ID: TASK-067 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-26.md ; Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-067] [F28-T01] [P0] Aislamiento Multiusuario, Contexto Institucional y Protección Criptográfica de Borradores Locales
- **Tipo:** tarea existente ampliada; no crear ID duplicado.
- **Hallazgo:** clave INSTITUTIONAL_RECENT_ACTIVITY_LOG_V1 sin authUserId/institucionId, con riesgo de contaminación entre cuentas.
- **Severidad/prioridad/estado:** conservar valores oficiales de TASK-067.
- **Objetivo:** impedir que cuentas o instituciones compartan actividad reciente en el mismo navegador.
- **Acción:** particionar almacenamiento por usuario e institución autenticados; validar identidad antes de leer/escribir; invalidar contexto al cerrar sesión o cambiar cuenta.
- **Archivos:** js/ui-common.js y ciclo de sesión.
- **Dependencias:** AUD-NG-001 (identidad derivada del token).
- **Alcance:** aislamiento multiusuario del almacenamiento; no cubre integración de la vista ni navegación a registros.
- **Criterios:** usuarios distintos no comparten eventos; instituciones quedan aisladas; cambio/cierre invalida contexto anterior; pruebas multiusuario confirman aislamiento.
- **Evidencia:** pendiente.
- **Tipo:** Corrección de Seguridad e Integridad de Datos.
- **Componentes Afectados:**
  - `js/ui-common.js` (funciones de auto-guardado en `auditAndFixAccessibility` y gestión de borradores)
  - `js/teacher.js`, `js/student.js`, `js/accounting.js`
  - Almacenamiento local del navegador (`localStorage` / `IndexedDB`)
  - Módulos de autenticación y cierre de sesión (`logoutUser`, refresco de sesión)
- **Subcapacidades Relacionadas:** B01, B02, B03, B04, S04.
- **Estado de Partida:** Implementada parcialmente (Vulnerabilidad B03 detectada: claves planas `draft_${inp.id}` sin identificar usuario ni contexto).
- **Dependencias:** Mecanismo de autenticación, identificación de usuarios (`authUserId`), contexto institucional (`institucionId`), motor de almacenamiento local/IndexedDB.
- **Problema Detectado y Riesgos:**
  El sistema de guardado automático utiliza actualmente claves planas con la estructura `draft_${inp.id}` en `localStorage`. Esto no identifica al propietario del borrador. Cuando diferentes usuarios (docentes, secretaría, estudiantes o administradores) utilizan el mismo navegador o dispositivo físico institucional compartido (ej. tablets de aula, terminales de sala de profesores), un usuario subsiguiente podría visualizar, restaurar indebidamente o sobrescribir información confidencial ingresada por el usuario anterior (ej. calificaciones preliminares, actas disciplinarias o reportes de orientación estudiantil), provocando fuga grave de información y contaminación cruzada de datos.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Identificación inequívoca del propietario y contexto institucional:*
     - Formatear obligatoriamente las claves de borrador con estructura modular y única:
       `draft_${institucionId}_${authUserId}_${formId}_${recordId}_${inp.id}` (o esquema objeto indexado equivalente en IndexedDB store `local_drafts`).
     - Parámetros obligatorios de aislamiento: ID del usuario autenticado (`authUserId`), ID de la institución/contexto institucional (`institucionId`), identificador del formulario (`formId`), identificador del registro en creación/edición (`recordId`), e identificador de sesión/pestaña si aplica.
     - Prohibición estricta: No utilizar jamás nombres visibles, alias o correos electrónicos como sustitutos del identificador interno único del usuario.
     - Si no existe una sesión autenticada válida, deshabilitar por completo la persistencia de borradores en disco local.
  2. *Estructura de almacenamiento y metadatos completos del borrador:*
     - Cada borrador debe almacenar una entidad con metadatos exhaustivos:
       - `propietarioId`: Identificador del usuario propietario.
       - `institucionId`: Contexto institucional activo.
       - `formId`: Identificador del formulario origen.
       - `recordId`: Registro relacionado (o `'new'` para altas).
       - `timestampCreacion`: Marca temporal ISO de creación inicial.

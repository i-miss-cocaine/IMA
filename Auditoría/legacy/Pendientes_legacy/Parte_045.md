  Las tareas, aprobaciones y solicitudes se encuentran distribuidas entre diferentes registros y módulos. No existe una bandeja consolidada que permita conocer las responsabilidades pendientes de cada usuario.
- **Requisitos Funcionales:**
  1. Consolidar las tareas provenientes de los diferentes módulos.
  2. Incorporar aprobaciones pendientes, trámites, revisiones, solicitudes administrativas y otras actividades que utilicen el motor común.
  3. Crear una vista personal según el usuario autenticado.
  4. Crear una vista departamental según sus permisos.
  5. Diferenciar las tareas asignadas directamente de las tareas disponibles para un grupo o rol.
  6. Mostrar:
     - Tipo de actividad.
     - Descripción.
     - Proceso relacionado.
     - Solicitante.
     - Responsable.
     - Departamento.
     - Prioridad.
     - Estado.
     - Fecha de creación.
     - Fecha límite.
     - Tiempo restante o retraso.
     - Acción disponible.
  7. Incorporar filtros y búsqueda.
  8. Permitir ordenar por prioridad, vencimiento y fecha.
  9. Permitir abrir directamente el trámite original.
  10. Actualizar el estado de las tareas después de cada decisión.
  11. Evitar duplicados al consolidar registros.
  12. Mostrar indicadores de carga por responsable.
  13. Permitir identificar tareas sin asignar y tareas bloqueadas.
- **Mejoras de Experiencia Esperadas:**
  - Indicadores visuales de vencimiento (semáforo de criticidad).
  - Filtros persistentes por estado y departamento.
  - Búsqueda por identificador y solicitante.
  - Acceso rápido a las tareas urgentes.
  - Separación entre pendientes personales y departamentales.
  - Identificación clara de tareas que requieren acción y tareas informativas.
- **Criterios de Aceptación:**
  - [ ] Crear tareas desde dos módulos diferentes (ej. compras y trámites escolares).
  - [ ] Comprobar que ambas aparecen en la bandeja correspondiente del revisor.
  - [ ] Verificar que cada usuario visualiza únicamente las actividades autorizadas.
  - [ ] Reasignar una tarea y comprobar la actualización inmediata de la bandeja.
  - [ ] Completar una tarea y verificar su retiro de la bandeja de pendientes.
  - [ ] Aplicar filtros simultáneos y verificar ordenamiento.
  - [ ] Verificar que una misma actividad no aparece duplicada.
- **Estado:** [ ] Pendiente

---
---
### [TASK-222] [F23-Task10] [P1] [Motor de Workflows - Procesos Paralelos y Compuertas de Convergencia (Fork / Join)]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `FlujosAprobacion`, `F23-Task07`, `F23-Task08`.
- **Capacidades Relacionadas:** F23-021, F23-001, F23-005.
- **Problema Detectado:**
  El motor actual utiliza secuencias lineales. No puede representar adecuadamente operaciones que necesitan revisiones simultáneas de varios departamentos.
- **Requisitos Funcionales:**
  1. Permitir dividir un proceso en varias ramas independientes (Fork).
  2. Crear pasos paralelos que puedan ejecutarse simultáneamente por diferentes revisores.
  3. Establecer si se requiere la finalización de todas las ramas o de una cantidad determinada (Join).
  4. Permitir definir reglas AND (todas las ramas aprobadas) y OR (primera rama aprobada).
  5. Registrar el estado individual de cada rama independiente.
  6. Impedir que el proceso principal avance antes de cumplir las condiciones de convergencia.
  7. Permitir que una rama sea rechazada sin perder el historial de las demás.
  8. Definir qué ocurre cuando una rama queda bloqueada o vence.
  9. Permitir que las ramas tengan responsables y departamentos diferentes.
  10. Conservar la relación entre las tareas paralelas y el proceso principal.
- **Comportamiento Esperado:**
  Una solicitud puede enviarse simultáneamente a dos departamentos (ej. Dirección y Administración). El proceso continuará cuando se cumpla la condición configurada.
- **Criterios de Aceptación:**
  - [ ] Crear dos ramas paralelas sobre un mismo trámite.
  - [ ] Completar solamente una rama y comprobar que el proceso no avanza cuando se requiere compuerta AND.
  - [ ] Completar ambas ramas y comprobar la convergencia y avance al siguiente estado.
  - [ ] Probar una condición de convergencia OR.
  - [ ] Rechazar una rama y comprobar la propagación del rechazo según las reglas del flujo.
  - [ ] Simular una rama bloqueada y verificar aislamiento.
  - [ ] Comprobar que no se dupliquen las etapas posteriores a la convergencia.
- **Estado:** [ ] Pendiente

---
---
### [TASK-223] [F23-Task11] [P1] [Operaciones y SLA - Gestión de SLA, Vencimientos y Escalamiento Automático]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `SolicitudesTramites`, `F23-Task09`, `F23-Task15`.
- **Capacidades Relacionadas:** F23-006, F23-012, F23-027, F23-030.
- **Problema Detectado:**
  No existe un mecanismo completo para controlar los tiempos de respuesta de las etapas ni para escalar automáticamente los trámites estancados.
- **Requisitos Funcionales:**
  1. Configurar tiempos máximos por tipo de trámite y etapa (SLA en horas o días hábiles).
  2. Permitir establecer plazos por departamento y nivel de prioridad.
  3. Definir calendarios y horarios laborales cuando sean necesarios.
  4. Establecer anticipación de recordatorios antes del vencimiento.
  5. Configurar escalamiento por incumplimiento hacia el supervisor jerárquico.
  6. Notificar al responsable antes del vencimiento.
  7. Notificar al supervisor cuando se incumpla el SLA.
  8. Permitir reasignación automática cuando exista una regla autorizada.
  9. Registrar el momento en que comienza y termina cada etapa.
  10. Calcular tiempos de espera y tiempos efectivos de atención.
  11. Excluir periodos suspendidos cuando la política lo permita.
  12. Evitar que tareas finalizadas continúen generando alertas.
  13. Controlar la ejecución repetida de los procesos de revisión de vencimientos mediante temporizadores GAS.
- **Comportamiento Esperado:**
  Los procesos deben poder supervisarse mediante plazos configurables. Una tarea vencida debe identificarse y generar las acciones de escalamiento establecidas.
  Los temporizadores deben tolerar retrasos de ejecución propios de los activadores y no asumir que una tarea programada se ejecuta exactamente en el segundo previsto.
- **Criterios de Aceptación:**
  - [ ] Configurar un SLA para una etapa de trámite.
  - [ ] Crear una tarea con vencimiento asignado.
  - [ ] Comprobar emisión de recordatorios preventivos.
  - [ ] Simular vencimiento de plazo y verificar escalamiento automático.
  - [ ] Completar la tarea antes del vencimiento y verificar que no se generen alertas posteriores.
  - [ ] Ejecutar dos veces el proceso de revisión periódica y comprobar que no se duplican los escalamientos.
- **Estado:** [ ] Pendiente

---
---
### [TASK-224] [F23-Task12] [P1] [Resiliencia - Sistema de Reintentos, Colas y Recuperación de Operaciones Interservicio]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** `F23-Task02`, `F23-Task05`, `F23-Task14`.
- **Capacidades Relacionadas:** F23-011, F23-025, F23-026.
- **Problema Detectado:**
  La comunicación actual dispone de un fallback local limitado, pero no existe una política general de reintentos y recuperación para todos los servicios distribuidos.
- **Requisitos Funcionales:**
  1. Incorporar una cola persistente de operaciones pendientes en Google Sheets.
  2. Registrar cada operación con identificador único y estado (`Pendiente`, `EnProceso`, `Fallido`, `Completado`).
  3. Diferenciar errores temporales (red, timeouts) de errores permanentes (403 Forbidden, 400 Bad Request).
  4. Implementar retroceso exponencial (`exponential backoff`) con variación aleatoria (`jitter`).
  5. Establecer un máximo de intentos configurables.
  6. Respetar los tiempos de espera de cada servicio.
  7. Evitar reintentos simultáneos excesivos que saturen las cuotas.
  8. Permitir reanudar operaciones después de una interrupción de ejecución.
  9. Identificar operaciones que requieren intervención administrativa (Dead Letter Queue).
  10. Permitir reintentos manuales autorizados desde panel administrativo.
  11. Evitar que una respuesta tardía genere duplicaciones de datos.
  12. Incorporar una bandeja de operaciones fallidas o pendientes de recuperación.
  13. Registrar el resultado de cada intento en la bitácora.
  14. Incorporar mecanismos de aislamiento temporal (Circuit Breaker) para servicios que presentan fallos repetidos.
  15. Permitir restablecer la comunicación cuando el servicio vuelva a estar disponible.
- **Comportamiento Esperado:**
  Cuando un servicio no responda, la operación deberá permanecer registrada como pendiente o fallida, según corresponda. El sistema podrá recuperarla sin volver a ejecutar acciones ya completadas.
- **Criterios de Aceptación:**
  - [ ] Simular timeout de red y verificar encolamiento en reintentos.
  - [ ] Simular error temporal y comprobar retroceso exponencial.
  - [ ] Simular error permanente y comprobar que no se reintenta indefinidamente.
  - [ ] Comprobar el número máximo de intentos configurados.
  - [ ] Restablecer el servicio caído y reprocesar la operación con éxito.
  - [ ] Comprobar que no se duplican los efectos de una operación completada.
  - [ ] Verificar que una operación irrecuperable queda marcada para intervención manual.
- **Estado:** [ ] Pendiente

---
---
### [TASK-225] [F23-Task13] [P1] [Observabilidad - Registro Estructurado y Trazabilidad Universal de Eventos con Correlation ID]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** `F23-Task05`.
- **Capacidades Relacionadas:** F23-003, F23-012, F23-025, F23-028.
- **Problema Detectado:**
  Existe registro de eventos y correlation ID, pero no se ha estandarizado su propagación ni su relación con todas las operaciones del motor.
- **Requisitos Funcionales:**
  1. Estandarizar la estructura de eventos de auditoría institucional.
  2. Incluir identificador de evento único.
  3. Incluir identificador de proceso o trámite.
  4. Incluir `correlationId` propagado universalmente en el payload.
  5. Identificar el servicio emisor y el servicio receptor.
  6. Identificar al usuario o proceso automatizado que originó el evento.
  7. Registrar fecha y hora precisa en formato ISO 8601.
  8. Registrar operación, resultado y severidad (`INFO`, `WARN`, `ERROR`, `SECURITY`).
  9. Registrar errores y trazas de excepción sanitizadas.
  10. Propagar el `correlationId` a todos los servicios involucrados en una transacción.
  11. Permitir consultar el recorrido completo de una operación distribuida a través de su identificador de correlación.
  12. Separar los eventos operativos de los datos de negocio sensibles.
  13. Evitar almacenar credenciales, contraseñas, secretos o información confidencial en los logs.
  14. Permitir filtrar eventos por proceso, servicio, usuario, severidad y rango de fechas.
- **Comportamiento Esperado:**
  Una operación que atraviese varios servicios debe poder reconstruirse íntegramente utilizando su identificador de correlación.
- **Criterios de Aceptación:**
  - [ ] Ejecutar una operación entre varios microservicios.
  - [ ] Consultar todos sus eventos y verificar que comparten el mismo `correlationId`.
  - [ ] Simular un error en un servicio secundario y verificar su registro correlacionado.
  - [ ] Comprobar que los logs no exponen credenciales ni secretos.
  - [ ] Consultar eventos filtrados por servicio, severidad y periodo.
- **Estado:** [ ] Pendiente

---
---
### [TASK-226] [F23-Task14] [P1] [Rendimiento - Procesamiento Asíncrono y Ejecución por Lotes de Operaciones Pesadas]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** `F23-Task12`, `F23-Task13`.
- **Capacidades Relacionadas:** F23-011, F23-025, F23-026.
- **Problema Detectado:**
  Las transiciones pueden ejecutar acciones pesadas dentro de la misma llamada `doPost`, aumentando el riesgo de superar los límites de ejecución de Apps Script (6 minutos).
- **Requisitos Funcionales:**
  1. Separar la confirmación de una transición de las acciones secundarias que pueden diferirse (notificaciones por correo, generación de reportes, emisión de asientos).
  2. Permitir registrar trabajos asíncronos en una cola de despacho.
  3. Dividir operaciones extensas en unidades pequeñas y recuperables.
  4. Incorporar procesamiento por lotes (`batch processing`).
  5. Guardar el avance y puntero de cada trabajo diferido.
  6. Permitir reanudar trabajos interrumpidos por límites de cuota de tiempo.
  7. Establecer límites de procesamiento por ejecución para mantenerse bajo los 6 minutos.
  8. Priorizar operaciones institucionales críticas sobre tareas accesorias.
  9. Evitar que tareas de larga duración bloqueen la respuesta al usuario en el navegador.
  10. Permitir consultar el estado de ejecución de los trabajos asíncronos.
  11. Gestionar errores y reintentos para tareas secundarias fallidas.
  12. Utilizar procesamiento síncrono solamente cuando sea indispensable para garantizar la consistencia inmediata de la operación.
- **Comportamiento Esperado:**
  La aprobación de un trámite debe poder confirmarse sin esperar a que terminen todas las operaciones secundarias, siempre que el contrato del proceso permita ese desacoplamiento.
  Las acciones posteriores deberán quedar registradas y ejecutarse de manera controlada.
- **Criterios de Aceptación:**
  - [ ] Aprobar una operación que genere varias acciones secundarias y comprobar que la respuesta HTTP es inmediata.
  - [ ] Interrumpir deliberadamente un trabajo en ejecución y verificar su reanudación correcta.
  - [ ] Verificar que no se repitan acciones secundarias ya completadas.
  - [ ] Simular una operación que exceda el tiempo de ejecución y comprobar que el estado general refleja el avance pendiente.
- **Estado:** [ ] Pendiente

---
---
### [TASK-227] [F23-Task15] [P1] [Notificaciones - Sistema Centralizado de Notificaciones por Eventos del Workflow]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `F23-Task09`, `F23-Task12`, `F23-Task13`.
- **Capacidades Relacionadas:** F23-016, F23-006, F23-004.
- **Problema Detectado:**
  Las notificaciones están distribuidas en diferentes funciones y no todas las transiciones generan avisos automáticos consistentes.
- **Requisitos Funcionales:**
  1. Centralizar la generación de notificaciones vinculadas a eventos del motor de flujos.
  2. Admitir notificaciones por:
     - Creación de solicitudes.
     - Asignación de tareas.
     - Cambio de responsable o derivación.
     - Aprobación de etapa.
     - Rechazo definitivo.
     - Devolución para correcciones.
     - Vencimiento próximo de SLA.
     - Escalamiento jerárquico.
     - Finalización y resolución del trámite.
     - Error crítico de procesamiento.
  3. Permitir configurar destinatarios por rol, departamento o usuario individual.
  4. Permitir definir plantillas dinámicas con variables de contexto.
  5. Incluir datos contextuales y enlaces directos a la operación.
  6. Diferenciar notificaciones informativas de tareas que requieren acción.
  7. Registrar el estado del envío en la bitácora.
  8. Evitar envíos duplicados de notificaciones.
  9. Permitir configuración de preferencias de notificación para avisos opcionales.
  10. Mantener los avisos obligatorios de seguridad y responsabilidad institucional.
  11. Permitir reintentar entregas fallidas.
  12. Evitar que una notificación enviada se interprete erróneamente como una aprobación de facto.
- **Comportamiento Esperado:**
  Los cambios del proceso generarán notificaciones mediante un mecanismo común, sin que cada módulo implemente su propio sistema aislado.
- **Criterios de Aceptación:**

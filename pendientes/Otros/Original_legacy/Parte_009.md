- **Acción ejecutable:** aplicar autorización ABAC server-side en endpoints de lectura/escritura; resolver departamento desde identidad autenticada y contrastarlo con el ámbito propietario del recurso; denegar por defecto y registrar intentos fuera de ámbito.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `ROLE_PERMISSIONS` y endpoints de expedientes/documentos/formularios.
- **Dependencias/riesgos:** coordinar con RBAC/ABAC institucional y aislamiento F37; no confiar en departamento, rol o ID enviados por el cliente; riesgo IDOR/fuga interdepartamental.
- **Alcance:** autorización por recurso y departamento en backend, no solo controles de interfaz.
- **Criterios de aceptación:** ID de otro departamento denegado en todos los endpoints; ámbito derivado de sesión autenticada; excepciones privilegiadas explícitas; pruebas negativas con ID manipulado, cambio de rol y llamadas directas.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; E2E-41-09 falló al retornar datos generales tras alterar el ID.

---

<!-- ID: F41-TASK04 | Fuentes: AUDITORIAS/AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md -->
### [ ] [F41-TASK04] Ciclo de vida y tracking de solicitudes de firma
- **Hallazgo de origen:** F41-07; CAR-F41-05; E2E-41-08.
- **Severidad:** Alta. **Objetivo:** gestionar firmas multietapa con estados verificables, orden de firmantes y notificaciones controladas.
- **Acción ejecutable:** implementar estados `Borrador`, `Enviado`, `Entregado`, `Visto`, `Firmado`, `Rechazado`, `Cancelado` y `Vencido`; soportar secuencia de firmantes, tokens criptográficamente seguros, vencimiento/revocación y reintentos de notificación; registrar transiciones.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `registerDocumentSignature`, `SolicitudesFirmas`, `FirmasConformidades` y notificaciones.
- **Dependencias/riesgos:** identidad, firma electrónica, trazabilidad y notificaciones; riesgo de enlaces reutilizables, transiciones inválidas y firmas fuera de orden.
- **Alcance:** ciclo de vida de solicitudes; el registro final no sustituye evidencia de entrega o lectura.
- **Criterios de aceptación:** transiciones validadas por estado/actor; dos o más firmantes completan el orden configurado; tokens impredecibles, de un solo uso y revocables; estados consultables; reintentos no duplican eventos/firmas; pruebas de rechazo, expiración, revocación y orden.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe registra firma unitaria inmediata sin tracking y E2E-41-08 falló.

---

<!-- ID: TAREA-F4-P0-01 | Fuentes: completadas.md -->
### [ ] [TAREA-F4-P0-01] Unificar la autenticación y autorización de los cinco microservicios
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md - HALLAZGO-F4-P0-01)
- **Severidad/Clasificación:** Crítico · Seguridad · Backend · Arquitectura
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `backend/exam-service/Code.gs`, `backend/task-service/Code.gs`, `js/auth.js`, `js/api.js`
- **Estado:** Pendiente

---

<!-- ID: TAREA-F4-P0-02 | Fuentes: completadas.md -->
### [ ] [TAREA-F4-P0-02] Corregir las vulnerabilidades IDOR y garantizar el aislamiento de datos personales
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md - HALLAZGO-F4-P0-02)
- **Severidad/Clasificación:** Crítico · Seguridad · Protección de datos · Backend
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `backend/exam-service/Code.gs`, `backend/task-service/Code.gs`
- **Estado:** Pendiente

---

<!-- ID: TAREA-F4-P0-03 | Fuentes: completadas.md -->
### [ ] [TAREA-F4-P0-03] Garantizar la revocación efectiva de sesiones y la actualización inmediata de privilegios
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md - HALLAZGO-F4-P0-03)
- **Severidad/Clasificación:** Crítico · Seguridad · Gestión de sesiones · Backend
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `backend/exam-service/Code.gs`, `backend/task-service/Code.gs`, `js/auth.js`, `js/api.js`, `js/ui-common.js`
- **Estado:** Pendiente

---

<!-- ID: TAREA-F4-P0-04 | Fuentes: completadas.md -->
### [ ] [TAREA-F4-P0-04] Registrar los intentos fallidos de autenticación y reforzar la protección contra ataques
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md - HALLAZGO-F4-P0-04)
- **Severidad/Clasificación:** Crítico · Seguridad · Auditoría · Autenticación
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `BitacoraEventos`, `BitacoraTraceability`
- **Estado:** Pendiente

---

<!-- ID: TAREA-F5-001 | Fuentes: completadas.md -->
### [ ] [TAREA-F5-001] Corregir la conversión de aspirantes y garantizar la integridad del expediente
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P0-02, HALLAZGOS-F5-P0-03, HALLAZGOS-F5-P0-04) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Sección H - Brechas P0-02, P0-03, P0-04)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/academic-service/Code.gs` (l. 800-880), `backend/user-service/Code.gs` (l. 3110-3200), `backend/accounting-service/Code.gs`
- **Dependencias Expuestas:** Hojas `SolicitudesAdmision`, `ExpedientesEstudiantes`, `Matriculas`, `RelacionesFamiliares`, `InvitacionesVinculacion`, `CargosEstudiante`, `MovimientosEstudiante`, `SecuenciasIDs`
- **Descripción del Alcance:**
  1. Consultar la solicitud original y verificar su existencia antes de iniciar la conversión.
  2. Permitir la conversión únicamente cuando la solicitud esté en estado `Admitida`, cumpla los requisitos obligatorios y no haya sido convertida previamente.
  3. Rechazar solicitudes recibidas, en revisión, rechazadas, incompletas o ya convertidas. Una solicitud admitida con documentos o condiciones obligatorias pendientes tampoco podrá convertirse, salvo que exista una excepción institucional explícita y autorizada configurada dinámicamente (`ALLOW_INCOMPLETE_ADMISSION_CONVERSION`).
  4. Generar identificadores únicos atómicos mediante `generateInstitutionalId` y `LockService.getScriptLock(10000)` para el expediente (`EXP-`), la matrícula (`MAT-`) y los registros relacionados. Se prohíbe el uso exclusivo de marcas de tiempo (`now.getTime()`).
  5. Aplicar control de concurrencia a la operación completa, incluida la comprobación del estado de la solicitud y de la disponibilidad de plazas.
  6. Vincular el nuevo expediente con la solicitud de origen mediante el identificador persistente `solicitudId`.
  7. Transferir los datos personales y de contacto del aspirante sin alterations injustificadas.
  8. Crear o actualizar la relación con el responsable utilizando el mecanismo institucional de identidad y vinculación. Crear el usuario del tutor y generar la fila en `RelacionesFamiliares`. Si el responsable no posee cuenta, iniciar el procedimiento de invitación por token (`createLinkInvitation`) y verificación, sin conceder accesos automáticos no verificados. Si se requiere flexibilidad institucional, el comportamiento de invitación directa vs token de verificación será configurable en la plataforma mediante la directiva `MANDATORY_TUTOR_TOKEN_VERIFICATION`.
  9. Evitar duplicar personas, usuarios, relaciones familiares, expedientes, matrículas y cargos cuando se reintente una operación.
  10. Crear los cargos de matrícula y otros conceptos obligatorios únicamente conforme a la configuración institucional vigente en `OfertaAcademica` / `ConfiguracionFinanciera`, evitando importes predeterminados arbitrarios.
  11. Registrar el estado de la conversión y sus resultados para distinguir una operación completada de otra pendiente o fallida.
  12. Implementar un mecanismo de recuperación y compensación que permita reanudar o compensar los pasos fallidos en transacciones distribuídas entre microservicios sin duplicar registros.
- **Criterios de Aceptación:**
  - [ ] Una solicitud en estado `Recibida` no puede convertirse.
  - [ ] Una solicitud en estado `En_Revision` no puede convertirse.
  - [ ] Una solicitud en estado `Rechazada` no puede convertirse.
  - [ ] Una solicitud `Admitida` con requisitos obligatorios pendientes no puede convertirse (salvo excepción autorizada configurada).
  - [ ] Una solicitud `Admitida` que cumple todos los requisitos puede convertirse correctamente.
  - [ ] La conversión conserva el identificador de la solicitud original (`solicitudId`).
  - [ ] El expediente y la matrícula contienen los datos académicos correctos.
  - [ ] Los datos del responsable quedan asociados al proceso de vinculación familiar en `RelacionesFamiliares`.
  - [ ] La creación de una relación familiar no concede acceso al portal antes de completar la verificación exigida.
  - [ ] Dos peticiones simultáneas de conversión no producen dos expedientes ni dos matrículas para la misma solicitud (bloqueo por `LockService`).
  - [ ] Repetir una petición completada devuelve el resultado existente o informa que la solicitud ya fue convertida, sin duplicar efectos.
  - [ ] Si falla la creación de un cargo, la operación queda en un estado recuperable y no se presenta como completamente finalizada.
  - [ ] Si no hay plazas disponibles, la conversión se bloquea sin crear una matrícula activa.
  - [ ] Los errores no dejan relaciones familiares, cargos o matrículas huérfanos sin posibilidad de reconciliación.
  - [ ] Los eventos y cambios quedan registrados en `BitacoraTraceability` y `HistorialCambiosEntidad` para reconstruir la secuencia de la operación.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F5-003 | Fuentes: completadas.md -->
### [ ] [TAREA-F5-003] Implementar identificadores únicos, control de concurrencia e idempotencia en admisiones
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P0-04) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.1 y 5.11, Brecha P0-04)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/academic-service/Code.gs` (l. 714-740, 800-860)
- **Dependencias Expuestas:** Hoja `SecuenciasIDs`, `TablaIdempotencia`, `LockService`
- **Descripción del Alcance:**
  1. Implementar el mecanismo atómico `generateInstitutionalId` para solicitudes (`ADM-2026-XXXXX`), expedientes (`EXP-2026-XXXXX`) y matrículas (`MAT-2026-XXXXX`). Se prohíbe el uso de `Date.now()` o `now.getTime()` como mecanismo único.
  2. Proteger las operaciones críticas de creación, cambio de estado y conversión mediante `LockService.getScriptLock(10000)`.
  3. Aplicar validaciones de unicidad de aspirante dentro de la sección protegida por el candado atómico.
  4. Incorporar `checkAndRegisterIdempotencyKey` y `saveIdempotentResult` en `createAdmissionRequest`, `updateAdmissionStatus` y `convertAdmissionToStudent` para evitar duplicaciones por reintentos de red.
  5. Definir el comportamiento ante claves de idempotencia repetidas: si los datos coinciden, retornar el resultado previo almacenado; si los datos difieren, rechazar con error `IDEMPOTENCY_CONFLICT`.
  6. Validar duplicados potenciales de aspirantes mediante DNI/Identificación, fecha de nacimiento y correo del responsable. No fusionar automáticamente personas basándose únicamente en nombres coincidentes.
  7. Implementar rollback/reversión si la persistencia falla a mitad de la operación para evitar registros incompletos.
  8. Registrar conflictos de concurrencia y reintentos en `logStructuredEvent` sin exponer datos personales sensibles.
- **Criterios de Aceptación:**
  - [ ] Las solicitudes simultáneas reciben identificadores atómicos distintos y secuenciales.
  - [ ] La repetición de una operación con la misma clave de idempotencia no crea registros adicionales.
  - [ ] La reutilización de una clave de idempotencia con datos incompatibles se rechaza.
  - [ ] Los duplicados potenciales por DNI o Email se identifican antes de crear una nueva solicitud.
  - [ ] Los errores de persistencia no dejan solicitudes que aparenten estar completas.
  - [ ] Las pruebas concurrentes no producen identificadores repetidos ni matrículas duplicadas.
  - [ ] El mecanismo no depende exclusivamente de la precisión temporal del reloj del servidor.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F5-004 | Fuentes: completadas.md -->
### [ ] [TAREA-F5-004] Construir el formulario público de admisión y conectarlo con el backend
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P0-01) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.1, Brecha P0-01)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `admision.html` (Nuevo), `js/student.js`, `js/auth.js`, `backend/academic-service/Code.gs` (l. 714)
- **Dependencias Expuestas:** Endpoint `createAdmissionRequest`, `PUBLIC_ACTIONS`, `js/ui-common.js`
- **Descripción del Alcance:**
  1. Diseñar e implementar la interfaz pública `admision.html` accesible desde dispositivos móviles y computadoras.
  2. Permitir seleccionar el año lectivo, grado solicitado y la oferta académica disponible consultada dinámicamente desde `getAcademicOffers`.
  3. Recopilar datos personales del aspirante (nombres, apellidos, DNI/Identificación, fecha de nacimiento), datos de contacto y datos completos del responsable (nombre, teléfono, email, parentesco).
  4. Mostrar dinámicamente los requisitos documentales correspondientes al grado o programa seleccionado.
  5. Validar campos obligatorios, formatos de teléfono (Honduras `+504`), email válido, DNI (13 dígitos) y consistencia tanto en el cliente como en el servidor.
  6. Mostrar errores junto a los campos afectados y conservar los datos válidos tras un fallo.
  7. Informar si existe una solicitud potencialmente duplicada sin revelar datos personales de terceros.
  8. Invocación limpia de `createAdmissionRequest` en `ACADEMIC` y presentación del modal de confirmación con el código de seguimiento `solicitudId`.
  9. Mostrar un panel de consulta de estado por número de seguimiento e identificación para aspirantes sin cuenta de usuario.
  10. Incluir aviso de privacidad ARCO y consentimiento informado antes de recopilar datos de menores.
  11. Diferenciar explícitamente el envío de la solicitud de su aprobación institucional.
  12. Soportar reintentos limpios ante fallos de red sin duplicar solicitudes.
- **Criterios de Aceptación:**
  - [ ] Una familia puede completar y enviar una solicitud válida desde un dispositivo móvil o de escritorio.
  - [ ] Los datos ingresados llegan al backend y se conservan correctamente en `SolicitudesAdmision`.
  - [ ] Una solicitud inválida no se registra como completa.
  - [ ] Un error del servidor no produce un mensaje falso de éxito en la pantalla.
  - [ ] Una solicitud enviada devuelve e informa un identificador de seguimiento único (`solicitudId`).
  - [ ] El usuario puede corregir errores de validación sin volver a introducir todos los datos.
  - [ ] Los intentos duplicados se detectan y notifican adecuadamente.
  - [ ] La interfaz impide seleccionar grados u ofertas no disponibles en la institución.
  - [ ] La pantalla funciona mediante teclado y cumple WCAG 2.2 AA.
  - [ ] No se exponen datos de otros aspirantes en mensajes de error o validación.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F5-009 | Fuentes: completadas.md -->
### [ ] [TAREA-F5-009] Corregir la vinculación familiar y establecer permisos individuales por relación
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P0-02) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.7, Brecha P0-02)
- **Severidad/Clasificación:** Crítico

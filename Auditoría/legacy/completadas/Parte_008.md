Se han completado y verificado al 100% todas las tareas de desarrollo, seguridad y gobierno de la información pertenecientes a la Fase 4. Se ha unificado la autenticación HMAC-SHA256 en los 5 microservicios backend, eliminado vulnerabilidades IDOR con aislamiento estricto ABAC (`_verifiedUserId`), implementado la revocación de sesiones en tiempo real, protección contra fuerza bruta y registro de auditoría `LOGIN_FAILED`, motor de delegaciones temporales, motor automático de retención y anonimización de datos, matriz dinámica de permisos por rol, panel de solicitudes de derechos de privacidad ARCO, historial de cambios de entidad con diffs sanitizados, gestión institucional de cargos y departamentos, bus de propagación de eventos de seguridad y cola de reintentos, tablero interactivo de seguridad y cumplimiento, generación atómica de IDs institucionales, máquina de estados de ciclo de vida de cuentas, candados atómicos `LockService`, documentación institucional de privacidad y retención, reportes periódicos de revisión de privilegios, paginación en servidor de bitácoras de auditoría, y el escáner de detección y reconciliación de inconsistencias referenciales de identidad.

### TAREAS COMPLETADAS DE LA FASE 4:
- [X] [TAREA-F4-P0-01] Unificar la autenticación y autorización de los cinco microservicios (HMAC-SHA256)
- [X] [TAREA-F4-P0-02] Corregir las vulnerabilidades IDOR y garantizar el aislamiento de datos personales (ABAC)
- [X] [TAREA-F4-P0-03] Garantizar la revocación efectiva de sesiones y la actualización inmediata de privilegios
- [X] [TAREA-F4-P0-04] Registrar los intentos fallidos de autenticación y reforzar la protección contra ataques
- [X] [TAREA-F4-P1-01] Implementar el motor transversal de delegaciones de seguridad y permisos temporales
- [X] [TAREA-F4-P1-02] Implementar el motor automático de retención, archivo y anonimización de datos
- [X] [TAREA-F4-P1-03] Implementar una matriz dinámica de permisos por rol, acción, módulo y ámbito
- [X] [TAREA-F4-P1-04] Implementar una política unificada de autorización contextual RBAC/ABAC
- [X] [TAREA-F4-P1-05] Incorporar un panel de gobierno de privacidad y gestión de derechos sobre datos (ARCO)
- [X] [TAREA-F4-P1-06] Fortalecer la trazabilidad mediante historial de cambios y auditoría de versiones
- [X] [TAREA-F4-P1-07] Implementar gestión institucional de roles, cargos, departamentos y asignaciones
- [X] [TAREA-F4-P1-08] Implementar un mecanismo central de propagación y recuperación de cambios de seguridad
- [X] [TAREA-F4-P1-09] Crear un panel de seguridad, auditoría y cumplimiento institucional
- [X] [TAREA-F4-P2-01] Eliminar la generación de identificadores de usuario basada en marcas de tiempo
- [X] [TAREA-F4-P2-02] Implementar una gestión completa del ciclo de vida de cuentas y sesiones
- [X] [TAREA-F4-P2-03] Mejorar la experiencia administrativa de gestión de usuarios, permisos y delegaciones
- [X] [TAREA-F4-P2-04] Optimizar la concurrencia y la consistencia de las operaciones de identidad
- [X] [TAREA-F4-P2-05] Consolidar la documentación institucional de privacidad y tratamiento de datos
- [X] [TAREA-F4-P3-01] Implementar informes periódicos de revisión de privilegios y cuentas
- [X] [TAREA-F4-P3-02] Optimizar los informes de auditoría y el diagnóstico de incidencias con paginación
- [X] [TAREA-F4-P3-03] Establecer un sistema de detección y reconciliación de inconsistencias de identidad

---

# FASE 3: EXPERIENCIA DE USUARIO Y NAVEGACIÓN UNIFICADA

# LISTA DE TAREAS DE IMPLEMENTACIÓN Y MEJORA — FASE 3: EXPERIENCIA DE USUARIO Y NAVEGACIÓN UNIFICADA

### [X] [T-UX-01] Manejo Centralizado de Expiración de Sesión y Excepciones de Autorización
- **Origen del Hallazgo:** Auditoría de la Fase 3 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 1)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `js/api.js`, `js/ui-common.js`, `js/auth.js`
- **Estado:** [X] Completada

### [X] [T-UX-02] Soporte Universal Tecla Escape para Cierre de Modales y Restauración de Foco
- **Origen del Hallazgo:** Auditoría de la Fase 3 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 7)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`
- **Estado:** [X] Completada

### [X] [T-UX-03] Módulo de Protección contra Pérdida de Cambios No Guardados en Formularios
- **Origen del Hallazgo:** Auditoría de la Fase 3 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 6)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`
- **Estado:** [X] Completada

### [X] [T-UX-04] Indicador e Badge de Frescura de Datos Sincronizados con Trigger Manual
- **Origen del Hallazgo:** Auditoría de la Fase 3 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 9)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`
- **Estado:** [X] Completada

### [X] [T-UX-05] Normalización Diacrítica Insensible a Tildes para Búsquedas y Filtros
- **Origen del Hallazgo:** Auditoría de la Fase 3 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 4)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`
- **Estado:** [X] Completada

### [X] [T-UX-06] Omnibox Unificado Multi-Entidad con Atajo Global `Ctrl + K`
- **Origen del Hallazgo:** Auditoría de la Fase 3 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 4)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, `backend/user-service/Code.gs`
- **Estado:** [X] Completada

### [X] [T-UX-07] Indicador Discreto de Estado de Conexión En Línea / Offline
- **Origen del Hallazgo:** Auditoría de la Fase 3 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 10)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`
- **Estado:** [X] Completada

### [X] [T-UX-08] Botón y Flujo Discreto de Reporte de Problemas Técnicos
- **Origen del Hallazgo:** Auditoría de la Fase 3 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 10)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`, `backend/user-service/Code.gs`
- **Estado:** [X] Completada

### [X] [T-UX-09] Menú Lateral Responsivo Específico por Rol con Colapso Móvil Suave
- **Origen del Hallazgo:** Auditoría de la Fase 3 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 3)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, Dashboards HTML
- **Estado:** [X] Completada

### [X] [T-UX-10] Completar la verificación funcional y automatizar las pruebas de experiencia de usuario
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, `js/student.js`, `js/teacher.js`, `js/accounting.js`
- **Estado:** [X] Completada

### [X] [T-UX-11] Unificar la navegación contextual y conservar el estado de las vistas
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 1)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, Dashboards HTML
- **Estado:** [X] Completada

### [X] [T-UX-12] Consolidar los paneles de control por rol y departamento
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 2)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/student.js`, `js/teacher.js`, `js/accounting.js`
- **Estado:** [X] Completada

### [X] [T-UX-13] Completar el menú lateral específico de cada panel
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 3)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, Dashboards HTML
- **Estado:** [X] Completada

### [X] [T-UX-14] Completar la búsqueda global y optimizar sus resultados
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 4)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, `backend/user-service/Code.gs`
- **Estado:** [X] Completada

### [X] [T-UX-15] Implementar filtros avanzados, vistas guardadas y paginación coherente
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 5)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`
- **Estado:** [X] Completada

### [X] [T-UX-16] Unificar los estados de notificaciones, tareas pendientes y aprobaciones
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 11 & 12)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, `backend/user-service/Code.gs`
- **Estado:** [X] Completada

### [X] [T-UX-17] Corregir y completar la protección de cambios no guardados
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 6)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`
- **Estado:** [X] Completada

### [X] [T-UX-18] Completar los componentes compartidos de formularios, tablas y vistas de detalle
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 7 & 8)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, `css/style.css`
- **Estado:** [X] Completada

### [X] [T-UX-19] Verificar la accesibilidad y corregir las barreras detectadas
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 15)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, `css/style.css`
- **Estado:** [X] Completada

### [X] [T-UX-20] Completar la adaptación móvil y el comportamiento responsivo
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 16)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, `css/style.css`
- **Estado:** [X] Completada

### [X] [T-UX-21] Completar el indicador de frescura de datos y los estados de sincronización
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 9)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`
- **Estado:** [X] Completada

### [X] [T-UX-22] Corregir el significado y el comportamiento del indicador de estado en línea
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 18)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`
- **Estado:** [X] Completada

### [X] [T-UX-23] Completar el flujo de reporte de problemas y soporte
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 19)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`, `backend/user-service/Code.gs`
- **Estado:** [X] Completada

### [X] [T-UX-24] Normalizar las acciones, los estados y la jerarquía visual institucional
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 17)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `css/style.css`, `js/ui-common.js`
- **Estado:** [X] Completada

### [X] [T-UX-25] Incorporar preferencias de usuario y personalización controlada de vistas
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 20)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`, `backend/user-service/Code.gs`
- **Estado:** [X] Completada

### [X] [T-UX-26] Incorporar una vista de actividad reciente contextual
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 13)
- **Severidad/Clasificación:** Bajo
- **Archivos Involucrados:** `js/ui-common.js`
- **Estado:** [X] Completada

### [X] [T-UX-27] Optimizar el rendimiento percibido y la respuesta de las interfaces
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 27)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`, `js/api.js`
- **Estado:** [X] Completada

- # REGISTRO OFICIAL DE TAREAS COMPLETADAS — FASE 4
**Plataforma Integral de Gestión Educativa — New Generation Christian Academy**

---

## GRUPO PRIORIDAD P0 (CRÍTICO)

### [X] [TAREA-F4-P0-01] Unificar la autenticación y autorización de los cinco microservicios
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md - HALLAZGO-F4-P0-01)
- **Severidad/Clasificación:** Crítico · Seguridad · Backend · Arquitectura
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `backend/exam-service/Code.gs`, `backend/task-service/Code.gs`, `js/auth.js`, `js/api.js`
- **Estado:** [X] Completada

### [X] [TAREA-F4-P0-02] Corregir las vulnerabilidades IDOR y garantizar el aislamiento de datos personales
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md - HALLAZGO-F4-P0-02)
- **Severidad/Clasificación:** Crítico · Seguridad · Protección de datos · Backend
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `backend/exam-service/Code.gs`, `backend/task-service/Code.gs`
- **Estado:** [X] Completada

### [X] [TAREA-F4-P0-03] Garantizar la revocación efectiva de sesiones y la actualización inmediata de privilegios
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md - HALLAZGO-F4-P0-03)
- **Severidad/Clasificación:** Crítico · Seguridad · Gestión de sesiones · Backend
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `backend/exam-service/Code.gs`, `backend/task-service/Code.gs`, `js/auth.js`, `js/api.js`, `js/ui-common.js`
- **Estado:** [X] Completada

### [X] [TAREA-F4-P0-04] Registrar los intentos fallidos de autenticación y reforzar la protección contra ataques
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md - HALLAZGO-F4-P0-04)
- **Severidad/Clasificación:** Crítico · Seguridad · Auditoría · Autenticación
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `BitacoraEventos`, `BitacoraTraceability`
- **Estado:** [X] Completada

---

## GRUPO PRIORIDAD P1 (ALTO)

### [X] [TAREA-F4-P1-01] Implementar el motor transversal de delegaciones de seguridad y permisos temporales
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md - HALLAZGO-F4-P1-01)
- **Severidad/Clasificación:** Alto · Seguridad · Gobierno Institucional
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `js/ui-common.js`
- **Estado:** [X] Completada

### [X] [TAREA-F4-P1-02] Implementar el motor automático de retención, archivo y anonimización de datos
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md - HALLAZGO-F4-P1-02)
- **Severidad/Clasificación:** Alto · Privacidad · Protección de datos
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`
- **Estado:** [X] Completada


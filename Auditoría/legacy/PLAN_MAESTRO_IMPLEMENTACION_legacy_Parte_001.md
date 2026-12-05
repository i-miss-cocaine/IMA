<!-- Plan Maestro original; parte 001/071; offsets Unicode [0,16845); contenido original contiguo. -->

# PLAN MAESTRO DE IMPLEMENTACIÓN — IMA

> **Referencia normativa obligatoria:** antes de modificar este plan o cualquier archivo del repositorio, leer `Normas_Desarollo.md`. Este plan organiza tareas, dependencias y estados; no define una normativa operativa paralela. Las reglas de desarrollo y gobierno se consultan exclusivamente en el archivo maestro.


**Versión:** 1.7 — ciclo 3 y arquitectura de servicios por rol
**Fecha:** 2026-12-04
**Repositorio:** `i-miss-cocaine/IMA`
**Rama de trabajo:** `NG_beta_0.0.0.1_work`
**Estado:** Implementación continua; TASK-104 / F33-10/F33-11 cerrada en código/contratos CI (C3.034); BETA-FUNC-169 pendiente para deployments reales. TASK-103 conserva BETA-FUNC-168 pendiente; TASK-102 conserva BETA-FUNC-166 pendiente; TASK-139 cerrada en C3.032. TASK-105/F34-TASK01 y TASK-106/F34-Task04 completadas en código/CI (BETA-FUNC-103/100/104 pendientes). TASK-107 / F34-Task03 completada en código/CI en C3.035; BETA-FUNC-170 pendiente para Apps Script/Sheets/Drive reales. TASK-141 / F40-12 cerrada en código/CI en C3.036; BETA-FUNC-171 pendiente para Apps Script/Sheets/Drive reales. TASK-153 / F41-08 (P0, PM-01, orden 1) continúa en ejecución; los subalcances de comunicados, notificaciones unificadas y búsqueda interdepartamental quedaron verificados en código/CI (C3.037); el inventario institucional (ubicaciones, Kardex, valoración, conteos, movimientos, transferencias y reposición) quedó cerrado en código/CI (C3.039). BETA-FUNC-172 sigue pendiente para validación real de comunicados/noticias, sin bloquear el cierre de código/CI del inventario. Próximo subalcance: auditar getNews, getIdempotencyPayloadSignature y duplicados del flujo de justificaciones de ausencia. El rol Auditor permanece sin acceso hasta completar su prerrequisito.
**Línea base operativa Ciclo 3:** todas las tareas conservadas en los siete backlogs y en el Plan Maestro inician en `Pendiente`; no se elimina, resume ni sustituye ningún requisito técnico, criterio, dependencia ni identificador de tarea.
**Checkpoint de origen:** C3.001 (base histórica del ciclo 3).
**Checkpoint de planificación:** C3.039.
**Ciclo operativo vigente:** 3 — implementación continua; TASK-047 cerrada en alcance local/contractual (C3.013); TASK-004 cerrada en C3.015 con verificación de código aprobada en runner aislado; integración USER Apps Script/Sheets Pendiente beta. TASK-505 completada en C3.016 en alcance de código/CI tras recuperar y satisfacer AUD-NG-225/TAREA-F4-P1-07. Su integración USER Apps Script/Sheets y dashboard desplegado queda Pendiente beta. F16-TASK01 conserva trazabilidad de origen y no se ejecuta en paralelo. TASK-068 cerrada en C3.017 en alcance de código/CI; el transporte entre deployments, la importación con fuentes reales y la persistencia en Sheets quedan Pendiente beta. TASK-153 / F41-Task03 cerrada en C3.018 en alcance de código/CI; TASK-154 / F41-Task02 cerrada en C3.019 en alcance de código/CI; la validación real Apps Script/Sheets de TASK-154 queda Pendiente beta. TASK-155 / F41-Task01 cerrada en C3.020 en alcance de código/CI; su validación real Apps Script/Sheets queda Pendiente beta. TASK-087 / F30-Task05 queda cerrada en C3.021 en alcance de código/CI; beta Apps Script/Sheets/Drive pendiente. TASK-132 / F39-Task01 queda cerrada en C3.022 en alcance de código/CI; beta Apps Script/Sheets pendiente. TASK-133 / F39-Task03 y TASK-134 / F39-Task02 cerradas en código/CI en C3.024; BETA-FUNC-162 y BETA-FUNC-163 permanecen pendientes. TASK-144 / F40-02 cerrada en C3.025 en alcance de código/CI para documentos laborales y escolares; despacho, catálogo central y permisos por operación verificados hasta HEAD 11e33219; BETA-FUNC-164 permanece pendiente. TASK-142 / F40-01 cerrada en C3.026 en código/CI hasta HEAD c0129d30; BETA-FUNC-165 permanece pendiente para Apps Script/Drive/Sheets reales. TASK-106 reconciliada y cerrada en C3.027 con criterios marcados completos en el registro histórico y evidencia vigente; BETA-FUNC-104 sigue pendiente. TASK-102 / F33-01/F33-03 cerrada en C3.028 en alcance de código/CI: modalidades, PDF vacío, logotipo/fallback, advertencia legal versionada, controles de rol y recepción física con integridad, lock e idempotencia; BETA-FUNC-166 pendiente de Apps Script/Drive/Sheets e impresión real. TASK-102 / F33-01/F33-03 cerrada en C3.028 y endurecida bajo lock en C3.029-C3.030; BETA-FUNC-166 pendiente. TASK-139 / F40-21 queda cerrada definitivamente en C3.032, tras trasladar la matriz institucional a dashboard-direccion.html y mantener la consola Desarrollador en diagnóstico de solo lectura; BETA-FUNC-167 permanece pendiente para Apps Script/Sheets/Drive reales. La dimensión departamental se resolvió con ResourceOwnership/assertRecordOwnership en USER y sus consumidores ACADEMIC/ACCOUNTING; TASK-153 conserva sus límites globales pendientes sin bloquear este alcance. TASK-103 / F33-04 queda cerrada en código/contratos CI en C3.033; BETA-FUNC-168 sigue pendiente para Apps Script/Sheets/Drive reales y aceptación con dos dispositivos/sesiones. TASK-104 / F33-10/F33-11 queda cerrada en código/CI en C3.034; BETA-FUNC-169 permanece pendiente. TASK-105/F34-TASK01 y TASK-106/F34-Task04 están completadas en código/CI; sus BETA-FUNC-103/100/104 siguen pendientes. TASK-107 / F34-Task03 cerrada en código/CI en C3.035; BETA-FUNC-170 pendiente para Apps Script/Sheets/Drive reales. TASK-141 / F40-12 cerrada en C3.036 en código/CI; BETA-FUNC-171 pendiente. Siguiente tarea elegible: TASK-153 / F41-08, PM-01/P0/orden 1; continuar con getNews, getIdempotencyPayloadSignature y la ausencia de duplicados del flujo de justificaciones, sin reabrir los subalcances C3.037/C3.039. TASK-135 permanece bloqueada en el alcance que exige TASK-118/F35-ID-Task01: no existe el bloque fuente en la ruta indicada y USER/ACADEMIC mantienen generadores duplicados con dominios ScriptLock distintos; F39-Task04 se clasifica condicional al flujo de importación. Auditor sigue sin acceso hasta completar su tarea independiente de rol/alcance. Backups/restauración integral siguen en TASK-151/152; migración/bitácora en F29-Task11/15; vinculación criptográfica de firmas en TASK-148. El reinicio extraordinario de §10.95 es un antecedente histórico concluido.

---

## 1. Propósito y regla de gobierno

Este documento establece el orden maestro para ejecutar las tareas de los siete backlogs departamentales. El orden no es una simple secuencia por departamento ni por prioridad aislada: se determina por dependencias técnicas, capas de arquitectura, integridad de datos, seguridad, contratos entre servicios y relaciones funcionales del portal.

El plan **ordena la ejecución, pero no reemplaza los requisitos originales**. Cada tarea conserva su ID, descripción, criterios, archivos, prioridad, relaciones y fuentes en su archivo departamental. El anexo de este documento es un índice de planificación por ID, no una versión abreviada del requisito.

La asignación de fase es una propuesta inicial basada en el contenido de cada registro, su familia de ID, componentes y dependencias disponibles. Antes de implementar se confirma únicamente el alcance y las dependencias que afecten al cambio. PM-00 es una fase de inventario y triage, no una puerta universal: las tareas independientes pueden implementarse mientras se resuelven clasificaciones pendientes.


## 1.1 Requisitos transversales del ciclo 3 — IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01

Estos requisitos se aplican a todas las tareas del Plan Maestro. Cada bloque presente en los siete backlogs referencia este apartado. No se eliminan ni sustituyen requisitos técnicos originales.

### A. Login y continuidad de sesión
- El login del portal es el único flujo de autenticación interactiva del usuario. Tras autenticarse, el portal reutiliza el contexto de sesión y rol para las funciones correspondientes.
- Ninguna función debe abrir un segundo login, solicitar al usuario que vuelva a autorizarse ni repetir validaciones completas de sesión durante cada subpaso de una operación.
- Los servicios Apps Script no deben iniciar flujos de autorización interactiva ni pedir al usuario una segunda verificación de sesión. El portal reutiliza el contexto establecido en login.
- Los permisos y ámbitos funcionales siguen siendo obligatorios; no se deben confiar roles, IDs o ámbitos editables por el cliente.
- No introducir controles redundantes ni validaciones que no cambien el resultado de la operación.

### B. Servicios Apps Script por puesto/rol
- Cada servicio individual tendrá proyecto/despliegue Apps Script, Spreadsheet y carpeta Drive propios, alojados en la cuenta Google institucional correspondiente.
- Cada servicio se despliega desde su cuenta institucional. Su URL, cuenta propietaria, proyecto, Spreadsheet, carpeta Drive, dominio de datos, rol/puesto y estado se registran en el servicio maestro.
- El servicio maestro podrá enrutar servicios en cuentas distintas sin exigir que su operador sea propietario de dichas cuentas.
- No se agregan Script Properties, propiedades de comandos, claves secretas, tokens personalizados ni credenciales compartidas para comunicación interservicio. Los despliegues deben ser simples de crear, configurar, actualizar y mantener mediante los pasos ordinarios de Apps Script.
- No introducir prompts de autorización ni verificaciones de sesión repetidas. La compatibilidad entre cuentas, modo de ejecución y restricciones de acceso se verificará con la configuración real de Apps Script; no se convertirán endpoints en públicos ni se introducirán secretos no autorizados si las condiciones no coexisten.

### C. Modalidades de servicio
- **Individual:** cada profesor, coordinador de área, secretaria y contador tendrá servicio, cuenta Google, proyecto/despliegue, Spreadsheet y carpeta Drive propios.
- **Compartido Padres/Estudiantes:** ambos roles usarán la misma cuenta institucional, servicio, despliegue, Spreadsheet y carpeta Drive.
- **Compartido utilitario:** Tienda, Cafetería y Transporte podrán compartir servicio/despliegue, cuenta, Spreadsheet y carpeta Drive.
- El panel de Desarrollador permitirá crear puestos a partir de los roles existentes y registrar el servicio, URL, modalidad individual/compartida, cuenta institucional, Spreadsheet y carpeta Drive; el alta no requerirá modificar código fuente ni copiar secretos entre proyectos.

### D. Acceso por rol y privacidad académica
- Secretaría, Dirección, Coordinación y Administrador podrán acceder a información de otros roles conforme a sus facultades y ámbitos configurados.
- **Desarrollador no es Administrador.** Desarrollador administra el plano técnico y el registro de servicios; no recibe automáticamente permisos institucionales ni acceso irrestricto a expedientes.
- Los docentes solo consultan notas, calificaciones y resultados de estudiantes de sus clases, grados/secciones, asignaturas y períodos asignados.
- Los estudiantes solo consultan sus propias notas, calificaciones y métricas, y suben/consultan sus propias tareas; no ven datos de compañeros.
- Padres/tutores solo consultan calificaciones, métricas y notas de sus hijos o estudiantes encargados y autorizados; no acceden a información de otros estudiantes.
- Notas, calificaciones, resultados de exámenes, jornalizaciones, sílabos, planes de clase, guías y exámenes respetan esos ámbitos.

### E. Aplicación a tareas y verificación
- Revisar estos requisitos en toda tarea que toque login, roles, dashboards, Apps Script, registro de servicios, datos académicos, archivos, notas o reportes.
- Las pruebas que requieren despliegues/cuentas institucionales se registran en `beta_test.txt`; las pruebas locales de lógica, contratos, privacidad por fixtures y concurrencia reproducible siguen siendo obligatorias.
- La combinación de despliegues no públicos, comunicación entre cuentas, ausencia de prompts y ausencia de secretos se verifica técnicamente; no se presume resuelta ni se sustituye por un endpoint público.

## 2. Inventario estudiado

Se analizaron los siete archivos departamentales completos y sus 1.347 bloques de tarea (incluida la tarea final AUD-NG-254). Los encabezados tienen 1.346 IDs únicos, sin duplicados entre los siete destinos.

| Departamento | Archivo | Tareas |
|---|---|---:|
| Dirección | `pendientes/Dirección/Pendientes.md` | 145 |
| Secretaría | `pendientes/Secretaria/Pendientes.md` | 194 |
| Contabilidad | `pendientes/Contabilidad/Pendientes.md` | 184 |
| Docente | `pendientes/Docente/Pendientes.md` | 129 |
| Estudiante | `pendientes/Estudiante/Pendientes.md` | 7 |
| Padre | `pendientes/Padre/Pendientes.md` | 13 |
| Otros | `pendientes/Otros/Pendientes.md` | 675 |
| **Total** | | **1.347** |

Se identificaron **39 familias/series de identificadores**, **830 registros con una sección de dependencias identificable** y **198 tareas con un campo explícito «Orden de Ejecución»**. Los órdenes explícitos se conservan como secuencias locales de su iniciativa (por ejemplo, una secuencia F29 o F31); no se interpretan como un orden global entre iniciativas distintas.

### 2.1 Inventario por familia de identificador

| Familia/serie de ID | Cantidad |
|---|---:|
| TASK | 627 |
| AUD-NG | 185 |
| TAREA-F6 | 40 |
| F8 | 27 |
| T-UX | 27 |
| TAREA-F7 | 25 |
| TAREA-F4 | 21 |
| TAREA-F5 | 20 |
| TAREA | 20 |
| FASE | 19 |
| F29 | 18 |
| F10 | 18 |
| F11 | 18 |
| F19 | 17 |
| F40 | 16 |
| F21 | 15 |
| F23 | 15 |
| F30 | 15 |
| F31 | 14 |
| F20 | 14 |
| F9 | 14 |
| F16 | 13 |
| F32 | 13 |
| F35 | 12 |
| F18 | 12 |
| F17 | 11 |
| F24 | 11 |
| F39 | 10 |
| F22 | 10 |
| F33 | 10 |
| F25 | 8 |
| F34 | 8 |
| F37 | 8 |
| F38 | 8 |
| F41 | 8 |
| F26 | 6 |
| F27 | 5 |
| F28 | 5 |
| AUDIT-CR | 4 |

### 2.2 Distribución inicial por fase

| Fase | Tareas asignadas |
|---|---:|
| PM-00 — Inventario y triage de dependencias | 35 |
| PM-01 — Identidad, seguridad y gobierno de acceso | 130 |
| PM-02 — Arquitectura, datos, contratos y persistencia | 88 |
| PM-03 — Integración interservicio, eventos y workflows | 89 |
| PM-04 — Migración, importación y preservación de datos | 115 |
| PM-05 — Servicios funcionales por área institucional | 323 |
| PM-06 — Documentos, formularios, firmas y trámites | 286 |
| PM-07 — Portales, experiencia, paneles y analítica | 147 |
| PM-08 — Pruebas integrales, resiliencia y observabilidad | 130 |
| PM-09 — Piloto, cutover y retiro controlado de legado | 3 |

### 2.3 Distribución por departamento y fase

| Departamento | PM-00 | PM-01 | PM-02 | PM-03 | PM-04 | PM-05 | PM-06 | PM-07 | PM-08 | PM-09 | Total |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Dirección | 1 | 13 | 7 | 12 | 10 | 32 | 33 | 22 | 13 | 2 | 145 |
| Secretaría | 1 | 12 | 0 | 12 | 23 | 34 | 93 | 10 | 9 | 0 | 194 |
| Contabilidad | 3 | 8 | 8 | 11 | 11 | 86 | 34 | 13 | 10 | 0 | 184 |
| Docente | 2 | 10 | 2 | 3 | 8 | 75 | 14 | 8 | 7 | 0 | 129 |
| Estudiante | 0 | 0 | 0 | 0 | 0 | 1 | 2 | 4 | 0 | 0 | 7 |
| Padre | 0 | 2 | 0 | 2 | 0 | 8 | 1 | 0 | 0 | 0 | 13 |
| Otros | 28 | 85 | 71 | 49 | 63 | 87 | 109 | 90 | 91 | 1 | 674 |

**PM-00:** 35 registros requieren triage manual. Incluye encabezados de agrupación sin requisitos propios, ampliaciones que deben incorporarse a la tarea madre y tareas con dependencia/área insuficientemente definida. No se implementan como unidades independientes hasta resolver su relación.

## 3. Orden global de capas y dependencias

La regla general es avanzar de las capas de menor nivel hacia las superiores:

1. **Identidad y seguridad:** autenticación verificable, claims, sesión, roles, permisos efectivos, ámbitos institucionales/departamentales, propiedad de datos y privacidad.
2. **Arquitectura y modelo de datos:** inventario real del repositorio, catálogo canónico, IDs estables, esquemas, fuente única de verdad, reglas de integridad, configuración y persistencia.
3. **Contratos e integración:** APIs verificables, adaptadores, autorización interservicio, idempotencia, transacciones, eventos, colas, notificaciones y workflows.
4. **Datos y migración:** inventario de fuentes, mapeo, validación, staging, conciliación, carga controlada, pruebas de integridad y aceptación por departamento.
5. **Servicios funcionales:** procesos escolares, recursos humanos, finanzas y servicios complementarios, sobre las capas anteriores.
6. **Documentos y trámites:** plantillas, formularios, generación PDF, almacenamiento protegido, firmas, acuses, conservación y archivo.
7. **Portales y experiencia:** dashboards y vistas por rol, navegación, filtros, preferencias, ayuda y analítica, consumiendo contratos ya estables.
8. **Calidad integral y resiliencia:** pruebas conductuales, integración, E2E, concurrencia, recuperación, rendimiento, observabilidad y regresión.
9. **Transición productiva:** pilotos, aprobaciones, cutover, sincronización final, operación supervisada y retiro controlado de legado.

### 3.1 Grafo maestro de precedencias


# Plan Maestro IMA — Ciclo 4, parte activa 052
**Tarea matriz:** C4-003 · **Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.

## Reconciliación de tareas de arquitectura, rendimiento e interoperabilidad — Otros 091–103

### Seguridad, permisos y cuentas
- **TAREA-01:** requisito paraguas de seguridad de cinco servicios; criterios se distribuyen entre TASK-636 (identidad/ownership/bypasses), TASK-501 (matriz rol/módulo/acción/ámbito) y TASK-502 (ABAC contextual). No crear una segunda capa ni fusionar los tres.
- **TAREA-F4-P1-03:** origen/alias conceptual de TASK-501 (matriz dinámica).
- **TAREA-F4-P1-04:** origen/alias conceptual de TASK-502 (RBAC/ABAC contextual).
- **TAREA-F4-P1-08:** mecanismo de propagación/revocación de cambios de seguridad; se relaciona con AUD-NG-005/AUD-NG-160, no es una segunda matriz.
- **TAREA-F4-P1-09:** panel de seguridad/auditoría; se relaciona con TASK-507, sin duplicar la matriz backend.
- **TAREA-05:** arquitectura departamental/cuentas; criterios se distribuyen entre TAREA-F6-004/029, TAREA-F6-008/033, TASK-048, TAREA-F6-014/039 y TASK-399. No es un único microservicio nuevo.
- **TAREA-06:** carpetas y permisos documentales; se relaciona con TASK-212/340/444, TASK-153, TASK-458 y F34-TASK04.
- **TAREA-F4-P1-06:** historial de cambios/versiones; relacionado con F23-TASK14, AUD-NG-224 y TASK-278, no un segundo motor de auditoría.
- **TAREA-15:** supervisión institucional; su alcance se integra en TAREA-F6-009/034 y TASK-399.
- **TAREA-16:** pruebas de carga/concurrencia/integridad; se relaciona con TAREA-F6-015/040 y TASK-473.

### Salud, rendimiento y consistencia
- **TASK-399 / TAREA-F6-009:** mismo entregable de health/diagnóstico de microservicios. Se conserva TAREA-F6-009 como canónico (P1) y TASK-399 como alias ampliado (P2). El alias añade pruebas multicuenta, distinción caída/HMAC, permisos de Spreadsheet, notificación de caída y chequeo tras despliegue/rotación.
- **TASK-400:** no es duplicado de TAREA-F6-015: su foco principal incluye frescura de caché IndexedDB/fallback `fetchApi` (TTL, versión, estados fresh/stale/loading/error y reconciliación). Relacionado con TASK-234 y TAREA-F6-015; conservar por dominio.
- **TASK-410:** API de consulta/exportación estructurada de indicadores; relacionada con TASK-053 y TASK-237, pero mantiene contrato semántico de indicadores.
- **TASK-413:** arquitectura común de conectores externos; relacionada con TASK-056 (catálogo) y TAREA-F6-008, sin confundir conectores externos con microservicios internos.
- **TASK-414:** optimización de E/S por lotes y cuotas; relacionada con TASK-265/TASK-246/TAREA-F6-015, pero conserva optimización de lecturas/escrituras y validación post-write.
- **TASK-416:** versionado/compatibilidad de perfiles, plantillas y contratos; relacionado con TASK-322 y TAREA-F6-013/038.
- **TASK-418:** contratos API de integraciones; relacionado con TASK-048/TAREA-F6-008/TAREA-F6-014, no duplicado de colas.
- **TASK-428:** compresión de imágenes, miniaturas y lazy loading; tarea independiente de rendimiento visual. Prohibir compresión destructiva de PDF/firma/documento probatorio.
- **TASK-473:** pruebas de integración/regresión extendidas; tarea de calidad, no implementación funcional. Debe cubrir RBAC/ABAC, concurrencia, HMAC, colas, reanudación y fuentes.

### Duplicado del mismo ID: TASK-501
La entrada `Otros/Original_legacy/Parte_103.md` repite TASK-501, ya existente en el Plan Maestro activo parte 004. No crear un segundo ID. Incorporar al registro activo los criterios adicionales:
- Evaluar `role + module + action + scope` y denegaciones explícitas; invalidar caché al cambiar reglas.
- Exponer al dashboard capacidades efectivas, no el catálogo completo.
- El mismo rol puede acceder a un módulo/ámbito y ser rechazado en otro.
- Falta de regla, módulo desconocido o error de consulta nunca concede acceso.
- Corregir upsert para que no colisione solo por rol+acción; validar pruebas positivas/negativas en USER/ACADEMIC/ACCOUNTING/TASK/EXAM.

## Fuentes
- Otros/Original_legacy/Parte_091.md: blob `56cff886f4561ac99da177cb06df67be580331fc`.
- Parte_092.md: blob `25fe30662df369866065d54a39dad20b8f01bb3b`.
- Parte_093.md: blob `d387f220b6f70a59ac40b6c57ec46a32ed9a0c9b`.
- Parte_094.md: blob `4813d96299508b449197ac977b856c654a418e88`.
- Parte_095.md: blob `0e3345672cec76b462bf65d4a2fdc3a0a0ebea77`.
- Parte_096.md: blob `b108f0b522b335d7b3e450fed9067a846c806d95`.
- Parte_097.md: blob `5a602aa73b936ce9f8396ed7bfdb1ebe50be1790`.
- Parte_098.md: blob `7d7fca6c00a86970bef46f409a5fa30b7fee0e41`.
- Parte_099.md: blob `476f8171dcf1389f5a7fcba9d197e6db02a711e0`.
- Parte_100.md: blob `c56b40e8c357e4442021e9784aa1367f918d72b5`.
- Parte_101.md: blob `591021297f6b50f5d99d49a0437de32a2ff8a4db`.
- Parte_102.md: blob `d2dfe55aa425760b4c9c1cc831a99c42108f5a0f`.
- Parte_103.md: blob `85dbcf24866ffd86ab5e8926b7c63372b02c154a`.

## Estado
Tareas relacionadas y duplicados de origen se mapearon; TASK-501 requiere consolidación de criterios en su registro activo. No se modificó código ni se ejecutaron pruebas.

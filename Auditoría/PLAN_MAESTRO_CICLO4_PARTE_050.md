# Plan Maestro IMA — Ciclo 4, parte activa 050
**Tarea matriz:** C4-003 · **Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.

## Mapa de cobertura de auditorías Otros — partes 081–090

Esta matriz conserva los IDs AUD/FASE2/T-UX como hallazgos o requisitos de origen y los vincula a entregables activos; no crea implementaciones paralelas ni los marca como cerrados.

### 1. Archivos, firmas, documentos y secretos
| Hallazgos | Mapeo canónico | Requisitos que se conservan |
|---|---|---|
| AUD-NG-055/056/058 | F34-TASK04 + TASK-262 + TASK-153 | Validación binaria/estructural, política común entre servicios, acceso privado por ownership. |
| AUD-NG-059/060 | TASK-148 (aliases TASK-039/F22-TASK02/F40-TASK04/AUD-NG-027) | SHA-256 sobre PDF final real, identidad/rol verificados, documento existente y versión inmutable. |
| AUD-NG-063/084 | TASK-041 + TASK-475 | Secretos de PSC/proveedores fuera de hojas/frontend/logs; rotación, revocación y acceso mínimo. |
| AUD-NG-155 | F34-TASK04 + TASK-262 | Metadatos completos de carga, tamaño/MIME/owner/fecha/hash, ACL privada y verificación antes de uso. |
| AUD-NG-154 | TASK-212/TASK-340/TASK-444 | Jerarquía documental docente, carpetas canónicas Drive, metadatos y permisos de búsqueda. |

### 2. Identidad, permisos, workflows e idempotencia
| Hallazgos | Mapeo canónico | Requisitos que se conservan |
|---|---|---|
| AUD-NG-066/067 | TASK-636/TASK-501/TASK-502 | Decisión solo por actor autenticado, etapa/estado persistido y reglas vigentes del workflow. |
| AUD-NG-069/072 | TASK-265/TASK-316/F34-TASK01 | Claves idempotentes en POST/reintentos; pruebas de concurrencia, autorización e idempotencia. |
| AUD-NG-082/093/094 | TASK-636/TASK-501 | Rechazar roles declarados por cliente; derivar permisos del catálogo y sesión verificada. |
| AUD-NG-106/128 | TASK-502/TASK-636 | Pertenencia del expediente/estudiante y ownership del ticket; no confiar en IDs del payload. |
| FASE2-T01 | TASK-636/TASK-501/TASK-502 | Autorización institucional y vigencia de permisos entre servicios. |
| FASE2-T06 | TAREA-F6-013/TAREA-F6-038 + TASK-265 | Concurrencia/consistencia y operaciones idempotentes entre servicios. |
| T-UX-01 | TASK-636/TASK-153 | Expiración de sesión, excepciones de autorización y mensajes seguros; no exponer datos. |

### 3. Registro de servicios, contratos, eventos y trazabilidad
| Hallazgos | Mapeo canónico | Requisitos que se conservan |
|---|---|---|
| AUD-NG-073/074/076/077/078/091 | TAREA-F6-008/TAREA-F6-033 + TAREA-F6-014/TAREA-F6-039 | Router/catálogo de fuentes real, sin fallback silencioso, permisos/esquema/versiones y endpoints reales. |
| AUD-NG-080/086/088/089/090 | TASK-278 + F23-TASK14 + TAREA-F6-008 | Actor verificado, emisor/receptor/acción/versión, hash de todos los datos probatorios, correcciones serializadas y pruebas HMAC/anti-replay. |
| FASE2-T03 | TAREA-F6-008/TAREA-F6-033 | Contratos API verificables y pruebas automáticas de compatibilidad. |
| FASE2-T08 | TASK-278/F23-TASK14 | Correlación y trazabilidad entre servicios y workflows. |
| FASE2-T13 | TAREA-F6-008/TAREA-F6-033 | Mapa de dependencias y responsabilidad por servicio. |

### 4. Salud, disponibilidad, backups y experiencia
| Hallazgos | Mapeo canónico | Requisitos que se conservan |
|---|---|---|
| AUD-NG-144 | TAREA-F6-009/TAREA-F6-034 | Health checks ping-pong reales, no simulados. |
| AUD-NG-152 | TASK-281/TASK-316 + TAREA-F6-009 | Contrato de disponibilidad y bloqueo de entregas antes de hora habilitada. |
| FASE2-T11 | TAREA-F6-011/TAREA-F6-036 | Backup/restauración/reconciliación verificables. |
| FASE2-T16 | TAREA-F6-009/TAREA-F6-034 | Recuperación y comportamiento de servicios degradados. |
| AUD-NG-100 / T-UX-05 / T-UX-14 | TASK-212/TASK-340/TASK-444 | Búsqueda/filtros visibles, normalización diacrítica y resultados autorizados. |
| T-UX-08/T-UX-23 | ID independiente | Reporte discreto de problemas y flujo de soporte con evidencia; no es auditoría de documentos. |
| T-UX-09 | ID independiente relacionado con UI por rol | Menú lateral responsivo específico por rol, sin conceder permisos. |

### 5. Requisitos de dominio independientes
- AUD-NG-037: autorización de visibilidad y prevención atómica de traslapes en calendario institucional.
- AUD-NG-038: ownership de expediente antes de vincular citas de orientación.
- AUD-NG-039: alertas tempranas calculadas desde datos académicos persistidos y notificaciones verificables.
- AUD-NG-142: transaccionalidad/auditoría de inventario, requisiciones y mantenimiento.
- AUD-NG-143: contrato de noticias, audiencia, vigencia y permisos de Secretaría.
- AUD-NG-147: CRUD real de guías de estudio, filtros de audiencia y acceso.
- AUD-NG-131: endpoint ACCOUNTING real; se relaciona con el registro/health de TAREA-F6-008/009, no se da por resuelto solo por catalogarlo.
- AUD-NG-120: respaldo real y cierre completo de tareas/exámenes; relacionar con TAREA-F6-011/036 y verificar efectos reales.

## Fuentes
- Parte 081: blob `5b57f53d3d48d80867487ae90d80461cc0da99cd`.
- Parte 082: blob `f831b887bb29ae0cba14aefca4d0c917a8b87f80`.
- Parte 083: blob `3c618645f8bd0d3280c849c795d8dd11d1c71377`.
- Parte 084: blob `684610006d349077beddd1c008208c17c1d00873`.
- Parte 085: blob `7a54009a1a2b83e39f79f8dc1f62480790b67052`.
- Parte 086: blob `46cf6f9581f53e56d28a7c108b3601559381402e`.
- Parte 087: blob `ef2f43768afdc3c7ec95442e6be42be70e31136b`.
- Parte 088: blob `230095101291b6056cdde7cc034cbe08697c2b25`.
- Parte 089: blob `6b29c4fc128c1ac4a3f440947b5846ef08d90a6c`.
- Parte 090: blob `ab7e6f48fd70bd88d69fa58017d86bf32e25711d`.

## Estado
La matriz es de cobertura/relación; no cambia estados históricos ni declara pruebas. C4-003 sigue abierta.

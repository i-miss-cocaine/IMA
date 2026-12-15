# Plan Maestro IMA — índice, continuación parte 002

**Desde:** Plan Maestro Ciclo 4, parte 139  
**Último checkpoint:** C4-003-P142

| Parte | Referencia |
|---|---|
| [Parte 139](PLAN_MAESTRO_CICLO4_PARTE_139.md) | TASK-153-RBAC-GLOBAL-MATRIX-001: contrato positivo/negativo de permisos explícitos globales; cierre estático, E2E pendiente |
| [Parte 140](PLAN_MAESTRO_CICLO4_PARTE_140.md) | TASK-153-USER-DIRECTORY-E2E-001: suite doPost USER con dataset departamental, IDOR y ownership duplicado; runtime pendiente |
| [Parte 141](PLAN_MAESTRO_CICLO4_PARTE_141.md) | TASK-153-ACADEMIC-ADMISSION-E2E-001: suite doPost ACADEMIC para admisiones, IDOR, ownership y auditoría; runtime pendiente |
| [Parte 142](PLAN_MAESTRO_CICLO4_PARTE_142.md) | TASK-153-ACCOUNTING-DASHBOARD-E2E-001: suite doPost ACCOUNTING para métricas multi-departamento/tenant; runtime pendiente |
| [Parte 143](PLAN_MAESTRO_CICLO4_PARTE_143.md) | TASK-153-USER-OMNIBOX-E2E-001: suite doPost USER para búsqueda global, permisos y ownership; runtime pendiente |
| [Parte 144](PLAN_MAESTRO_CICLO4_PARTE_144.md) | TASK-153-RBAC-GLOBAL-LEADERBOARD-E2E-001: scope institucional de Administrador y prueba de matriz por doPost; runtime pendiente |

| [Parte 145](PLAN_MAESTRO_CICLO4_PARTE_145.md) | TASK-153-USER-DELEGATION-EXPIRY-LOCK-001: serialización de expiración automática y revocación concurrente |

| [Parte 146](PLAN_MAESTRO_CICLO4_PARTE_146.md) | TASK-153-USER-DELEGATIONS-E2E-001: E2E de permisos explícitos, scope institucional y aislamiento personal de delegaciones |

| [Parte 147](PLAN_MAESTRO_CICLO4_PARTE_147.md) | TASK-153-USER-NOTIFICATION-AUDIT-E2E-001: E2E de permiso y scope institucional en auditoría de notificaciones |

| [Parte 148](PLAN_MAESTRO_CICLO4_PARTE_148.md) | TASK-153-USER-HEALTH-REPORT-E2E-001: E2E de permiso y scope institucional de métricas de salud |

| [Parte 149](PLAN_MAESTRO_CICLO4_PARTE_149.md) | TASK-153-USER-AUDIT-LOG-REPORT-E2E-001: E2E de permisos y scope institucional en bitácoras paginadas |

| [Parte 150](PLAN_MAESTRO_CICLO4_PARTE_150.md) | TASK-153-USER-SECURITY-DASHBOARD-COMPONENT-INTEGRITY-001: integridad de fuentes y métricas parciales del tablero de seguridad |

| [Parte 151](PLAN_MAESTRO_CICLO4_PARTE_151.md) | TASK-153-USER-SECURITY-EVENT-QUEUE-PAGINATION-001: lectura acotada y paginación de cola de eventos de seguridad |

| [Parte 152](PLAN_MAESTRO_CICLO4_PARTE_152.md) | TASK-153-USER-PRIVILEGE-AUDIT-REPORT-BOUNDED-READ-001: consulta acotada y sincronizada de reportes de privilegios |

| [Parte 153](PLAN_MAESTRO_CICLO4_PARTE_153.md) | TASK-153-USER-PRIVILEGE-AUDIT-QUOTA-RETRY-CONSISTENCY-001: alinear reintentos seguros ante fallos de cuota MailApp |

| [Parte 154](PLAN_MAESTRO_CICLO4_PARTE_154.md) | TASK-153-USER-STRUCTURED-LOGS-INSTITUTION-SCOPE-001: exigir scope institucional para consulta de logs estructurados |

| [Parte 155](PLAN_MAESTRO_CICLO4_PARTE_155.md) | TASK-153-USER-TRACEABILITY-LOGS-INSTITUTION-SCOPE-001: proteger consulta de trazabilidad, lectura no mutante y límite 1..200 |

| [Parte 156](PLAN_MAESTRO_CICLO4_PARTE_156.md) | TASK-153-USER-ENTITY-AUDIT-INSTITUTION-SCOPE-001: exigir scope institucional para historial de entidades ajenas |

| [Parte 157](PLAN_MAESTRO_CICLO4_PARTE_157.md) | TASK-153-USER-NOTIFICATION-CONFIG-SECRET-REDACTION-001: autorización, scope institucional y redacción de secretos de proveedores |

| [Parte 158](PLAN_MAESTRO_CICLO4_PARTE_158.md) | TASK-153-USER-NOTIFICATION-CHANNEL-WRITE-AUTH-001: autorización, identidad verificada y lock en configuración de canales |

| [Parte 159](PLAN_MAESTRO_CICLO4_PARTE_159.md) | TASK-153-USER-NOTIFICATION-CHANNEL-TEST-AUTH-001: autorizar y validar pruebas simuladas de canales |

| [Parte 160](PLAN_MAESTRO_CICLO4_PARTE_160.md) | TASK-153-USER-RETENTION-POLICY-READ-SCOPE-001: proteger lectura institucional y evitar mutaciones en GET |

| [Parte 161](PLAN_MAESTRO_CICLO4_PARTE_161.md) | TASK-153-USER-RETENTION-POLICY-WRITE-AUTH-001: proteger escritura y concurrencia de políticas de retención |

| [Parte 162](PLAN_MAESTRO_CICLO4_PARTE_162.md) | TASK-153-USER-RETENTION-MAINTENANCE-AUTH-AND-LOG-COLUMNS-001: proteger mantenimiento destructivo y corregir mapeo de bitácoras |

| [Parte 163](PLAN_MAESTRO_CICLO4_PARTE_163.md) | TASK-153-USER-RETENTION-LEGAL-PRESERVE-ACTION-001: alinear acción PRESERVE_LEGAL con el motor de retención |

| [Parte 164](PLAN_MAESTRO_CICLO4_PARTE_164.md) | TASK-153-USER-INACTIVE-ACCOUNT-ANONYMIZATION-PII-001: corregir anonimización de cuentas inactivas y retirar credenciales/enlaces personales |

| [Parte 165](PLAN_MAESTRO_CICLO4_PARTE_165.md) | TASK-153-USER-SESSION-RETENTION-PERIOD-001: respetar días de retención de registros de revocación |

| [Parte 166](PLAN_MAESTRO_CICLO4_PARTE_166.md) | TASK-153-USER-RETENTION-BACKUP-COVERAGE-PREFLIGHT-001: validar integridad y cobertura del backup previo a purga/archivo |

| [Parte 167](PLAN_MAESTRO_CICLO4_PARTE_167.md) | TASK-153-USER-ROUTE-CONTEXT-REUSE-001: reutilizar contexto verificado por doPost y evitar revalidación de sesión |

| [Parte 168](PLAN_MAESTRO_CICLO4_PARTE_168.md) | TASK-153-USER-SECURITY-COMPLIANCE-DASHBOARD-E2E-001: E2E del dashboard institucional de seguridad y cumplimiento |

| [Parte 169](PLAN_MAESTRO_CICLO4_PARTE_169.md) | TASK-153-USER-ENTITY-AUDIT-HISTORY-DATE-SAFETY-001: robustecer fechas del historial de cambios |

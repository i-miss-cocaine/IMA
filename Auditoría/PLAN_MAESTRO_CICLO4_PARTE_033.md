# Plan Maestro IMA — Ciclo 4, parte activa 033
**Tarea matriz:** C4-003 — deduplicación semántica y reconciliación global.  
**Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.  
**Estado:** EN EJECUCIÓN; registro de continuidad después de la parte 032.

## Consolidaciones confirmadas
1. **Contabilidad:** seis pares de mismo entregable/alias: TASK-012/F18-TASK01; TASK-013/F18-TASK02; TASK-016/F18-TASK06; TASK-009/F17-TASK03; TASK-010/F17-TASK04; TASK-011/F17-TASK05.
2. **Contabilidad/Dirección:** TASK-007/F17-TASK01 y TASK-008/F17-TASK02.
3. **Préstamos/anticipos:** TASK-174/F17-TASK06; se corrigió la clasificación inicial y se mantuvo relación funcional con TASK-011, sin fusionar sus ciclos.
4. **Firma documental:** TASK-148/TASK-039 (integridad SHA-256/HMAC); TASK-040/F22-TASK03 (certificado probatorio); TASK-041/F22-TASK04 (integración PSC).
5. **Multifirmante:** TASK-156/TASK-213/F22-TASK06. Conflicto de prioridad P0 en TASK-156 frente a P1 en TASK-213/F22-TASK06; no resuelto.
6. **OCR:** TASK-353/TASK-335/TASK-393 (motor OCR y revisión humana). Conflicto de prioridad P1/P2. TASK-448 se conserva independiente como asistencia del editor PDF.
7. **Firma compuesta y legajo:** TASK-297 se clasifica como requisitos repartidos entre TASK-148/040/041/156; TASK-313 mantiene el entregable de expediente digital unificado; TASK-472 es optimización de interfaz/consulta con estado contradictorio que requiere evidencia.

## Requisitos y relaciones preservados
- TASK-085 (acceso temporal a documentos), TASK-346 (revocación de permisos residuales), F11-TASK05 (consentimiento familiar) y AUD-NG-140 (autoservicio/asistencia/boletas) se mapearon bajo TASK-153 como subrequisitos distintos.
- AUD-NG-122 (ámbito docente de asistencia), AUD-NG-124 (propiedad/historial de calificaciones) y AUD-NG-150 (guías vs tareas evaluables) se preservaron como requisitos independientes en parte 025.
- TASK-157 (billetera), TASK-158 (pago conjunto), TASK-168 (reasignación) y TASK-210 (cafetería/tienda) se mantienen separados en parte 026, con dependencias/relaciones explícitas.
- TASK-163/TASK-194 son notificaciones de dominios distintos; TASK-197/TASK-203/TASK-211 son servicios operativos; TASK-392 es catálogo central. Fichas en parte 027.

## Estado de las fuentes y verificaciones
- Se revisaron los segmentos de Contabilidad, Dirección, Docente y Padre/Familia pertinentes a los cruces documentados.
- En Secretaría se identificaron clústeres de firmas, OCR, notificaciones, transporte, repositorio y expediente. Se continúa su reconciliación por bloques; no se afirma revisión exhaustiva de cada criterio de los 49 segmentos.
- Partes activas C4-003: 021–032 y esta parte 033; el índice es el punto de entrada.
- No se modificó código; Node.js/CLI y GitHub Actions no se ejecutaron en esta iteración documental. No se declara PASS de pruebas funcionales.
- No se eliminaron fuentes ni IDs; no se heredaron cierres históricos.

## Siguiente trabajo elegible
Continuar el cruce de Secretaría: revisar notificaciones (TASK-108, TASK-227, TASK-316, F10-TASK12, F34-TASK06), transporte (TASK-197/TASK-199/TASK-204/TASK-384/TASK-385), firmas y legajo (TASK-148/156/297/313/472), OCR y búsqueda documental (TASK-335/353/393/448, TASK-212/340/444), y reconciliar las referencias contra el Plan Maestro histórico. Después continuar Otros, conciliar 92 IDs únicos y la cobertura global de las 1,530 definiciones. C4-004 permanece pendiente.


## Reconciliación de notificaciones — Secretaría y consumidores
- TASK-108 (bandeja de salida y acuses formales) se mantiene separado de TASK-227 (contrato/esquema y eventos de notificación).
- TASK-316 es la capa de deduplicación persistente, concurrencia, preferencias, agrupación y reintentos; depende de TASK-227.
- F34-TASK06 (transiciones de trámites) y F10-TASK12 (asistencia/convivencia) son consumidores de dominio, no aliases.
- TASK-163 (finanzas), TASK-194 (biblioteca) y TASK-199 (transporte) son productores/consumidores distintos. Todos comparten infraestructura, pero no sus reglas de negocio.
- Fichas activas incorporadas en partes 034/035. No se alteró código.


## Reconciliación adicional de Secretaría — repositorio documental
- TASK-108 (outbox y acuses formales) y TASK-227 (contrato/eventos de notificación) son infraestructuras complementarias.
- TASK-316 aporta idempotencia, preferencias, agrupación y reintentos a TASK-227; F34-TASK06 y F10-TASK12 son consumidores específicos, no aliases.
- TASK-212 (explorador), TASK-340 (motor de búsqueda/indexación por metadatos y OCR) y TASK-444 (clasificación/etiquetas/filtros avanzados) se mantienen como capas complementarias, con un solo repositorio/índice y controles de acceso compartidos.
- Fichas en partes 034–036; no se modificó código.


## Reconciliación documental — migración, CUV y protección de copias
- TASK-262/F29-TASK11 se consolidaron como migración documental con verificación hash/ACL/manifiesto; se conserva conflicto de prioridad P1/P2.
- TASK-351 conserva el verificador público CUV y minimización; TASK-441 añade QR como extensión; TASK-458 conserva marcas de agua en copias derivadas. Son capas distintas y no alteran el original.
- Fichas en parte 037; relación con TASK-148/TASK-040/TASK-085/TASK-153 registrada.


## Reconciliación adicional de asistencia familiar
AUD-NG-123 (padres/tutores solo consultan representados vigentes) y AUD-NG-125 (historial append-only de correcciones) se incorporaron a TASK-153 en parte 012 como subrequisitos independientes. Se distinguen de AUD-NG-122 (ámbito docente), AUD-NG-124 (calificaciones) y AUD-NG-140 (autoservicio de empleados).


## Reconciliación de transporte escolar
TASK-204 (cambios familiares), TASK-206 (movilidad/accesibilidad), TASK-208 (inspección preoperacional), TASK-384 (viajes extraordinarios) y TASK-385 (planificación anual) se incorporaron por separado en parte 038. Se relacionan con TASK-197 (portal), TASK-199 (notificaciones), TASK-203 (asistencia) y TASK-392 (catálogo), sin duplicarse.


## Reconciliación de justificaciones y salidas anticipadas
F34-TASK01 y F10-TASK05 tienen solapamiento parcial: se usa un único flujo idempotente para justificar asistencia y sincronizar USER/ACADEMIC; F10-TASK05 conserva el ciclo ampliado de salidas anticipadas y retiro por adultos autorizados. Se preserva la prioridad P0/P1 y el límite beta BETA-FUNC-100. Ficha en parte 039.


## Reconciliación ampliada de hallazgos Otros
- F22-TASK02 y F40-TASK04 se agregaron como aliases de TASK-148 (hash/versión del PDF firmado); F41-TASK04 como alias de TASK-156 (ciclo de vida de firmas).
- F30-TASK04 se consolidó como alias de TASK-085 (enlaces temporales HMAC).
- F40-TASK03 (Auditor read-only), TAREA-F4-P0-01 (autenticación unificada de cinco microservicios) y F21-TASK02 (aislamiento de transporte) se añadieron a TASK-153 como subrequisitos distintos.
- F34-TASK04 (hash de adjuntos recibidos) se conserva independiente de TASK-148 (PDF final firmado) y TASK-262 (integridad de migración); añadido a parte 037.


## Reconciliación Otros — autenticación antiabuso
TASK-497 y AUD-NG-218 se confirmaron como el mismo entregable de control atómico y rate limiting de `loginUser`. TASK-497 queda como ID canónico provisional y AUD-NG-218 como hallazgo de origen; se preservan los requisitos de ventana, recuperación, límite por señal confiable, no enumeración y coordinación AUD-NG-005. Ficha en parte 040.


## Reconciliación Otros — mapa de seguridad canónico
Se corrigió la ubicación de los hallazgos de identidad: AUD-NG-222 corresponde a TASK-502; F40-TASK03 a TASK-501; F21-TASK02 a TASK-502; TAREA-F4-P0-01 se distribuye entre TASK-636/502/501; TASK-645 se relaciona con TASK-636, no es alias. TASK-153 permanece separado para su alcance documental/autoservicio. El mapa queda en parte 041. TASK-346 se cotejará con AUD-NG-230 antes de abrir trabajo duplicado.


## Reconciliación Otros — duplicados de arquitectura por fases
Se unificaron como entregables únicos con aliases ampliados: TAREA-F6-004/029 (microservicios), 007/032 (despliegue configurable), 008/033 (registro de servicios), 009/034 (salud/diagnóstico) y 010/035 (logs/comandos); además 011/036 (respaldos), 012/037 (seguridad/permisos), 013/038 (despliegue/rollback), 014/039 (configuración/dependencias) y 015/040 (rendimiento/recuperación). Se conservaron los criterios CA-071–173 agregados en las versiones posteriores. Fichas 042–044.


## Reconciliación Otros — importación y notificaciones interservicio
- TASK-265/TASK-320 (lotes/reanudación), TASK-267/F29-TASK18 (bitácora/incidencias/capacidad) y TASK-322/F35-TASK17 (catálogo importable) se consolidaron por entregable; otros componentes del pipeline permanecen independientes. Parte 045.
- TASK-278/F30-TASK06 se consolidaron para Trace ID/correlationId. TASK-281 (cuotas/fallback de notificaciones) y F23-TASK13 (cola asíncrona general) comparten infraestructura, pero conservan objetivos distintos.
- TASK-280 consume salud/diagnóstico y TASK-227/316; TASK-475 protege secretos/sanitización; F23-TASK14 registra auditoría de negocio. Fichas en parte 046.


## Reconciliación Otros — retención, transporte y herramientas documentales
- TASK-499/F40-TASK06 se consolidaron como motor de retención/archivo/Legal Hold; TASK-500 conserva anonimización como subproceso distinto.
- TASK-208/F21-TASK11 se consolidaron como checklist preoperacional (P1/P2); TASK-204/F21-TASK12 tiene solapamiento parcial (cambio de parada); TASK-384/F21-TASK13 se consolidaron como viajes extraordinarios.
- TASK-448/F32-TASK10 se consolidaron como OCR asistido del editor PDF; TASK-323/F35-TASK09 como asistente de importación; TASK-458/F40-TASK29 como marcas de agua. F40-TASK28 es clasificación asistida y no duplica TASK-140.
- Fichas en partes 047/048.


## Reconciliación Otros — seguridad académica e importación
- FASE2-T12/AUD-NG-178 se añadió como evaluación medible de necesidad de almacenamiento transaccional dentro de TAREA-F6-015; no ordena migración automática ni bloquea tareas independientes.
- AUD-NG-013/032 se consolidaron en AUD-NG-032 (expedientes confidenciales); AUD-NG-027 se mapea a TASK-148; AUD-NG-036 a F11-TASK05; AUD-NG-034 a comunicaciones TASK-227/316; AUD-NG-026 complementa F23-TASK14/TASK-278.
- TASK-459 es motor de simulación/validación de importación y TASK-460 su consola; TASK-323 es la UX del asistente. TAREA-F6-001/016/018/021/022/027 y TASK-389 conservan sus relaciones específicas.
- Fichas en partes 044 y 049.


## Reconciliación Otros — auditorías 081–090
Se agregó matriz de cobertura en parte 050: firma/adjuntos, RBAC/ABAC, contratos de servicio, HMAC/auditoría, health checks, backup, búsqueda y requisitos de dominio. Los hallazgos AUD-NG/FASE2/T-UX se vinculan a tareas canónicas sin declarar cierre ni duplicar motores. Las funciones de reporte de problemas y módulos de dominio se conservan como entregables independientes.


## Reconciliación Otros — resiliencia interservicio
TASK-224/F23-TASK13 se consolidaron como un solo motor general de colas, reintentos, backoff, circuit breaker y dead-letter. TASK-065 conserva la cola offline del cliente; TASK-281 las cuotas/prioridad de notificaciones; TASK-246 la importación masiva; TASK-265 los lotes de migración; TASK-058 la deduplicación de registros y TASK-339 la similitud documental. TASK-048 protocolo/credenciales y TASK-053 consultas distribuidas son capas distintas. Ficha en parte 051.

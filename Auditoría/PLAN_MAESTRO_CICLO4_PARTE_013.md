# Plan Maestro IMA — Ciclo 4, parte activa 013
**Tarea:** C4-003 — deduplicación semántica y reconciliación global de tareas.  
**Estado:** EN EJECUCIÓN · **Fecha:** 2026-12-05 · **Norma:** NDASC 1.11.

## 1. Requisito y alcance
Comparar IDs, títulos, objetivos, criterios, dependencias y comportamiento de las tareas del Plan Maestro, los siete backlogs departamentales y los hallazgos migrados. Unificar solo duplicados reales. Preservar requisitos técnicos, procedencia, aliases, estados históricos y relaciones. No eliminar IDs ni tareas distintas por similitud textual.

## 2. Investigación de referencia aplicada
La tarea es de gobierno de backlog, no una función académica/contable de usuario; por ello la investigación aplicable es de gestión de trabajo:
- GitHub Issues permite marcar un issue como duplicado vinculándolo a un issue canónico; la acción queda en la línea de tiempo y puede deshacerse. Sus estados distinguen Backlog, Todo, In progress, Done y Duplicate.
- Jira distingue relaciones duplicates/is duplicated by, blocks/is blocked by, relates to y clones; requiere permiso Link Issues. La documentación también advierte que importaciones repetidas pueden crear enlaces duplicados.
- Decisión IMA: conservar el ID canónico y los IDs históricos como aliases; registrar relación DUPLICATE_OF solo tras comparación semántica; distinguir RELATED_TO y BLOCKED_BY de duplicados; conservar historia y poder revertir la clasificación. Nunca borrar tareas ni mezclar requisitos antes de validar.
Fuentes:
- https://docs.github.com/en/issues/tracking-your-work-with-issues/administering-issues/marking-issues-or-pull-requests-as-a-duplicate
- https://docs.github.com/en/issues/tracking-your-work-with-issues/learning-about-issues/about-issue-statuses
- https://confluence.atlassian.com/jiracore/linking-issues-1528304081.html
- https://support.atlassian.com/jira/kb/how-to-clear-duplicate-issue-links-or-issues-in-epic-in-jira/

## 3. Auditoría integrada única — fuentes actuales
- Plan Maestro histórico: 71 partes; longitud agregada aproximada 1.16M caracteres; conteo histórico documentado 1,351 IDs únicos. Los checks de completado fueron retirados; cero marcas activas de completado en el índice y partes Ciclo 4, y cero marcas en las 71 partes históricas tras normalizar cuatro referencias narrativas.
- Backlogs departamentales: siete fuentes, con archivos legacy segmentados: Contabilidad 30 partes/477,638 caracteres; Dirección 36/561,185; Docente 23/363,616; Estudiante 3/38,219; Otros 103 partes en snapshot original más índices/adendas; Padre 4/48,465; Secretaría 49/776,789. Los índices no contienen las tareas completas; la comparación requiere leer las partes legacy.
- Registro histórico de auditoría migrado: siete partes, 114,701 caracteres, 100 encabezados de tarea/seguimiento y 92 IDs únicos. Los IDs repetidos más frecuentes son seguimientos cronológicos de una misma tarea.
- Duplicado confirmado: dos encabezados AUD-NG-393 describían el mismo objetivo; consolidados en un registro canónico PM-HIST-003 con discrepancias históricas preservadas.
- TASK-685 apareció como definición inicial más ampliaciones AUD-NG-371/372/373; unificado en una tarea con requisitos combinados.
- TASK-637, TASK-636, TASK-638, TASK-678, TASK-153 y TASK-502 se repiten como seguimientos; no se cuentan como duplicados sin encontrar dos definiciones independientes.
- 50 informes AUDITORIA_* están clasificados en parte 011; 13 informes TASK-153 mapeados, dos AUD-NG-393 consolidados, uno EXAM mapeado y 34 PROC-IMA-001 clasificados como migración documental.
- C3.075 reportó 1,351 IDs únicos en el Plan Maestro, 689 en backlogs actuales, 671 faltantes de Otros localizados en snapshot, nueve IDs actuales no indexados y diez legacy-only. Son cifras históricas que deben revalidarse contra los 248 segmentos de backlog; no son un conteo actual verificado.
- **Brecha de auditoría:** todavía no se han parseado y comparado semánticamente las 248 partes departamentales contra las 71 partes del Plan Maestro. Por tanto, no se declara completada la deduplicación global ni se afirma que no existan más duplicados.

## 4. Plan de implementación inmediato
1. Crear inventario de fuentes y segmentos con ruta, SHA, longitud, área y rango de IDs.
2. Extraer cada ID y bloque de tarea de las 71 partes del Plan Maestro y 248 partes departamentales; conservar el texto original para comparación.
3. Normalizar títulos/objetivos/requisitos/criterios sin alterar el original.
4. Comparar por ID y por semántica: duplicado exacto, duplicado parcial/solapamiento, relacionado, dependencia o independiente.
5. Para duplicados, seleccionar ID canónico, unir todos los requisitos y criterios, conservar IDs fuente como aliases y registrar la procedencia. Para solapamientos, dividir el alcance sin perder requisitos.
6. Migrar tareas nuevas a partes oficiales del Plan Maestro; no crear backlogs paralelos.
7. Verificar que cada ID de origen tenga un destino; reconciliar los conteos y explicar diferencias.
8. Solo después de validar el mapa, retirar los registros redundantes. No eliminar snapshots fuente únicos hasta demostrar que sus requisitos y evidencias están preservados.

## 5. Formato uniforme y criterios de aceptación
Cada tarea final tendrá: ID canónico/aliases; título; área/módulo; objetivo; requisitos funcionales; requisitos técnicos; seguridad/privacidad/integridad; alcance/exclusiones; dependencias tipadas; investigación/referencias; archivos/componentes; criterios numerados; pruebas local/CI/beta; prioridad/orden; estado Ciclo 4; evidencia/commit/checkpoint; siguiente tarea.
- Cada ID de origen se vincula a una tarea canónica o a un registro histórico no ejecutable con justificación.
- Ningún requisito, criterio, dependencia o restricción desaparece en una fusión.
- Duplicados exactos y parciales se clasifican por separado; relaciones no duplicadas se preservan.
- Conteos reconciliados por área y globalmente.
- Ninguna tarea del Plan Maestro tiene marca de completado heredada; cierre nuevo exige evidencia bajo NDASC 1.11.
- No se elimina ninguna fuente hasta validar todos sus destinos.

**Resultado:** auditoría integrada única cerrada; implementación del inventario y reconciliación iniciada. No se repetirá auditoría general; solo revisión acotada si aparece evidencia nueva de riesgo material.


## Avance ejecutado C4-003 — consolidación de tres grupos de Contabilidad

- Se registró la recuperación de sesión y la interrupción anterior como continuidad operativa, sin declararla tarea cerrada ni pruebas PASS.
- Se cotejaron TASK-012/F18-TASK01, TASK-013/F18-TASK02 y TASK-016/F18-TASK06 contra sus bloques fuente, dependencias, criterios y mapa histórico del Plan Maestro.
- Las fichas canónicas provisionales y requisitos consolidados se incorporaron al Plan Maestro activo: parte 021 (TASK-012/TASK-013) y parte 022 (TASK-016 con AUD-NG-046…054).
- Conflictos preservados: sobre-recepción excepcional TASK-012 vs F18-TASK01; tolerancia monetaria TASK-013 vs F18-TASK02; prioridad P0 de TASK-016 vs P1 de F18-TASK06. No se resuelven por suposición.
- AUD-NG-046…054 permanecen como hallazgos/subrequisitos individuales de TASK-016, no como aliases entre sí.
- Se revisaron las 71 partes históricas del Plan Maestro para las seis claves; coincidencias en partes 012, 016 y 017. No se alteró contenido histórico.
- Se detectó que las partes activas 015–020 existían en Git pero no estaban en el índice. Se verificaron y se agregaron al índice junto con las nuevas partes 021–022.
- La interrupción de la sesión previa, las decisiones, los límites y las verificaciones se registran en `Checkpoints_Parte_0009.txt`; el índice de checkpoints apunta a C4-003-P01.

**Estado:** C4-003 continúa EN EJECUCIÓN. Las fichas 021/022 son consolidaciones provisionales; no se eliminó ninguna fuente y no se heredaron cierres históricos.

### Siguiente ejecución
1. Resolver los conflictos de aceptación con evidencia de origen/política y registrar el criterio definitivo sin pérdida de alternativas históricas.
2. Completar el cotejo semántico entre las siete áreas departamentales y las 71 partes del Plan Maestro; no repetir los barridos por área ya realizados.
3. Conciliar los 92 IDs únicos del registro histórico migrado y mapear cada requisito a una tarea canónica o a un registro histórico no ejecutable justificado.
4. Recién entonces completar la matriz de aliases/dependencias, validar cobertura y decidir retiros documentales seguros.
5. C4-004 sigue pendiente hasta que C4-003 cumpla todos sus criterios.


## Avance ejecutado C4-003 — nómina y compensaciones

- Se compararon TASK-009/F17-TASK03, TASK-010/F17-TASK04 y TASK-011/F17-TASK05 por objetivo, requisitos, criterios, dependencias y procedencia.
- Las tres parejas describen el mismo entregable con ampliaciones de auditoría; se registran como aliases provisionales bajo TASK-009/010/011 en la parte 023.
- Se revisaron las 71 partes históricas del Plan Maestro para las seis claves: TASK-009/010 y F17-TASK03/04 en parte 012; TASK-011/F17-TASK05 en parte 023; sin coincidencias adicionales en las demás partes.
- Los parámetros numéricos fiscales/laborales citados en fuentes antiguas quedan como referencias históricas, no como tasas vigentes. Requieren verificación oficial por ejercicio y versionado.
- No se modificó código ni se heredó ningún estado histórico de completado.

**Acumulado provisional:** seis grupos de mismo entregable/alias del área Contabilidad consolidados en las partes activas 021–023. C4-003 sigue EN EJECUCIÓN; falta cotejo semántico de las demás áreas y conciliación global de IDs/requisitos.


## Avance ejecutado C4-003 — cruces Contabilidad/Dirección

- TASK-007/F17-TASK01 y TASK-008/F17-TASK02 se confirmaron como el mismo entregable funcional entre los backlogs de Contabilidad y Dirección; sus ampliaciones AUD-NG-019 y AUD-NG-020 se incorporaron en la parte 024.
- F17-TASK06 se clasificó inicialmente como independiente; un barrido posterior de los 30 segmentos de Contabilidad localizó TASK-174 con el mismo entregable. La clasificación vigente es TASK-174 canónico provisional / F17-TASK06 alias. TASK-174 es RELATED_TO TASK-011 solo para coordinar anticipos de beneficios extraordinarios, no duplicado de TASK-011.
- Se revisaron las 71 partes históricas del Plan Maestro para estas claves: TASK-007/008 en parte 012; F17-TASK02 en parte 004 y referencias de ampliación en 027/029; F17-TASK01/F17-TASK06 en parte 013.
- El factor de recargo 1.25 citado por la reconciliación F17-TASK02 no aparece en el bloque TASK-008 recuperado; se registra como discrepancia de origen pendiente de corroboración. No fijar tasa hasta validar fuente original y normativa laboral.
- No se modificó código ni se eliminaron fuentes.

**Acumulado provisional:** ocho pares de mismo entregable/alias y una relación funcional independiente documentados en las partes 021–024. C4-003 continúa EN EJECUCIÓN; falta el cotejo semántico de las demás áreas y la reconciliación global de IDs/requisitos.


### Corrección posterior — TASK-174 / F17-TASK06
El cotejo completo de los 30 segmentos de Contabilidad encontró TASK-174, que cubre la misma amortización mensual de anticipos/préstamos que F17-TASK06. Se consolidó en parte 024 con TASK-174 como ID canónico provisional y F17-TASK06 como alias. El mapa histórico se verificó: F17-TASK06 en parte 013, TASK-174 en parte 017 y evidencia C1.703 en parte 057. El cierre C1.703 reportó pruebas beta pendientes y no cierra el alcance ampliado en Ciclo 4.


## Reconciliación adicional — AUD-NG-140 / REQ-EXP-014

- Se identificó AUD-NG-140 en el backlog de Dirección (Parte_023) y en el mapa histórico del Plan Maestro (parte 004); sus avances C1.672–C1.677 constan en partes históricas 054–055.
- Clasificación: subrequisito de seguridad de TASK-153 (autoservicio, asistencia y recibos de nómina con identidad verificada), no duplicado de TASK-007/008 ni de TASK-174.
- Se incorporó a la matriz oficial TASK-153 en la parte activa 012, conservando identidad verificada, ownership, aislamiento, PDF privado y pruebas IDOR/XSS.
- C1.672–C1.677 aportan evidencia histórica de código/CI, pero navegador real y Apps Script/Sheets/Drive desplegados permanecen NOT RUN; BETA-FUNC-050/051 pendientes beta. TASK-153 no se declara cerrado.
- Se escanearon los 36 segmentos del backlog de Dirección para temas de nómina/asistencia y los 30 segmentos de Contabilidad para préstamos/amortización; se identificaron relaciones y se evitaron fusiones de entregables distintos.


## Reconciliación Docente — asistencia, calificaciones y tipo de recurso

- Se revisaron los 23 segmentos del backlog Docente para detectar solapamientos con nómina/asistencia de Contabilidad/Dirección.
- F10-TASK03/04/06 (modelo, registro masivo y alertas de asistencia), TASK-105/107 (justificaciones), TASK-026/TASK-192 (préstamos de biblioteca) y TASK-263 (migración de asistencia) son alcances relacionados o de dominio distinto; no se fusionan con cálculo de nómina, amortización de préstamos a empleados ni novedades salariales.
- AUD-NG-122 (ámbito docente de asistencia) y AUD-NG-124 (propiedad/historial de calificaciones) permanecen como requisitos independientes relacionados con aislamiento TASK-153. AUD-NG-150 (separación de guías y tareas evaluables) es un requisito funcional independiente de Task-Service. Se incorporaron al Plan Maestro activo en la parte 025.
- Mapa histórico: AUD-NG-122/124 en parte histórica 013; AUD-NG-150 en parte 005; AUD-NG-124 también referenciado como alcance separado en parte 061. No se detectaron aliases que justifiquen fusionarlos.
- AUD-NG-140 se mantiene como subrequisito de TASK-153 en la parte activa 012; no se confunde con estos tres IDs.

**Acumulado provisional:** ocho grupos de mismo entregable/alias; relaciones independientes preservadas (TASK-174/TASK-011, AUD-NG-122/124/TASK-153 y dominios de asistencia/materiales). C4-003 continúa EN EJECUCIÓN; faltan las áreas restantes y la reconciliación global de los 92 IDs.


## Reconciliación Padre/Familia — pagos, billetera y servicios

- TASK-157 (billetera), TASK-158 (pago conjunto), TASK-168 (reasignación) y TASK-210 (consumos de cafetería/tienda) se migraron íntegros a la parte 026. Comparten el dominio financiero familiar, pero tienen objetivos y estados distintos; no se fusionaron.
- Relaciones: TASK-158 puede transferir excedentes a TASK-157; TASK-168 puede transferir remanentes a TASK-157; TASK-210 usa crédito familiar autorizado por PIN, distinto del saldo a favor de TASK-157. TASK-359 aporta idempotencia/concurrencia transversal; TASK-163 notifica eventos; TASK-392 configura servicios, sin sustituir los procesos financieros.
- TASK-085 y TASK-346 se mapearon como subrequisitos distintos de TASK-153 en la parte 012: acceso temporal a documentos y revocación de permisos residuales, respectivamente.
- TASK-163/TASK-194 permanecen como flujos de notificación diferentes (eventos financieros vs biblioteca); TASK-197/203/211 son servicios específicos relacionados con TASK-392, no duplicados del catálogo central.
- La parte 026 y el índice se actualizaron; no se modificó código ni se retiraron fuentes.

**Acumulado provisional:** ocho pares de mismo entregable/alias; además, relaciones funcionales preservadas entre tareas financieras, servicios y seguridad. C4-003 sigue EN EJECUCIÓN; faltan Secretaría y Otros, y la conciliación de los 92 IDs únicos.


### Extensión de gobierno de identidad — F11-TASK05

F11-TASK05 (confirmaciones de lectura y autorizaciones familiares) se incorporó a TASK-153/PM-01 en la parte 012 como subrequisito independiente: tutor verificado, lectura separada de aprobación, consentimiento versionado y trazabilidad de actor/fecha/evidencia. Se conserva el ID de origen y no se fusiona con TASK-085 (acceso temporal) ni TASK-346 (revocación de permisos residuales). Evidencia de cierre sigue pendiente.


### Padre/Familia — notificaciones y servicios complementarios

- TASK-163 (notificaciones financieras) y TASK-194 (notificaciones de biblioteca) comparten infraestructura multicanal, pero sus eventos y reglas son distintos; se conservaron separados.
- TASK-197 (transporte), TASK-203 (asistencia a servicios complementarios) y TASK-211 (actividades extracurriculares) son servicios operativos distintos. TASK-392 es el catálogo central; se relaciona con ellos y con TASK-210, pero no los sustituye.
- Las fichas y sus requisitos originales se incorporaron en la parte 027. TASK-210 permanece en parte 026; no se duplicó.


### Secretaría — firma electrónica, hash y certificados

- TASK-040/F22-TASK03 se consolidaron como el mismo certificado probatorio; TASK-041/F22-TASK04 como la misma integración PSC/firma avanzada. Las fichas están en partes 028/029.
- TASK-039 (SHA-256 del PDF final) permanece como subrequisito independiente y dependencia de TASK-040/041; no se fusionan las tres capas.
- TASK-085 (acceso temporal), TASK-346 (revocación de permisos) y F11-TASK05 (consentimiento familiar) continúan como subrequisitos distintos de TASK-153, sin duplicarse entre sí.
- Evidencia de cierre de TASK-040/041 permanece pendiente: certificado persistido y disparador válido, llamada PSC real, callback criptográfico y custodia segura de secretos no están demostrados en las fuentes.


### Secretaría — deduplicación de firma documental y multifirmante

- TASK-148 y TASK-039 se consolidaron bajo TASK-148: el hash SHA-256 del binario y el bloqueo de versión son requisitos del sellado criptográfico, no un segundo motor independiente.
- TASK-040/F22-TASK03 se consolidaron como certificado probatorio; TASK-041/F22-TASK04 como integración PSC/firma avanzada.
- TASK-156, TASK-213 y F22-TASK06 se consolidaron como un solo ciclo multifirmante bajo TASK-156. Se preserva conflicto de prioridad: P0 en TASK-156 frente a P1 en TASK-213/F22-TASK06.
- TASK-156 (orquestación), TASK-148 (integridad criptográfica), TASK-040 (certificado) y TASK-041 (proveedor PSC) son capas complementarias; no fusionarlas entre sí.
- Las fichas y aliases quedaron en partes 028–030. Evidencia de cierre de certificado/PSC/multifirmante permanece pendiente.


### Secretaría — OCR documental

TASK-335/TASK-353/TASK-393 se consolidaron bajo TASK-353 (motor OCR con revisión humana, extracción configurable e indexación); se preserva discrepancia de prioridad P1/P2. TASK-448 se mantiene independiente como asistente del editor PDF que detecta páginas rasterizadas y sugiere campos overlay; consume OCR, pero no reemplaza el motor. Fichas en parte 031.

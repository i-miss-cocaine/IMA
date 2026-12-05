# Plan Maestro IMA — Ciclo 4, parte activa 014
**Tarea:** C4-003 · **Resultado:** inventario de fuentes y primer barrido de Contabilidad.

## Inventario Git verificado
Se localizaron **248 segmentos fuente** de backlogs en la rama de trabajo. Se generaron dos inventarios con ruta, blob SHA y bytes GitHub:
- PLAN_MAESTRO_CICLO4_INVENTARIO_FUENTES_PARTE_001.md
- PLAN_MAESTRO_CICLO4_INVENTARIO_FUENTES_PARTE_002.md

| Área | Segmentos | Bytes |
|---|---:|---:|
| Contabilidad | 30 | 483,412 |
| Dirección | 36 | 568,458 |
| Docente | 23 | 368,289 |
| Estudiante | 3 | 38,636 |
| Otros (snapshot original) | 103 | 1,647,200 |
| Padre/Familia | 4 | 49,103 |
| Secretaría | 49 | 786,397 |
| **Total** | **248** | **3,941,495** |

Los bytes son tamaños GitHub, no caracteres Unicode. Los índices de backlog reportan longitudes Unicode originales distintas; no sustituir una métrica por otra.

## Primer barrido semántico — Contabilidad
Se leyeron los 30 segmentos completos de Contabilidad y se extrajeron encabezados de tarea:
- Definiciones de tarea encontradas: **193**.
- IDs canónicos en encabezados: **193**.
- IDs de encabezado repetidos dentro de Contabilidad: **0**.
- Los IDs repetidos en texto de los segmentos son referencias cruzadas o menciones históricas; no se cuentan como definiciones duplicadas.
- Resultado: no se detectó duplicado por ID dentro del backlog Contabilidad. Esto no descarta solapamientos semánticos con Dirección, Plan Maestro u otras áreas.
- Ejemplos de IDs/áreas: F11/F17/F18/F19/F20/F21/F23/F29/F30/F37, TASK-001…TASK-021, AUD-NG-046…054, TASK-535/TASK-637/TASK-638/TASK-667. Se preservan tal cual.

## Decisiones de clasificación
- No fusionar TASK-009 y F17-TASK03 solo por tratar nómina/aportaciones: se requiere comparar objetivo, cálculo, actores, reglas legales, criterios y dependencias.
- No fusionar TASK-010 y F17-TASK04 sin comprobar si son mismo motor ISR o capas distintas.
- No fusionar TASK-011 y F17-TASK05 sin comparar cálculo y liquidación de décimo tercero/catorceavo.
- TASK-016 y F18-TASK06 pueden referirse a la misma gestión de cuentas por pagar; queda como candidato de solapamiento para comparar bloques completos, no como duplicado confirmado.
- TASK-012/F18-TASK01 y TASK-013/F18-TASK02 son candidatos a solapamiento parcial (recepción parcial vs conciliación de tres vías), no duplicados confirmados.
- El registro no se modifica ni se marca completado hasta concluir comparación con Plan Maestro y otras áreas.

## Próxima ejecución automática C4-003
1. Barrer los 36 segmentos de Dirección y comparar sus definiciones con Contabilidad.
2. Continuar Docente, Secretaría, Padre, Estudiante y Otros.
3. Cruzar cada ID con las 71 partes del Plan Maestro y el registro migrado.
4. Clasificar candidatos como duplicado exacto, solapamiento parcial, relacionado, dependencia o independiente.
5. Fusionar únicamente después de comparar los requisitos completos y registrar aliases/procedencia.

## Segundo barrido semántico — Dirección
- Se leyeron los 36 segmentos completos de Dirección y se extrajeron encabezados de tarea.
- Definiciones de tarea encontradas: **179**.
- IDs canónicos en encabezados: **179**.
- IDs de encabezado repetidos dentro de Dirección: **0**.
- Resultado: no se detectó duplicado por ID dentro de Dirección. Repeticiones en prosa son referencias, no definiciones.
- **Comparación cruzada pendiente:** no se ha concluido el cotejo semántico entre las 193 definiciones de Contabilidad y las 179 de Dirección, ni contra Plan Maestro y otras áreas. Los posibles solapamientos de cálculos, cuentas, pagos, reportes y administración de usuarios no se fusionan por título solamente.
- Progreso total inicial: **372 definiciones** en dos áreas, sin duplicados de encabezado dentro de cada área. C4-003 sigue EN EJECUCIÓN.

## Tercer barrido semántico — Docente
- Se leyeron los 23 segmentos completos de Docente y se extrajeron encabezados.
- Definiciones: **134**; IDs únicos en encabezados: **134**; encabezados duplicados dentro del área: **0**.
- No se detectaron duplicados por ID dentro de Docente. Las repeticiones en el texto son referencias históricas/cruzadas.
- Acumulado de áreas escaneadas: Contabilidad 193 + Dirección 179 + Docente 134 = **506 definiciones**, sin IDs de encabezado repetidos dentro de cada área.
- No equivale a deduplicación global: falta cotejar semánticamente entre áreas, contra las 71 partes del Plan Maestro y contra los otros cuatro backlogs.

## Cuarto barrido semántico — Estudiante y Padre/Familia
- Estudiante: 3 segmentos; **7** definiciones, 7 IDs únicos, 0 encabezados repetidos.
- Padre/Familia: 4 segmentos; **13** definiciones, 13 IDs únicos, 0 encabezados repetidos.
- No se detectaron duplicados por ID dentro de cada área.

## Quinto barrido semántico — Secretaría
- Se leyeron los 49 segmentos completos de Secretaría.
- Definiciones: **261**; IDs únicos en encabezados: **261**; encabezados duplicados dentro de Secretaría: **0**.
- No se detectaron duplicados por ID dentro de Secretaría.

## Acumulado provisional de áreas analizadas
Contabilidad 193 + Dirección 179 + Docente 134 + Estudiante 7 + Padre/Familia 13 + Secretaría 261 = **787 definiciones** en seis áreas, sin IDs de encabezado repetidos dentro de cada área.
**Falta Otros (103 segmentos) y comparación semántica cruzada** entre áreas y con Plan Maestro. Los conteos son definiciones detectadas por patrón de encabezado; no equivalen al total histórico de IDs que aparecen en referencias, notas o texto.

## Sexto barrido semántico — Otros (103 segmentos)
- Se leyeron los 103 segmentos originales completos.
- Encabezados de tarea detectados: **743**.
- IDs únicos dentro del área: **741**.
- Duplicados de encabezado confirmados: **2 IDs** (tres apariciones): AUD-NG-230 y AUD-NG-231.
- AUD-NG-230: stub en Parte 077 y definición completa en Parte 078; fusionados en una tarea canónica en Plan Maestro parte 009.
- AUD-NG-231: dos definiciones textualmente idénticas en Parte 078; fusionadas en una tarea canónica en Plan Maestro parte 009.
- No se encontraron otros IDs repetidos en los 103 encabezados bajo el patrón de tarea utilizado.

## Acumulado de las siete áreas departamentales
- Contabilidad: 193 definiciones, 193 IDs únicos.
- Dirección: 179 definiciones, 179 IDs únicos.
- Docente: 134 definiciones, 134 IDs únicos.
- Estudiante: 7 definiciones, 7 IDs únicos.
- Padre/Familia: 13 definiciones, 13 IDs únicos.
- Secretaría: 261 definiciones, 261 IDs únicos.
- Otros: 743 definiciones, 741 IDs únicos (2 duplicados consolidados).
- **Total observado:** 1,530 encabezados de tarea y 1,528 IDs únicos dentro de cada área, con dos duplicados confirmados en Otros.
- Este total no se compara todavía con los 1,351 IDs históricos del Plan Maestro ni entre áreas; las colisiones semánticas con IDs distintos siguen pendientes. No se declara deduplicación global terminada.


## Registro de continuidad y cotejo cruzado — IMA-ITER-20261205-009

**Reanudación:** 2026-12-05. La sesión anterior terminó sin cambios en el repositorio porque se alcanzó el límite de llamadas del conector durante la lectura por lotes. Estado comprobado al reanudar: rama `NG_beta_0.0.0.1_work`, HEAD de entrada `4ec56932c5a3dfe4ba998fe01dc82dcf8b8f6a43`. En aquella sesión no se modificaron archivos, no se creó commit/checkpoint y no se ejecutaron pruebas; por tanto, se registra como interrupción operativa, no como tarea cerrada ni evidencia PASS. Se reutilizan los inventarios y barridos ya existentes.

### Cotejo semántico Contabilidad — pares confirmados entre registros fuente

Se compararon los bloques completos disponibles, sus criterios, componentes, dependencias y su presencia en el mapa histórico del Plan Maestro (71 partes):

| ID canónico propuesto | Alias de origen | Coincidencia comprobada | Tratamiento |
|---|---|---|---|
| TASK-012 | F18-TASK01 | Mismo defecto y resultado: recepción parcial, acumulación por partida, saldo pendiente y cierre solo al completar cantidades conformes. Ambos afectan `recordPurchaseReceipt`, `OrdenesCompra` y `RecepcionesCompra`. TASK-012 contiene más detalle sobre incidencias, devoluciones, Kardex e idempotencia. | Duplicado funcional. Conservar TASK-012 como ID canónico propuesto y F18-TASK01 como alias; integrar toda la especificación adicional y la evidencia histórica de F18-TASK01. |
| TASK-013 | F18-TASK02 | Mismo motor de conciliación orden–recepción–factura, mismos componentes y resultado de bloquear obligaciones con diferencias no autorizadas. TASK-013 contiene requisitos adicionales de comparación por partida, proveedor, cantidades, precios, impuestos y cargos. | Duplicado funcional. Conservar TASK-013 como ID canónico propuesto y F18-TASK02 como alias; integrar íntegramente los requisitos de ambos registros. |
| TASK-016 | F18-TASK06 | Mismo ciclo de cuentas por pagar: abonos parciales, saldo, notas de crédito, vencimientos y bloqueo de pagos sin conciliación satisfactoria. TASK-016 incorpora requisitos de registro, asientos, reversos, idempotencia y controles adicionales procedentes de AUD-NG-046 y siguientes. | Duplicado funcional con hallazgos adicionales. Conservar TASK-016 como ID canónico propuesto y F18-TASK06 como alias; incorporar todos los hallazgos AUD-NG vinculados sin reducirlos al resumen de F18-TASK06. |

### Verificación contra el mapa histórico del Plan Maestro

- Parte histórica 012: aparecen F18-TASK01 y F18-TASK06.
- Parte histórica 016: aparecen F18-TASK02, TASK-012 y TASK-013.
- Parte histórica 017: aparece TASK-016.
- La presencia de ambos IDs en el mapa histórico confirma que la duplicación está representada en el Plan Maestro, no solo en los backlogs fuente. La clasificación se basa en los bloques de requisitos, no únicamente en el título.
- Dependencias a normalizar en el registro canónico: TASK-013 depende de TASK-012 (origen F18-TASK01); TASK-016 depende de TASK-013 (origen F18-TASK02). Mantener los nombres originales en la trazabilidad histórica y usar el ID canónico en dependencias operativas nuevas.

### Salvaguardas de migración

1. No borrar ni alterar las fuentes departamentales ni las 71 partes históricas.
2. No heredar estados históricos de completado: los tres registros permanecen pendientes de revalidación Ciclo 4.
3. Fusionar los requisitos completos y criterios de aceptación; la tabla anterior es una decisión de identidad, no sustituto de las especificaciones.
4. Conservar cada AUD-NG de TASK-016 como requisito trazable, incluyendo sus criterios, archivos y dependencias.
5. No declarar C4-003 completada: resta cotejar los demás cruces semánticos entre las siete áreas, las 71 partes del Plan Maestro y los 92 IDs únicos del registro migrado; además debe verificarse que cada requisito tenga un destino canónico.

**Resultado de esta iteración:** tres pares de duplicados funcionales identificados y trazados contra el mapa histórico. C4-003 continúa EN EJECUCIÓN. No se retiraron IDs ni fuentes. Siguiente trabajo: integrar los requisitos completos de estos pares en los registros oficiales y continuar el cotejo cruzado sin repetir los barridos departamentales ya ejecutados.


### Precisión de clasificación tras revisar los bloques completos

La clasificación inicial como “duplicado funcional” requiere dos matices porque los requisitos originales contienen diferencias materiales:

- **TASK-012 / F18-TASK01 — solapamiento del mismo entregable con conflicto de aceptación.** TASK-012 permite que una sobre-recepción sea restringida o requiera autorización excepcional documentada; F18-TASK01 formula el criterio como prohibición de superar cantidades autorizadas. La excepción no puede eliminarse ni darse por aprobada: queda como conflicto explícito a resolver con la fuente normativa/funcional aplicable.
- **TASK-013 / F18-TASK02 — solapamiento del mismo motor con conflicto de tolerancias.** F18-TASK02 bloquea discrepancias de precio superiores a 0%; TASK-013 contempla tolerancias monetarias parametrizables para redondeo (ejemplo ±L 0.05), sin tolerar cantidades no recibidas. Debe definirse el umbral y su configuración sin debilitar el bloqueo por cantidades.
- **TASK-016 / F18-TASK06 — mismo entregable ampliado.** TASK-016 contiene la especificación extensa de pagos parciales, saldos, notas de crédito, vencimientos y asientos, además de los hallazgos AUD-NG-046 y siguientes. F18-TASK06 es una definición más breve del mismo ciclo. No se ha identificado contradicción en el alcance revisado; deben conservarse todas las extensiones AUD-NG.

Por tanto, los tres pares se clasifican como **mismo entregable / alias candidato**, pero los dos primeros mantienen conflictos de aceptación abiertos. No se autoriza todavía la fusión final ni la eliminación de ningún ID. La propuesta de ID canónico queda provisional hasta concluir el cotejo global y comprobar que no existe una definición canónica anterior en otra parte del Plan Maestro.


### Barrido dirigido de las 71 partes históricas del Plan Maestro

Se revisaron los 71 blobs históricos del Plan Maestro para las seis claves de los tres pares anteriores (`TASK-012`, `TASK-013`, `TASK-016`, `F18-TASK01`, `F18-TASK02`, `F18-TASK06`). Las coincidencias se localizaron en:
- Parte histórica 012: F18-TASK01 y F18-TASK06.
- Parte histórica 016: F18-TASK02, TASK-012 y TASK-013.
- Parte histórica 017: TASK-016.
- Partes históricas 001–011 y 018–071: no se encontraron coincidencias de esas seis claves.

Este barrido valida dónde aparecen las claves dentro del Plan Maestro histórico; no sustituye el cotejo semántico global de las 1,530 definiciones departamentales ni la reconciliación de los otros IDs del registro migrado. No se altera el contenido histórico.


### Hallazgo de integridad del índice del Plan Maestro

El árbol de la rama contiene también las partes activas 015–020, que no estaban listadas en `PLAN_MAESTRO_CICLO4_INDICE.md`. Se verificó su contenido y tamaño:
- Parte 015 (15,168 caracteres): plan de migración PROC-IMA-001, Fases A/C.
- Parte 016 (14,808): planes PROC-IMA-001 de migración documental.
- Parte 017 (16,018): planes PROC-IMA-001 y migración de backlogs departamentales.
- Parte 018 (13,052): AUD-NG-393, EXAM y TASK-153 C3.083–C3.085.
- Parte 019 (16,025): TASK-153 C3.077–C3.080 y avances relacionados.
- Parte 020 (17,410): TASK-153, pruebas E2E y privacidad de preview.

Estas partes no contienen las claves TASK-012/TASK-013/TASK-016 ni sus aliases F18; no duplican los nuevos registros canónicos. Su omisión del índice es un defecto de navegación/trazabilidad, no motivo para recrearlas o moverlas. Se deben agregar al índice sin modificar sus contenidos. Las nuevas fichas de consolidación C4-003 usarán las partes 021 en adelante.


### Segundo grupo de consolidaciones — nómina y compensaciones de Contabilidad

Se compararon los bloques completos de TASK-009/010/011 con F17-TASK03/04/05, sus dependencias y hallazgos de auditoría. Los tres pares describen el mismo entregable; los registros F17 amplían la especificación y se conservan como aliases, no como tareas independientes:

| ID canónico provisional | Alias | Resultado | Extensiones que se conservan |
|---|---|---|---|
| TASK-009 | F17-TASK03 | Mismo cálculo de aportaciones patronales | Versionado de bases/tasas por vigencia, asiento de gasto/pasivo, reportes por empleado/departamento/período, AUD-NG-022 y AUD-NG-141 |
| TASK-010 | F17-TASK04 | Mismo motor ISR progresivo/anualizado | Proyección por meses restantes, descuento de retenciones previas, deducciones y parámetros versionados; AUD-NG-021 y AUD-NG-141 |
| TASK-011 | F17-TASK05 | Mismo procesamiento 13º/14º mes | Intervalos contractuales, cálculo proporcional, boleta PDF real, asiento diferenciado y prevención de fallback patronal; AUD-NG-028 |

**Mapa histórico del Plan Maestro:** TASK-009/TASK-010 y F17-TASK03/F17-TASK04 aparecen en la parte histórica 012; TASK-011/F17-TASK05 aparecen en la parte histórica 023. Se revisaron las 71 partes para estas seis claves; no se encontraron apariciones en las demás partes. La consolidación se registra en la parte activa 023.

**Conflictos y cautelas:**
- No se detectó una contradicción funcional entre los pares; los registros F17 agregan detalle y hallazgos.
- Las tasas aproximadas IHSS patronal ~7.2%, RAP 1.5%, INFOP 1.0%, deducción médica histórica L 40,000 y tramos ISR exento/15%/20%/25% son datos de referencia histórica, no valores vigentes confirmados. Deben verificarse con publicaciones oficiales por ejercicio y parametrizarse por fecha de vigencia; no codificarlos como constantes.
- TASK-011 dependía históricamente de F17-Task03; normalizar esa dependencia a TASK-009 en el mapa operativo, manteniendo el alias en la procedencia.
- Las tres tareas conservan prioridad P0 y estado PENDIENTE DE REVALIDACIÓN en Ciclo 4. No se heredaron cierres ni se retiraron fuentes.

**Acumulado de C4-003:** seis grupos de mismo entregable/alias identificados en Contabilidad (tres de compras/cuentas por pagar y tres de nómina/compensaciones). Los dos conflictos de aceptación de TASK-012/013 y la discrepancia de prioridad TASK-016/F18-TASK06 siguen abiertos. La deduplicación global continúa pendiente.


### Tercer grupo — duplicados entre Contabilidad y Dirección

- **TASK-007 / F17-TASK01:** mismo salario contractual dinámico por empleado/período. F17 amplía la gestión de contratos sucesivos no superpuestos y AUD-NG-019; se conserva TASK-007 como canónico provisional y F17-TASK01 como alias.
- **TASK-008 / F17-TASK02:** mismo ingreso de novedades aprobadas al cálculo de nómina. F17 amplía recargos por tipo de jornada e incapacidades/subsidios (AUD-NG-020); se conserva TASK-008 y F17-TASK02 como alias. La diferencia reportada entre factor 1.25 y recargos 25/50/75 permanece abierta y el factor 1.25 no apareció en el bloque TASK-008 consultado; verificar fuente original y norma antes de decidir.
- **F17-TASK06:** no es duplicado de TASK-011. Su alcance es amortización mensual de préstamos/anticipos ordinarios; TASK-011 solo coordina anticipos específicos de 13º/14º mes. Mantener F17-TASK06 independiente con relación RELATED_TO TASK-011.

Mapa histórico: TASK-007/008 en parte 012; F17-TASK02 en parte 004 y referencias de ampliación en partes 027/029; F17-TASK01 y F17-TASK06 en parte 013. Las claves fueron buscadas en las 71 partes; no se hallaron apariciones adicionales. Las fichas consolidadas y la relación independiente se registran en parte activa 024.

**Acumulado provisional:** ocho pares de mismo entregable/alias de Contabilidad y cruces con Dirección, más una relación funcional independiente. C4-003 continúa EN EJECUCIÓN; el resto de las áreas y el cotejo global siguen pendientes.


### Corrección de identidad — amortización de préstamos

La clasificación previa de F17-TASK06 como independiente se corrige: el barrido de los 30 segmentos de Contabilidad localizó TASK-174, cuyo alcance coincide con la amortización mensual de préstamos/anticipos descrita por F17-TASK06. El ID canónico provisional es TASK-174 y F17-TASK06 queda como alias. TASK-174 es distinto de TASK-011; solo se relaciona con él para coordinar anticipos específicos de 13º/14º mes. El Plan Maestro histórico contiene F17-TASK06 en parte 013, TASK-174 en parte 017 y evidencia C1.703 en parte 057. La ficha corregida está en parte activa 024. No se elimina ningún ID ni fuente.

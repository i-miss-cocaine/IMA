# Plan Maestro IMA — Ciclo 4, parte activa 016
**Migración íntegra de planes PROC-IMA-001, grupo 1/2.** Estados C3 son historia; C4-001 gobierna su revalidación.



---

<!-- Fuente: Auditoría/PLAN_PROC-IMA-001_BETA_TEST_C3.060.md -->

# Plan — PROC-IMA-001 / Fase C-9 — beta_test.txt

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_BETA_TEST_C3.060.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Recuperar el registro de verificaciones beta.
2. Dividir en 8 segmentos contiguos.
3. Comprobar la concatenación exacta.
4. Reemplazar el archivo original por un índice que conserva las limitaciones beta.
5. Publicar la migración en un commit Git atómico.

## Aceptación
- 8 segmentos exactos; máximo 16,000 caracteres.
- Índice de 915 caracteres.
- Total preservado: 112,669 caracteres.
- No se altera ningún estado de prueba ni se declara ejecución beta inexistente.

## Resultado
**CERRADA — C3.060.** Siguiente: `changueslogs.txt`.


---

<!-- Fuente: Auditoría/PLAN_PROC-IMA-001_CHANGUEALOGS_LEGACY_C3.056.md -->

# Plan — PROC-IMA-001 / Fase C-5 — changuealogs_legacy.txt

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_CHANGUEALOGS_LEGACY_C3.056.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Recuperar el registro original.
2. Particionar en 20 segmentos contiguos.
3. Verificar concatenación exacta.
4. Sustituir la ruta original por índice enlazado.
5. Publicar la migración y sus documentos de control en un árbol/commit Git.

## Aceptación
- 20 segmentos exactos; máximo 16,000 caracteres.
- Índice de 1,850 caracteres.
- Total preservado: 315,574 caracteres.

## Resultado
**CERRADA — C3.056.** Siguiente: `Auditoría/legacy/completadas.md`.


---

<!-- Fuente: Auditoría/PLAN_PROC-IMA-001_CHANGUESLOGS_C3.061.md -->

# Plan — PROC-IMA-001 / Fase C-10 — changueslogs.txt

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_CHANGUESLOGS_C3.061.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Recuperar el changelog original.
2. Dividir en 42 segmentos contiguos.
3. Verificar concatenación exacta.
4. Sustituir la ruta original por índice con enlaces.
5. Publicar el lote en un commit Git atómico.

## Aceptación
- 42 segmentos exactos; máximo 15,995 caracteres.
- Índice de 2,759 caracteres.
- Total preservado: 662,492 caracteres.

## Resultado
**CERRADA — C3.061.** Siguiente: `docs/architecture/Plantillas/SACE/Mapa_Compatibilidad_SACE.md`.


---

<!-- Fuente: Auditoría/PLAN_PROC-IMA-001_COMPLETADAS_C3.057.md -->

# Plan — PROC-IMA-001 / Fase C-6 — completadas.md

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_COMPLETADAS_C3.057.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Recuperar el original.
2. Dividir en 29 segmentos contiguos.
3. Comprobar la concatenación exacta.
4. Sustituir la ruta original por un índice.
5. Publicar en un árbol Git atómico.

## Aceptación
- 29 segmentos exactos; máximo 15,992 caracteres.
- Índice de 2,295 caracteres.
- Total preservado: 448,004 caracteres.
- Sin cambios en los estados históricos.

## Resultado
**CERRADA — C3.057.** Siguiente: `METODOLOGIA_DESARROLLO.md`.


---

<!-- Fuente: Auditoría/PLAN_PROC-IMA-001_COMPLETADAS_LEGACY_C3.053.md -->

# Plan — PROC-IMA-001 / Fase C-2 — Registro de tareas completadas legacy

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_COMPLETADAS_LEGACY_C3.053.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Recuperar original y ubicar límites semánticos de secciones.
2. Crear tres segmentos contiguos.
3. Leer y comparar cada segmento con su origen.
4. Sustituir la ruta original por índice.
5. Registrar auditoría, plan y checkpoint.

## Aceptación
- Tres segmentos exactos: 7,588 / 14,609 / 10,335 caracteres.
- Índice de 673 caracteres.
- Total preservado: 32,532 caracteres.
- Se mantiene la advertencia de que los estados son históricos.

## Resultado
**CERRADA — C3.053.** Siguiente: `Auditoría/legacy/Pendientes.md`.


---

<!-- Fuente: Auditoría/PLAN_PROC-IMA-001_CONTEXTO_B1_C3.043.md -->

# Plan — PROC-IMA-001 / Fase B-1 — Contexto personal histórico

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_CONTEXTO_B1_C3.043.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Recuperar el original desde la rama autorizada.
2. Dividir en segmentos contiguos de máximo 16,000 caracteres, respetando saltos de línea cuando fue posible.
3. Crear cinco archivos bajo `Auditoría/Contexto_personal_Historico/Contexto_personal_legacy/`.
4. Verificar concatenación local, conteos Unicode y orden.
5. Reemplazar el original por un índice que apunta a las cinco partes.
6. Registrar auditoría, checkpoint y commit.

## Criterios de aceptación
- Ruta original conservada como índice menor de 20,000 caracteres.
- Cinco partes legacy, todas menores de 20,000 caracteres.
- Contenido reconstruido en orden y longitud total igual a 69,387 caracteres.
- No alterar información histórica ni estados de tareas.
- Registrar las pruebas no ejecutadas explícitamente.

## Resultado
**CERRADA — C3.043.** Índice de 1048 caracteres; cinco partes de 15691, 15943, 15775, 15835, 6143 caracteres. Siguiente: Fase B-2, partes históricas 01–07.

---

<!-- Fuente: Auditoría/PLAN_PROC-IMA-001_CONTEXTO_PARTE01_C3.044.md -->

# Plan — PROC-IMA-001 / Fase B-2.1 — Contexto histórico, parte 01

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_CONTEXTO_PARTE01_C3.044.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia
1. Leer el original desde la rama de trabajo.
2. Particionar en diez segmentos contiguos de hasta 16,000 caracteres.
3. Crear los diez segmentos en `legacy/Parte_01/`.
4. Leer de vuelta cada segmento y compararlo con el fragmento de origen.
5. Sustituir el archivo original por un índice con enlaces y longitudes.
6. Registrar auditoría, checkpoint e índices operativos.

## Aceptación
- Diez segmentos bajo 20,000 caracteres.
- Ruta original como índice bajo 20,000 caracteres.
- Comparación exacta segmento por segmento, preservando el total de 149,999 caracteres.
- Sin cambios en el contenido o estado de otras partes históricas.

## Resultado
**CERRADA — C3.044.** Diez segmentos (máximo 15,981 caracteres); índice de 1,052 caracteres. Siguiente: parte histórica 02.


---

<!-- Fuente: Auditoría/PLAN_PROC-IMA-001_CONTEXTO_PARTE02_C3.045.md -->

# Plan — PROC-IMA-001 / Fase B-2.2 — Contexto histórico, parte 02

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_CONTEXTO_PARTE02_C3.045.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Recuperar el original de la rama autorizada.
2. Dividir en diez fragmentos contiguos de hasta 16,000 caracteres.
3. Crear diez archivos legacy y comparar cada uno con su segmento de origen.
4. Reemplazar el original por índice con enlaces y longitudes.
5. Registrar auditoría, checkpoint e índices operativos.

## Aceptación
- Diez fragmentos exactos, máximo 15,985 caracteres.
- Índice de 1,050 caracteres en la ruta original.
- Total original preservado: 149,927 caracteres.
- Ningún cambio de contenido en otras partes o estados históricos.

## Resultado
**CERRADA — C3.045.** Siguiente: parte histórica 03.


---

<!-- Fuente: Auditoría/PLAN_PROC-IMA-001_CONTEXTO_PARTE03_C3.046.md -->

# Plan — PROC-IMA-001 / Fase B-2.3 — Contexto histórico, parte 03

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_CONTEXTO_PARTE03_C3.046.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Recuperar original y dividirlo en diez fragmentos contiguos.
2. Crear los diez fragmentos bajo `legacy/Parte_03/`.
3. Recuperar desde GitHub y comparar cada fragmento con su origen.
4. Sustituir el original por un índice enlazado.
5. Registrar auditoría, plan y checkpoint.

## Aceptación
- Diez fragmentos exactos; máximo 16,001 caracteres.
- Índice de 1,050 caracteres.
- Total original preservado: 149,894 caracteres.
- Sin alterar otras partes o estados históricos.

## Resultado
**CERRADA — C3.046.** Siguiente: parte histórica 04.


---

<!-- Fuente: Auditoría/PLAN_PROC-IMA-001_CONTEXTO_PARTE04_C3.047.md -->

# Plan — PROC-IMA-001 / Fase B-2.4 — Contexto histórico, parte 04

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_CONTEXTO_PARTE04_C3.047.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Recuperar el original y dividirlo en diez segmentos contiguos.
2. Crear los diez archivos legacy.
3. Recuperar y comparar cada segmento con su origen.
4. Sustituir la ruta original por índice enlazado.
5. Registrar auditoría, plan y checkpoint.

## Aceptación
- Diez segmentos exactos; máximo 15,997 caracteres.
- Índice de 1,050 caracteres.
- Total preservado: 149,821 caracteres.
- Sin alterar otras partes históricas ni sus estados.

## Resultado
**CERRADA — C3.047.** Siguiente: parte histórica 05.


---

<!-- Fuente: Auditoría/PLAN_PROC-IMA-001_CONTEXTO_PARTE05_C3.048.md -->

# Plan — PROC-IMA-001 / Fase B-2.5 — Contexto histórico, parte 05

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_CONTEXTO_PARTE05_C3.048.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Recuperar el original y segmentar en diez fragmentos contiguos.
2. Crear los diez archivos legacy.
3. Leer de vuelta y comparar cada fragmento con el origen.
4. Sustituir la ruta original por índice.
5. Registrar auditoría, plan y checkpoint.

## Aceptación
- Diez fragmentos exactos; máximo 15,978 caracteres.
- Índice de 1,050 caracteres.
- Total preservado: 149,911 caracteres.
- Sin modificar contenido de otras partes históricas.

## Resultado
**CERRADA — C3.048.** Siguiente: parte histórica 06.


---

<!-- Fuente: Auditoría/PLAN_PROC-IMA-001_CONTEXTO_PARTE06_C3.049.md -->

# Plan — PROC-IMA-001 / Fase B-2.6 — Contexto histórico, parte 06

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_CONTEXTO_PARTE06_C3.049.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Recuperar original y segmentar en diez fragmentos contiguos.
2. Crear diez archivos legacy.
3. Recuperar y comparar cada fragmento con el origen.
4. Sustituir ruta original por índice.
5. Registrar auditoría, plan y checkpoint.

## Aceptación
- Diez fragmentos exactos; máximo 16,000 caracteres.
- Índice de 1,050 caracteres.
- Total preservado: 149,918 caracteres.
- Sin cambios a otras partes históricas.

## Resultado
**CERRADA — C3.049.** Siguiente: parte histórica 07.


---

<!-- Fuente: Auditoría/PLAN_PROC-IMA-001_CONTEXTO_PARTE07_C3.050.md -->

# Plan — PROC-IMA-001 / Fase B-2.7 — Contexto histórico, parte 07

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_CONTEXTO_PARTE07_C3.050.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Recuperar original y dividir en cuatro fragmentos contiguos.
2. Crear cuatro archivos legacy.
3. Recuperar y comparar cada fragmento con el origen.
4. Sustituir ruta original por índice.
5. Registrar auditoría, plan y checkpoint.

## Aceptación
- Cuatro fragmentos exactos; máximo 15,918 caracteres.
- Índice de 606 caracteres.
- Total preservado: 54,336 caracteres.
- Sin alterar otras partes históricas.

## Resultado
**CERRADA — C3.050.** Siguiente: revalidación del inventario pendiente.


---

<!-- Fuente: Auditoría/PLAN_PROC-IMA-001_INSTRUCCIONES_C3.064.md -->

# Plan — PROC-IMA-001 / Fase C-13 — Instrucciones.txt

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_INSTRUCCIONES_C3.064.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Recuperar el documento original.
2. Dividir por encabezados principales en cuatro segmentos.
3. Verificar la concatenación exacta.
4. Sustituir la ruta original por índice con precedencia normativa explícita.
5. Publicar en árbol Git atómico.

## Aceptación
- Cuatro segmentos exactos; máximo 9,478 caracteres.
- Índice de 908 caracteres.
- Total preservado: 27,340 caracteres.
- No se adopta la adenda histórica de commit único como norma vigente.

## Resultado
**CERRADA — C3.064.** Siguiente: `js/Banco_Preguntas/NORMAS_Y_DISEÑO_REACTIVOS.md`.


---

<!-- Fuente: Auditoría/PLAN_PROC-IMA-001_INVENTARIO_ORGANIGRAMA_C3.051.md -->

# Plan — PROC-IMA-001 / Inventario y migración del organigrama — C3.051

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_INVENTARIO_ORGANIGRAMA_C3.051.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Obtener árbol Git completo y filtrar documentación textual.
2. Medir candidatos en caracteres Unicode; separar bytes de caracteres.
3. Mantener intacto el documento de arquitectura de 19,699 caracteres.
4. Particionar el organigrama en tres secciones semánticas.
5. Crear los segmentos legacy, verificar su igualdad exacta y sustituir el original por un índice.
6. Registrar auditoría, plan, checkpoint y estado de tareas.

## Criterios de aceptación
- Inventario de 22 archivos sobre el límite antes de la migración.
- Tres segmentos exactos del organigrama: 10,984 / 17,643 / 14,079 caracteres.
- Índice original de 890 caracteres.
- Ningún segmento ni documento creado supera 20,000 caracteres.
- El carácter no aprobado de la propuesta institucional se conserva.

## Resultado
**CERRADA — C3.051.** Inventario validado; 21 archivos pendientes estimados. Siguiente unidad: `Auditoría/PLAN-IMA-001_UNIDADES_FUNCIONALES.md` (22,226 caracteres).


---

<!-- Fuente: Auditoría/PLAN_PROC-IMA-001_MAPA_DEPENDENCIAS_C3.072.md -->

# Plan — PROC-IMA-001 / Fase C-21 — MapaDependencias.md

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_MAPA_DEPENDENCIAS_C3.072.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Recuperar el mapa original.
2. Detectar encabezados fuera de bloques de código.
3. Crear 36 fragmentos, usando encabezados o saltos de línea como límites.
4. Comprobar reconstrucción exacta.
5. Sustituir la ruta original por índice histórico y publicar en árbol Git atómico.

## Aceptación
- 36 segmentos exactos; máximo 15,990 caracteres.
- Índice de 2,722 caracteres.
- Total preservado: 550,384 caracteres.
- No se declara vigente ninguna relación o estado del snapshot.

## Resultado
**CERRADA — C3.072.** Siguiente: revalidación global final del inventario documental.


---

<!-- Fuente: Auditoría/PLAN_PROC-IMA-001_MAPA_SACE_C3.062.md -->

# Plan — PROC-IMA-001 / Fase C-11 — Mapa de compatibilidad SACE

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_MAPA_SACE_C3.062.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia ejecutada
1. Recuperar el análisis original.
2. Dividir por límites semánticos antes de secciones 7, 12, 18 y 20.
3. Verificar concatenación exacta.
4. Sustituir el original por un índice que conserva advertencias de compatibilidad no certificada.
5. Publicar segmentos y documentos de control en un commit Git atómico.

## Aceptación
- Cinco segmentos exactos; máximo 12,295 caracteres.
- Índice de 848 caracteres.
- Total preservado: 39,653 caracteres.
- No se cambia el estado candidato ni se habilita exportación productiva.

## Resultado
**CERRADA — C3.062.** Siguiente: `docs/architecture/repository-inventory.md`.

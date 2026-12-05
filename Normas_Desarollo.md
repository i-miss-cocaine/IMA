# IMA — Norma de Desarrollo Ágil, Seguro y Continuo (NDASC)

**Versión:** 1.9  
**Vigencia:** 2026-12-05  
**Repositorio:** `i-miss-cocaine/IMA`  
**Rama exclusiva de trabajo:** `NG_beta_0.0.0.1_work`  
**Rama base:** `NG_beta_0.0.0.1` (solo lectura)

## 1. Autoridad normativa
Este archivo es el punto de entrada normativo único de IMA. Sus reglas y los cuatro anexos incorporados por referencia forman conjuntamente la NDASC. Los anexos se conservan en `Auditoría/legacy` para preservar el texto histórico íntegro; no son reglas descartadas. Si existe contradicción, prevalece esta versión 1.8 y sus reglas explícitas de actualización.

## 2. Ciclo obligatorio antes de cada tarea
1. Comprender todos los requisitos técnicos/funcionales y criterios de aceptación.
2. Verificar repositorio, rama autorizada, HEAD, estado, archivos, dependencias y consumidores.
3. Realizar **una única auditoría integrada por tarea**, suficiente para identificar brechas, riesgos, dependencias, criterios de aceptación y pruebas necesarias. La auditoría no debe convertirse en una fase repetitiva ni en una cadena de documentos.
4. Registrar una sola vez los hallazgos accionables y su evidencia en el registro de auditoría existente; vincularlos directamente con el plan de implementación.
5. Diseñar y registrar el plan de la tarea junto con esa auditoría, vinculando hallazgos, requisitos, archivos, cambios, pruebas y criterios de aceptación. No abrir una segunda auditoría para volver a examinar el mismo alcance.
6. **Iniciar la implementación inmediatamente después de cerrar la auditoría y el plan.** No esperar aprobaciones ni confirmaciones del usuario para decisiones técnicas ordinarias que estén dentro de la norma y del alcance autorizado.
7. Implementar todas las brechas verificadas de la tarea, sin repetir trabajo correcto ni dejar cambios para una iteración posterior cuando puedan completarse en la actual.
8. Revisar el diff y ejecutar las pruebas proporcionales al riesgo; corregir los fallos y repetir únicamente las pruebas afectadas.
9. Registrar resultados, checkpoint y commit de la unidad; **continuar inmediatamente con la siguiente tarea elegible en la misma iteración**, hasta completar las tareas pendientes o encontrar un bloqueo real.

### 2.1 Prohibición de auditorías repetitivas y prioridad de avance
- La cantidad ordinaria permitida es **una auditoría integrada por tarea**. Una vez documentados los hallazgos y el plan, la siguiente acción obligatoria es implementar; no se permite repetir auditorías generales, reabrir el análisis ya cerrado ni producir auditorías adicionales que no generen un cambio concreto.
- Solo se permite una revisión/auditoría adicional, acotada al hallazgo nuevo, cuando durante la implementación aparezca evidencia de un riesgo **material y no identificado** para seguridad, privacidad, integridad de datos, autorización o regresión grave. Debe explicarse qué evidencia nueva la justifica, qué decisión técnica depende de ella y cómo se reanuda la implementación. No se usa esta excepción para volver a revisar el alcance completo.
- Si una prueba falla, se corrige la causa y se repite la prueba afectada; **un fallo de prueba no autoriza por sí solo otra auditoría general**.
- La falta de acceso a un entorno, servicio o prueba externa se registra como BLOCKED/NOT RUN con su causa y alternativa verificable. No debe detener el trabajo independiente que sí puede ejecutarse.
- La prioridad operativa es **avanzar y terminar el proyecto**. La calidad, seguridad y cumplimiento se preservan mediante controles concretos, pruebas y evidencia, no acumulando ciclos de auditoría o documentación sin implementación.
- El responsable del desarrollo debe mantener una secuencia visible de tarea actual → cambio implementado → verificación → commit/checkpoint → siguiente tarea. No debe detenerse tras entregar únicamente un diagnóstico o una lista de recomendaciones cuando existen cambios autorizados y ejecutables.

## 3. Preservación de requisitos
La auditoría, el plan, la optimización o la migración documental nunca pueden eliminar, omitir, simplificar ni debilitar requisitos técnicos, funcionales, seguridad, privacidad, integridad, compatibilidad, accesibilidad o aceptación. Si un requisito no está claro, se registra como pendiente; no se reemplaza por una suposición.

## 4. Sesión, seguridad proporcional y economía de llamadas
- Verificar identidad y autorización en el límite de la acción. Reutilizar el actor/contexto autenticado durante la misma operación.
- No revalidar sesión, identidad ni permiso en cada helper, subfunción o dentro del lock de una misma operación, salvo requisito técnico explícito y verificable.
- Mantener las comprobaciones necesarias para acciones distintas y los controles mínimos de autenticación, autorización, aislamiento institucional, privacidad e integridad.
- Reutilizar resultados y objetos de servicio; agrupar lecturas/escrituras compatibles y evitar consultas, aperturas y llamadas interservicio duplicadas.
- No introducir protocolos personalizados, rondas adicionales ni capas avanzadas sin amenaza concreta, obligación normativa o requisito verificable.

## 5. Límite documental obligatorio
Ningún archivo de documentación, tareas, auditoría o checkpoint puede superar **20,000 caracteres Unicode**, incluidos los archivos de `legacy`. El conteo es por puntos de código Unicode, no por bytes. El objetivo de rollover es 16,000 caracteres.

Cuando un documento se aproxime al límite, detener el append y crear la siguiente parte numerada en un límite semántico. Al reemplazar un monolito, mantener su ruta original como índice compacto y trasladar el contenido anterior a `legacy` en partes de máximo 20,000 caracteres. No truncar, resumir ni cambiar estados de tareas por el mero traslado. Los índices deben enlazar todas las partes y conservar orden y trazabilidad.

La política detallada se encuentra en `Auditoría/POLITICA_TAMANO_DOCUMENTAL_Y_CHECKPOINTS.md` y forma parte de esta norma.

## 6. Política de checkpoints
Cada tarea o unidad funcional cerrada debe tener checkpoint antes de pasar a la siguiente. Debe incluir ID/fecha, repositorio/rama, HEAD de entrada y salida, tarea/alcance, auditoría, plan, archivos, pruebas con evidencia y estado PASS/FAIL/BLOCKED/NOT RUN, limitaciones beta/despliegue, commit funcional y siguiente tarea elegible.

Cada archivo de checkpoints debe permanecer en 20,000 caracteres o menos; crear una parte nueva antes del límite y actualizar el índice. El índice operativo mantiene los diez checkpoints más recientes; los anteriores se trasladan a histórico/legacy segmentados, sin borrar el historial Git ni perder contenido.

## 7. Rama y commits
Trabajar exclusivamente en `NG_beta_0.0.0.1_work`. La rama `NG_beta_0.0.0.1` es solo lectura. Cada unidad coherente debe terminar con revisión, pruebas, checkpoint y commit; nunca declarar una prueba ejecutada si no existe evidencia.

## 8. Anexos normativos incorporados
- [Parte 1 — secciones 1 a 6](Auditoría/legacy/Normas_Desarollo_legacy_Parte_01.md)
- [Parte 2 — secciones 7 a 17.4](Auditoría/legacy/Normas_Desarollo_legacy_Parte_02.md)
- [Parte 3 — secciones 17.5 a 17.8](Auditoría/legacy/Normas_Desarollo_legacy_Parte_03.md)
- [Parte 4 — sección 17.9](Auditoría/legacy/Normas_Desarollo_legacy_Parte_04.md)

Los anexos conservan los detalles previos de inspección, pruebas, seguridad, manejo de fallos, recuperación, despliegue Apps Script y procedimientos operativos. Esta versión compacta no los sustituye salvo en los puntos actualizados expresamente arriba.

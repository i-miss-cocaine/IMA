# Política de tamaño documental y checkpoints

**Código:** PROC-IMA-001 · **Vigencia:** 2026-12-04 · **Rama:** `NG_beta_0.0.0.1_work`  
**Norma vinculante:** `Normas_Desarollo.md` §§5–6.

## 1. Límite obligatorio
Ningún archivo de documentación, tareas, auditoría o checkpoint del repositorio —incluidos los que estén bajo `legacy`— puede superar **20,000 caracteres Unicode**. El conteo se realiza por puntos de código Unicode, no por bytes. El objetivo operativo de rollover es 16,000 caracteres para dejar margen a metadatos y referencias.

## 2. Particionado y conservación
- No se continúa escribiendo un archivo que alcance 16,000 caracteres si la siguiente entrada puede acercarlo al límite; se crea la siguiente parte numerada antes de superar 20,000.
- Se corta por secciones, tareas o entradas completas. No se truncan textos ni se sustituyen registros por resúmenes.
- Cuando se reemplaza un monolito, el path original se convierte en un índice menor de 20,000 caracteres; el contenido anterior se mueve a `legacy` en partes numeradas, cada una también menor o igual a 20,000 caracteres.
- Los índices mantienen enlaces a todas las partes y registran su orden, rango/tema y condición (activo o histórico). Mover un registro no cambia su estado de tarea.
- No se crean copias paralelas innecesarias: el índice es el punto de entrada y las partes son la fuente del contenido.

## 3. Política de checkpoints
Cada tarea o unidad funcional se cierra con un checkpoint individual, antes de pasar a la siguiente. El checkpoint debe registrar como mínimo: ID y fecha; repositorio/rama; HEAD de entrada y de salida; tarea y alcance cerrado; referencias de auditoría y plan; archivos cambiados; pruebas ejecutadas con resultado PASS/FAIL/BLOCKED/NOT RUN y evidencia; limitaciones de beta/despliegue; commit funcional; siguiente tarea elegible.

Cada archivo de checkpoints respeta el límite de 20,000 caracteres. Se crea una nueva parte numerada antes de superar el límite y se actualiza el índice en el mismo ciclo. El índice operativo conserva los diez checkpoints más recientes; los anteriores se trasladan al histórico/legacy en partes limitadas, sin borrar la historia Git ni perder el contenido.

## 4. Auditoría y cumplimiento
La migración de archivos existentes es una tarea explícita, con auditoría, hallazgos y plan previos. Se inventarían los archivos por tamaño, se preserva el contenido y se verifica el conteo de cada parte tras el cambio. No se declarará cumplimiento total mientras exista un archivo de las categorías reguladas por encima del límite.

Esta política no autoriza a simplificar ni eliminar requisitos técnicos, funcionales, de seguridad, privacidad, integridad o aceptación. La economía de llamadas y el tamaño documental no justifican omitir evidencia ni perder trazabilidad.

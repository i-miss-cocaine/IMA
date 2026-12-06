# Plan Maestro IMA — Ciclo 4, parte activa 059
**Tarea matriz:** C4-002 / TASK-153 · Criterio 3 (búsquedas/listados) · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## TASK-153 — impedir enumeración de usuarios, noticias y trámites en búsqueda omnibox sin consulta

### Investigación comparativa
- Google Workspace Admin SDK Directory API: la búsqueda de usuarios se realiza con una cláusula `query` sobre atributos concretos; la lista admite selección de campos/proyección y paginación. Referencias: https://developers.google.com/workspace/admin/directory/v1/guides/search-users y https://developers.google.com/workspace/admin/directory/reference/rest/v1/users/list
- Google Drive API: la búsqueda utiliza expresiones `q` con campos, operadores y condiciones explícitas; la consulta no se interpreta como una solicitud general de todos los archivos. Referencia: https://developers.google.com/workspace/drive/api/guides/search-files
- Decisión para IMA: los filtros de grado/año/estado/sección pueden producir resultados de expedientes autorizados, pero no deben convertir un query vacío en un listado general de usuarios, noticias ni trámites. El DNI se mantiene enmascarado en omnibox; el acceso detallado requiere el flujo/permiso de expediente correspondiente.

### Hallazgo confirmado
`searchGlobalOmnibox` aceptaba búsquedas sin texto cuando se recibía algún filtro de grado/año/estado. En ese caso, la coincidencia de cadena vacía era verdadera para todos los usuarios, noticias y trámites; la respuesta podía incluir hasta el límite de resultados registros de directorio con nombre, email y rol, aunque el usuario solo hubiera solicitado filtrar expedientes por grado. Además:
- `filterSeccion` no estaba incluido en la condición que permitía búsquedas basadas solo en filtros, por lo que se descartaba una búsqueda válida por sección.
- El DNI completo se mostraba a roles predefinidos por nombre y ámbito institucional, sin una autorización explícita específica para revelar ese dato.

### Implementación aplicada
- Archivo: `backend/user-service/Code.gs`.
- Se incluye `filterSeccion` en la condición de búsqueda sin texto.
- El directorio de usuarios solo se consulta cuando `normQuery.length >= 2`, además de exigir permiso dinámico `getUserInfo`, ámbito institucional y filtro por ownership departamental.
- Noticias y trámites solo se incorporan cuando existe consulta de al menos dos caracteres. Los filtros sin texto quedan limitados a expedientes que cumplen los filtros y el ámbito autorizado.
- El DNI queda enmascarado para todos los roles en resultados omnibox. No se infiere autorización para revelar PII a partir del nombre del rol o de `institutionWide`.

### Mapa requisito → hallazgo → cambio → verificación
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Búsqueda sin texto no enumera usuarios | `indexOf("")` coincidía con todo el directorio | Directorio condicionado a consulta de 2+ caracteres | Diff `216acd5682ede5b5a8bf2abae9b428b33041d13c` |
| Filtros de expediente funcionan sin query | `filterSeccion` no abría el flujo | Filtro sección agregado al gate inicial | Diff del commit |
| Búsqueda sin texto no enumera noticias/trámites | Ambos recorridos aceptaban cadena vacía | Se omiten esos dominios sin query | Diff del commit |
| PII minimizada | DNI completo dependía de nombres de rol | Enmascaramiento incondicional en omnibox | Diff del commit |
| Directorio requiere permiso explícito | Directorio requiere `getUserInfo` y ámbito | Se conserva gate dinámico y ownership | Código existente + diff |

### Verificación y límites
- Revisión manual del diff: se verificaron los cuatro cambios y que el filtro de expedientes conserva sus condiciones de ownership/department.
- **BLOCKED:** escenarios manuales en interfaz desplegada con usuarios de dos departamentos y roles distintos no disponibles en esta sesión.
- **NOT RUN:** Node.js, CLI, suites automatizadas y GitHub Actions, conforme a NDASC 1.12 §2.3.
- Escenarios manuales pendientes: (1) query vacío + grado/sección: solo expedientes autorizados; (2) query vacío + año/estado: no usuarios/noticias/trámites; (3) query de 2+ caracteres con permiso getUserInfo: directorio solo de ownership autorizado; (4) rol Administrador/Director: DNI sigue enmascarado; (5) rol sin getAdministrativeRequests: no aparecen trámites.

### Estado
Criterio 3 de TASK-153 sigue parcialmente abierto: este cambio cubre el riesgo de enumeración omnibox sin texto; faltan validar los demás listados/búsquedas y la matriz de roles globales (criterio 6). TASK-153 no se cierra.

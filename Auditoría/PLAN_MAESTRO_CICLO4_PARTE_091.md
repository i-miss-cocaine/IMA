# Plan Maestro IMA — Ciclo 4, parte activa 091
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance
Reducir la duración habitual del ScriptLock de getOrCreatePrivateAttachmentFolder_ sin permitir carpetas duplicadas, reutilizar IDs ajenos, aceptar carpetas compartidas ni perder recuperación de IDs obsoletos.

## Investigación comparativa
- Google Apps Script Properties Service: https://developers.google.com/apps-script/reference/properties/properties-service — ScriptProperties permite conservar un ID estable del recurso compartido entre ejecuciones del mismo proyecto.
- Google Apps Script Lock Service: https://developers.google.com/apps-script/reference/lock/lock — el lock se conserva solo en el camino de inicialización/reparación, donde la comprobación de existencia y la creación deben ser atómicas frente a otras ejecuciones.
- Google Drive Folder: https://developers.google.com/apps-script/reference/drive/folder — getSharingAccess(), isTrashed(), getName() y getId() permiten validar el recurso persistido fuera de la sección crítica.

## Auditoría
1. getOrCreatePrivateAttachmentFolder_ mantenía ScriptLock para cada llamada y ejecutaba getRootFolder, getFoldersByName, createFolder y comprobaciones de privacidad dentro del lock, incluso cuando la carpeta ya existía.
2. El recurso es un singleton compartido por nombre. Sin un ID persistido, dos ejecuciones que no encuentran carpeta podrían crear duplicados; la inicialización debe permanecer serializada.
3. La validación de una carpeta ya creada no necesita exclusión global: puede hacerse con el ID persistido fuera del lock. El lock se requiere solo si el ID falta o quedó obsoleto y hay que buscar/reparar/crear.
4. enqueueDriveRecovery_ no toma ScriptLock; la ruta de recuperación de fallo de privacidad no introduce lock reentrante.

## Implementación
Archivo: backend/user-service/Code.gs.
- Se deriva una clave estable de ScriptProperties a partir del nombre de carpeta mediante SHA-256.
- Camino rápido: lee ID persistido, resuelve DriveApp.getFolderById fuera del lock, valida que la carpeta exista, no esté en papelera, conserve el nombre esperado y siga siendo PRIVATE; devuelve sin adquirir ScriptLock.
- Camino de inicialización/reparación: adquiere ScriptLock, vuelve a leer la propiedad, reutiliza el ID que otra ejecución pudo persistir mientras esperaba o, si sigue ausente/obsoleto, elimina solo el ID obsoleto, busca por nombre y crea si no existe.
- La creación conserva setSharing(PRIVATE, NONE) y falla cerrada si no puede confirmar privacidad; el ID se persiste antes de liberar.
- Si otra ejecución ganó la carrera, se libera el lock y se resuelve/valida el ID fuera del lock.
- Si el ID cacheado apunta a una carpeta compartida o a un nombre distinto, falla cerrada; no crea una carpeta sustituta que oculte una exposición de privacidad.
- Se añadió prueba contractual con vm y mocks para primer uso, reutilización sin lock, ID persistido concurrentemente, recuperación de ID obsoleto y carpeta compartida.

## Verificación
- PASS sintáctico V8: Code.gs y contrato completo.
- PASS estático: el fast path de DriveApp.getFolderById ocurre antes del lock; la lectura final de un ID publicado por otra ejecución ocurre después de releaseLock.
- PASS estático: root.getFoldersByName/createFolder/setSharing quedan dentro del lock solo en inicialización/reparación.
- Se añadieron cuatro pruebas de contrato de comportamiento para la caché y la carrera; NOT RUN.
- NOT RUN: Node CLI, node --check, ejecución de contratos/E2E y GitHub Actions.
- BLOCKED: prueba real Apps Script de dos ejecuciones simultáneas y validación de ScriptProperties/Drive con permisos de producción.
- El helper enqueueDriveRecovery_ no adquiere lock; la ruta de fallo no crea un lock reentrante.
- TASK-153 permanece EN EJECUCIÓN hasta validación beta manual.

## Siguiente tarea elegible
Auditar el grafo de llamadas indirectas del servicio USER para cualquier helper que haga DriveApp, UrlFetchApp o MailApp bajo ScriptLock; comprobar además las rutas de recuperación/rollback y los contratos de reserva/entrega frente a intercalaciones.

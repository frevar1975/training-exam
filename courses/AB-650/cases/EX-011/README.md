# AB-650 · Question 11 — Distribución a colaboración

Número de pregunta de origen: **11**. Identificador de carpeta: EX-011.
Duración: 15–20 min. Lab relacionado: tareas de administración de grupos y Microsoft Teams (diapositiva pendiente de correlación).
Tenant recomendado para la demo opcional: TENANT ANTIGUO (AB-650), o TENANT COPILOT MCT autorizado, sin usar el tenant Azure.

## Recorrido
1. Arquitectura: distinguir lista de distribución y grupo Microsoft 365.
2. Ejercicio independiente: elegir el tipo de grupo según cuatro escenarios, comparar capacidades y comprobar elegibilidad.
3. Pregunta final: elegir A, B, C o D. La solución se muestra después del intento.
4. Demo opcional: inspección real de una lista ficticia/dedicada y su elegibilidad. No se convierte nada desde el sitio ni desde el script.

## PowerShell 7

Modo local, sin credenciales:

    .\scripts\Test-ExamGroupUpgrade.ps1

Modo tenant, desde esta carpeta, en consola limpia y con permisos mínimos Exchange autorizados:

    $upn = Read-Host 'UPN autorizado'
    $tid = Read-Host 'Tenant ID (GUID)'
    $mail = Read-Host 'Correo exacto de la lista dedicada'
    .\scripts\Test-ExamGroupUpgrade.ps1 -Mode Tenant -ExpectedAccount $upn -ExpectedTenantId $tid -GroupEmail $mail

La consulta verifica identidad y tenant y no escribe en Exchange. Requiere ExchangeOnlineManagement e identidad con los permisos del cmdlet. No muestra lista completa de grupos; ante un resultado ambiguo valida el candidato en Exchange Admin Center.

## Ruta de demostración real (solo lista desechable)

1. Confirmar tenant, cuenta, rol Exchange Administrator y buzón, además de licencias/servicios apropiados.
2. Crear o reutilizar una lista dedicada de laboratorio con al menos un propietario y miembros; no usar Group1 real ni una lista operativa. Confirmar que es simple, administrada en nube y no anidada; otras restricciones pueden aplicar.
3. En Exchange Admin Center, Recipients > Groups > Distribution list, comprobar la elegibilidad. El administrador puede iniciar Send upgrade request y el propietario aprobar desde su correo.
4. La conversión es un cambio real: requiere autorización explícita del instructor para esa lista y prueba previa de impacto. No convertir una lista productiva. Confirmar los miembros, dirección de correo y propiedad tras la conversión.
5. Verificar desde Outlook el calendario y desde SharePoint la biblioteca; Teams requiere acción posterior de creación/vinculación del equipo utilizando el grupo Microsoft 365, además de licencias y políticas aplicables.
6. Si se creó un objeto exclusivo de laboratorio, limpiar solo ese grupo si su eliminación está autorizada, teniendo en cuenta los datos asociados. No se ofrece reversión automática a lista de distribución.

Errores frecuentes: lista sincronizada, anidada, sin propietario/miembros, tipo no admitido, restricciones de correo o política personalizada, falta de permisos. No modificar políticas globales para forzar conversión.

## Documentación oficial
- https://learn.microsoft.com/exchange/recipients-in-exchange-online/manage-distribution-groups/upgrade-distribution-lists
- https://learn.microsoft.com/exchange/troubleshoot/groups-and-distribution-lists/cannot-upgrade-distribution-lists-to-office-365-groups
- https://learn.microsoft.com/powershell/module/exchangepowershell/get-eligibledistributiongroupformigration
- https://learn.microsoft.com/microsoftteams/office-365-groups

Estado: preparación didáctica local; ejecución Exchange/Teams pendiente en un tenant autorizado.

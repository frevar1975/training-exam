# EX-001 — AU dinámica de dispositivos (AB-650)

Objetivo: evaluar una regla de pertenencia dinámica, distinguir el tipo de unión y la gestión Intune, y comprender por qué los miembros de una AU dinámica no se agregan manualmente.

Duración 15–20 min: arquitectura 4 min; práctica 8 min; evaluación 3–5 min.

Caso de estudio y tres afirmaciones facilitados por el instructor. Se sintetiza el contexto; no se reproducen capturas ni instrucciones del examen. La práctica previa utiliza nombres y atributos ficticios independientes.

Flujo de alumno:
- Revisar la arquitectura y la regla.
- Clasificar los seis dispositivos del ejercicio y comprobar el resultado.
- Contestar las tres afirmaciones finales en inglés. Revisar puntuación y explicación en español tras responder.

La simulación no requiere tenant. La inspección real usa TENANT ANTIGUO (AB-650) o TENANT COPILOT MCT exclusivamente con autorización y verificación de contexto; no usa TENANT AZURE. El script es de solo lectura, modo Practice predeterminado y modo Tenant opcional.

En PowerShell 7, desde esta carpeta:
```powershell
.\scripts\Test-ExamAU.ps1
```

Para lectura real, verificar la cuenta y GUID de tenant, Microsoft.Graph.Authentication y consentimiento de Device.Read.All. Si se especifica una AU, requiere AdministrativeUnit.Read.All. El script comprueba que identidad y tenant coinciden:

```powershell
$tenantId = Read-Host 'Tenant ID (GUID) autorizado'
$account = Read-Host 'UPN exacto autorizado'
.\scripts\Test-ExamAU.ps1 -Mode Tenant -TenantId $tenantId -ExpectedAccount $account
```

Si se dispone de una AU de laboratorio autorizada, comparar:
```powershell
$auId = Read-Host 'Object ID de la AU del laboratorio'
.\scripts\Test-ExamAU.ps1 -Mode Tenant -TenantId $tenantId -ExpectedAccount $account -AdministrativeUnitId $auId
```

Fuente técnica: https://learn.microsoft.com/entra/identity/role-based-access-control/admin-units-members-dynamic y https://learn.microsoft.com/entra/identity/users/groups-dynamic-membership.

La pertenencia al grupo de usuarios no determina automáticamente la pertenencia a una AU dinámica de dispositivos. Los objetos recién asignados aún deben tener el registro y los atributos exactos; cuando cumplen ambas condiciones, pasan a la AU después del procesamiento.

#Requires -Version 7.0
[CmdletBinding()]
param(
  [ValidateSet('Practice','Tenant')][string]$Mode='Practice',
  [string]$ExpectedAccount,
  [guid]$ExpectedTenantId,
  [string]$GroupEmail
)
$ErrorActionPreference='Stop'
if($Mode -eq 'Practice'){
  $items=@(
    [pscustomobject]@{Type='Distribution list';Email=$true;SharedCalendar=$false;SharedFiles=$false;TeamsBackingGroup=$false},
    [pscustomobject]@{Type='Security group';Email=$false;SharedCalendar=$false;SharedFiles=$false;TeamsBackingGroup=$false},
    [pscustomobject]@{Type='Mail-enabled security group';Email=$true;SharedCalendar=$false;SharedFiles=$false;TeamsBackingGroup=$false},
    [pscustomobject]@{Type='Microsoft 365 group';Email=$true;SharedCalendar=$true;SharedFiles=$true;TeamsBackingGroup=$true}
  )
  Write-Host 'SIMULACION: recursos propios del tipo de grupo, sin conexion.' -ForegroundColor Cyan
  $items | Format-Table -AutoSize
  return
}
if($ExpectedAccount -notmatch '^[^@\s]+@[^@\s]+$' -or !$ExpectedTenantId -or $ExpectedTenantId -eq [guid]::Empty -or $GroupEmail -notmatch '^[^@\s*?]+@[^@\s*?]+\.[^@\s*?]+$'){
  throw 'Modo Tenant requiere cuenta UPN, GUID del tenant y correo exacto de una lista de laboratorio.'
}
if(!(Get-Module -ListAvailable ExchangeOnlineManagement)){
  throw 'Falta ExchangeOnlineManagement. Instalar solo con autorizacion: Install-Module ExchangeOnlineManagement -Scope CurrentUser.'
}
Import-Module ExchangeOnlineManagement -ErrorAction Stop
if(@(Get-ConnectionInformation).Count -gt 0){throw 'Usa una consola limpia, sin conexiones Exchange existentes.'}
Connect-ExchangeOnline -UserPrincipalName $ExpectedAccount -ShowBanner:$false
try{
  $c=@(Get-ConnectionInformation)
  if($c.Count -ne 1 -or $c[0].UserPrincipalName -ne $ExpectedAccount -or "$($c[0].TenantID)" -ne $ExpectedTenantId.ToString()){
    throw 'No se pudo verificar la cuenta y TenantID de Exchange; no se consultaron grupos.'
  }
  $group=Get-DistributionGroup -Identity $GroupEmail -ErrorAction Stop
  if("$($group.PrimarySmtpAddress)" -ne $GroupEmail -or "$($group.RecipientTypeDetails)" -ne 'MailUniversalDistributionGroup'){
    throw 'El objeto encontrado no es la lista de distribucion exacta de laboratorio.'
  }
  $members=@(Get-DistributionGroupMember -Identity $group.Identity -ResultSize Unlimited)
  $nested=@($members | Where-Object { "$($_.RecipientTypeDetails)" -match 'Group|RoomList' })
  [pscustomobject]@{Group=$group.DisplayName;Email="$($group.PrimarySmtpAddress)";Members=$members.Count;Nested=$nested.Count;Owners=@($group.ManagedBy).Count;Synced=$group.IsDirSynced} | Format-List
  if(!(Get-Command Get-EligibleDistributionGroupForMigration -ErrorAction SilentlyContinue)){throw 'El cmdlet de elegibilidad no esta disponible con tus permisos actuales.'}
  $eligible=@(Get-EligibleDistributionGroupForMigration -Identity $GroupEmail -ErrorAction Stop)
  # The cmdlet can return all items for an invalid identity; never treat an unrelated result as eligible.
  $exact=@($eligible | Where-Object {
    "$($_.PrimarySmtpAddress)" -ieq $GroupEmail -or "$($_.WindowsEmailAddress)" -ieq $GroupEmail -or
    "$($_.Identity)" -ieq $GroupEmail -or ("$($_.ExternalDirectoryObjectId)" -eq "$($group.ExternalDirectoryObjectId)" -and -not [string]::IsNullOrWhiteSpace("$($group.ExternalDirectoryObjectId)"))
  })
  if($exact.Count -eq 1){Write-Host '[ELIGIBLE] Coincidencia exacta en la lista de elegibilidad.' -ForegroundColor Green}
  elseif($eligible.Count -eq 0){Write-Warning 'La lista no aparece como elegible; revisar restricciones oficiales.'}
  else{Write-Warning 'Resultado no verificable por identidad exacta; confirmar en Exchange Admin Center.'}
  Write-Host 'Solo lectura. No se envio solicitud ni se convirtio la lista.'
}finally{Disconnect-ExchangeOnline -Confirm:$false -ErrorAction SilentlyContinue}

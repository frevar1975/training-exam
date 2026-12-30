# Training Exam

Repositorio independiente de training-delivery para preparación de certificaciones Microsoft. Instructor: Freddy Vargas (MCT).

## Ejecutar en Windows

Clona o sincroniza el repositorio con tu cuenta GitHub autorizada. Abre la raíz y ejecuta:

```powershell
.\Start-TrainingExam.cmd
```

Alternativamente, abre index.html. No necesita Node, servidor web ni credenciales para las simulaciones.

## Metodología

1. Arquitectura: contexto y componentes relevantes, diagramas SVG.
2. Ejercicio técnico: escenario didáctico original, simulación con respuesta y explicación, opción de práctica real.
3. Evaluación: pregunta facilitada por el instructor, sin respuesta visible antes del intento. Tras contestar, puntuación y explicación.
4. Repetición: reiniciar y validar lo aprendido.

Cada curso tiene una página de casos. Los casos contienen sus activos y scripts locales.

```text
training-exam/
  index.html
  Start-TrainingExam.cmd
  assets/styles.css
  courses/
    AB-650/
      index.html
      cases/
        EX-001/
          index.html
          case.js
          assets/
            architecture.svg
            au-rule.svg
          scripts/Test-ExamAU.ps1
          README.md
```

## Añadir casos

Conservar el número de origen cuando el instructor lo indique: Question 11 se guarda como EX-011, Question 25 como EX-025, etc. No renumerar por orden de llegada. Crear la carpeta dentro del curso correspondiente, enlazarla en el índice del curso y actualizar el catálogo. Usar diagramas propios, ejemplos ficticios, preguntas proporcionadas por el instructor, y distinguir evidencia real de simulación. No publicar contraseñas, tokens, IDs de entornos ni datos reales. No reproducir capturas de examen en el repositorio. Las respuestas son material de estudio, no garantía de contenido oficial ni de resultados en examen.

## Primer caso

[AB-650 · EX-001](courses/AB-650/cases/EX-001/index.html): Contoso, unidades administrativas dinámicas. Simulación local (seis equipos didácticos), tres afirmaciones Sí/No facilitadas por el instructor y ruta de lectura Microsoft Graph opcional. Duración sugerida de todo el caso: 15–20 minutos.

## Question 11

[AB-650 · Question 11 / EX-011](courses/AB-650/cases/EX-011/index.html): actualización de lista de distribución a grupo Microsoft 365. Arquitectura, cuatro situaciones prácticas, simulador de capacidades y elegibilidad, evaluación A–D y consulta Exchange opcional de solo lectura (15–20 min).

---
titulo: "Por qué un modelo de árboles no pronostica una demanda que nunca vio"
fecha: 2026-12-12
resumen: "Un gradient boosting perdía contra una regresión lineal al pronosticar viajes de EcoBici. El problema no era el modelo sino qué le pedía pronosticar: cambiarlo bajó el error de 1.670 a 876 viajes por día."
tecnica: "Gradient boosting, series de tiempo"
fuente: "https://github.com/NachoMuesa/portfolio-demanda-ecobici"
---

En el [pronóstico de demanda de EcoBici](/proyectos/modelo-predictivo/) entrené con datos hasta junio de 2025 y elegí el modelo con el segundo semestre de 2025. Esperaba que el gradient boosting ganara. Perdió: con los viajes del día como objetivo, el gradient boosting erró 1.670 viajes por día y una regresión lineal (ridge), con el día anterior, el mismo día de la semana pasada y el promedio de 7 días como variables, erró 1.123.

## La hipótesis

Un árbol de decisión no calcula una fórmula: reparte los días en grupos y a cada grupo le asigna el promedio de lo que vio en entrenamiento. Si la demanda de validación es más alta que cualquier nivel que el modelo vio, no tiene forma de pronosticarla: como mucho repite el valor más alto que conoce.

Y eso pasaba. 2024 y 2025 tuvieron más viajes que los años de entrenamiento (en octubre de 2024 el promedio fue de 12.045 por día, contra 9.161 en octubre de 2022). La regresión lineal, en cambio, multiplica: si los días anteriores tuvieron más viajes, pronostica más.

## La prueba

En lugar de pedirle al modelo "cuántos viajes habrá", le pedí "cuánto se va a apartar el día del nivel reciente", es decir, el logaritmo de los viajes dividido por el promedio del mismo día de la semana en las 4 semanas anteriores. Ese cociente sí se mueve en el mismo rango todos los años, suba o baje la demanda.

Resultado en validación: el error bajó de 1.670 a 876 viajes por día, y le ganó a la misma regresión lineal ya con su configuración final, que suma el mismo día de la semana de 2, 3 y 4 semanas atrás (1.016 en lugar de 1.123). En 2026, que el modelo nunca vio, erra 802 viajes por día, contra 1.545 de la mejor referencia simple.

## Lo que me llevo

- Antes de cambiar de modelo, preguntarse si el problema es qué se le pide predecir.
- Validar con un período posterior al entrenamiento, no con días mezclados al azar: con un corte aleatorio este problema no habría aparecido, y el modelo habría fallado recién en uso real.

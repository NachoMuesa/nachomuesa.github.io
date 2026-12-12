---
slug: modelo-predictivo
# TODO(Ignacio): causa del error del 10/11/2026 (real 5.604, pronóstico 11.371), si la conoces; la sección "Dónde falla" hoy solo dice que el clima y los feriados no lo explican.
# TODO(Ignacio): hipótesis de por qué la lluvia fuerte le pega tanto al modelo. "Pocos días de lluvia fuerte en el entrenamiento" no se sostiene: hubo 106 de 1.249 días (8,5 %) contra 7,5 % en 2026.
---

## Saber cuántos viajes habrá mañana

Un sistema de bicis compartidas necesita saber cuántos viajes habrá mañana para repartir bicis y personal. La pregunta: cuántos viajes habrá en toda la ciudad y qué los mueve más, el clima, el día de la semana o los feriados.

La métrica es el error absoluto medio en viajes por día: se lee directo ("le erra por unos 800 viajes") y es la unidad en la que se planifica. El porcentaje se informa sobre el total de viajes (WAPE) y no día por día, porque en un día de lluvia con pocos viajes un error chico parece enorme en porcentaje. El éxito se mide contra referencias simples: si el modelo no les gana, no sirve.

## 15 millones de viajes, clima y feriados

- 15.052.227 viajes de EcoBici del 1/1/2022 al 30/11/2026 (Buenos Aires Data, CC-BY-2.5-AR), 1.795 días sin huecos.
- Clima diario de Open-Meteo (CC BY 4.0): máxima, mínima, lluvia y viento.
- Feriados de Argentina: 99 días en el período.

## Un formato distinto cada año y archivos de 700 a 870 MB

- Cada año el archivo cambia de formato: columnas de índice que aparecen y desaparecen, comillas, una marca BOM al inicio, el sufijo "BAEcobici" en los identificadores y la duración con separador de miles. Se leen solo tres columnas normalizadas, con un test por formato.
- Los archivos pesan entre 700 y 870 MB descomprimidos, así que se leen por partes sin descomprimir. Hubo una sola fila repetida.
- El servidor de la Ciudad rechaza el cliente HTTP de Python (responde 503 con cualquier identificación), pero no a curl; la descarga se hace con curl.

## El gradient boosting perdió contra una regresión lineal; cambié la pregunta, no el modelo

Corte en el tiempo: entrenamiento hasta junio de 2025, validación en el segundo semestre de 2025 y prueba en 2026, medida una sola vez al final.

- Referencias: repetir el mismo día de la semana anterior (error de 1.768 viajes en 2026) y promediar las 4 semanas anteriores (1.545).
- El gradient boosting sobre la cantidad de viajes perdió en validación contra una regresión lineal (ridge) con las primeras variables (día anterior, mismo día de la semana pasada y promedio de 7 días): 1.670 contra 1.123 viajes de error por día. Al sumar el mismo día de la semana de 2, 3 y 4 semanas atrás, esa regresión bajó a 1.016. La hipótesis: los árboles no extrapolan a niveles de demanda que no vieron, y 2024-2025 tuvo más viajes que los años de entrenamiento. Al pronosticar la relación entre el día y su nivel reciente, el error del gradient boosting bajó a 876 y ganó la validación, también frente a la regresión con su configuración final (1.016).

## 802 viajes de error por día; peor con lluvia fuerte

En 2026 el modelo erra 802 viajes por día (9,6 % del total), 48 % menos que la mejor referencia. Lo que más pesa es la demanda de las semanas anteriores en el mismo día de la semana, que ya trae el patrón semanal y la temporada; sobre esa base, el clima y los feriados explican cuánto se aparta cada día. Según el modelo, un feriado baja el pronóstico 47 %, 10 mm de lluvia lo bajan 31 % (30 mm, 40 %) y una máxima de 12 °C o de 35 °C, 15 %. En los datos de 2026, los 25 días con 10 mm o más tuvieron 29 % menos viajes que los días secos del mismo día de la semana, y los feriados tuvieron en promedio 44 % menos viajes que un día no feriado del mismo día de la semana. Estas dos comparaciones son descriptivas: no controlan otras variables.

Para operar el sistema, el modelo alcanza para planificar el día siguiente; el paso siguiente sería pronosticar por estación para reponer bicis.

## Dónde falla

- En 2026 el modelo erra más cuando llueve fuerte: en los 25 días con 10 mm o más, el error total es 29,0 % de los viajes, contra 8,4 % en el resto de los días. Cinco de los seis mayores errores del año caen en esos días.
- El promedio esconde diferencias entre días: en 103 de 334 días (31 %) la referencia de las 4 semanas anteriores tuvo menos error que el modelo. Aun así, el modelo tiene menos error promedio que esa referencia en los 11 meses.
- El error total por mes va de 6,8 % (enero) a 14,3 % (julio).
- El mayor error sin lluvia ni feriado fue el 10/11/2026 (real 5.604 viajes, pronóstico 11.371). El clima y los feriados, que son los datos del proyecto, no lo explican.
- Usa el clima observado del día. En uso real se le daría el pronóstico del tiempo, que agrega su propio error.
- Se pronostican viajes realizados, no la demanda que no se pudo atender por falta de bicis.

## 2026 se usó una sola vez; la demo no necesita servidor

- **No mezclar pasado y futuro.** Todas las variables miran solo días anteriores (hay un test que lo verifica) y 2026 se usó una sola vez.
- **Escenarios que sí pueden ocurrir.** Se descartó mostrar "qué pasa si fuera sábado": cambiaría el día pero dejaría la demanda previa de otro día de la semana, un caso que no puede pasar.
- **Demo sin servidor.** El pronóstico de cada día de 2026 se precalculó para cada combinación de lluvia, temperatura y feriado; la página interpola, así que se puede probar sin instalar nada.

## Qué haría distinto

- Usar el pronóstico del tiempo de ese momento en lugar del clima observado, para medir el error tal como sería en uso real.
- Sumar un calendario de paros y eventos: los días atípicos son los errores más grandes.

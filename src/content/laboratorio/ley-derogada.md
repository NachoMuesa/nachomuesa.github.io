---
titulo: "Cómo casi publico un asistente que responde con una ley derogada"
fecha: 2026-12-12
resumen: "Las métricas de búsqueda no detectan que el documento correcto ya no está vigente. Dos errores en la carga de la ley laboral, cómo aparecieron y qué verifico ahora antes de indexar."
tecnica: "RAG, calidad de datos"
fuente: "https://github.com/NachoMuesa/portfolio-rag-laboral"
---

Un asistente que cita la ley puede encontrar el artículo exacto y aun así estar mal: si ese artículo fue derogado, la cita es perfecta y la respuesta es falsa. En el [asistente de ley laboral](/proyectos/asistente-rag-con-evaluacion/) me pasó dos veces antes de publicar.

## Error 1: artículos derogados marcados como vigentes

InfoLEG deja el número de los artículos derogados con una nota: "(Artículo derogado por art. 99 de la Ley N° 27.742…)". Mi lector las detectaba, salvo cuando la nota empezaba con un espacio: "( Artículo derogado…". Por ese espacio, 10 artículos de la Ley 24.013 (los que multaban el trabajo no registrado) entraban al índice como vigentes.

## Error 2: una ley entera derogada

Había incluido la Ley 25.323, que duplicaba la indemnización en relaciones no registradas. El artículo 100 de la Ley 27.742 dice: "Derógase la ley 25.323". InfoLEG solo publica su texto original, sin marcarla como derogada. Además, el enlace que yo había usado apuntaba a otra norma, la 25.322.

## Cómo aparecieron

No los detectó ninguna métrica de búsqueda: el buscador encontraba esos artículos sin problema. Aparecieron al armar las preguntas de prueba, porque cada respuesta esperada tenía que salir del texto oficial con una cita textual, y al leer los artículos completos las notas de derogación saltaban a la vista. Después confirmé cada caso contra el texto oficial de la Ley 27.742.

## Qué verifico ahora

- Que la marca de derogado tenga un test por cada variante real del formato, no solo la más común.
- Que cada norma del corpus esté vigente según la fuente oficial que la modifica, no solo según la página de donde la bajé.
- Que el conjunto de prueba se escriba leyendo el texto, no de memoria: la ley cambió en 2024 y en 2026, y lo que uno recuerda puede estar derogado.

Resultado: el corpus final tiene 403 artículos vigentes de 461, y la Ley 25.323 quedó afuera con el motivo documentado.

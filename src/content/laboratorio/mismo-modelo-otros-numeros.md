---
titulo: "El mismo modelo da otros números en el navegador"
fecha: 2026-12-12
resumen: "Medí un buscador semántico en Python y publiqué la demo en el navegador. El modelo era el mismo, pero los vectores no: coseno 0,97. Cómo lo detecté y por qué ahora evalúo dentro del navegador."
tecnica: "Embeddings, ONNX, WebAssembly"
fuente: "https://github.com/NachoMuesa/portfolio-rag-laboral"
---

En el [asistente de ley laboral](/proyectos/asistente-rag-con-evaluacion/) cada pregunta se convierte en un vector dentro del navegador del visitante, con una versión comprimida (int8, 162 MB) del modelo `jina-embeddings-v2-base-es`. Las métricas las había calculado en Python con el mismo archivo ONNX. La pregunta obvia: ¿la demo da los mismos números que medí?

## La prueba

Comparé el vector de una misma pregunta en tres entornos:

- **Python (onnxruntime en CPU) contra Node (transformers.js):** diferencia máxima de 0,000000002. Idénticos.
- **Python contra el navegador real (WebAssembly):** coseno de 0,969. No son el mismo vector.

La causa está en cómo WebAssembly hace las cuentas en enteros de 8 bits: no redondea exactamente igual que la CPU. En la práctica, en 2 de 6 preguntas de ejemplo el tercer artículo recuperado era otro.

## Qué cambié

Dejé de publicar las métricas de Python. Ahora un script abre Edge sin pantalla, carga la demo real, le hace las 54 preguntas de prueba y guarda las respuestas; las métricas se calculan sobre eso. Después de publicar, repito la misma evaluación contra la URL pública y comparo: dio 54 de 54 idénticas.

La diferencia final fue chica (artículo correcto en primer lugar: 53 % en el navegador, 51 % en Python), pero el punto no es el tamaño: el número publicado tiene que ser el de lo que el usuario usa.

## Una segunda lección, del mismo proyecto

La primera versión se colgaba unos 7 segundos por pregunta: convertía en vectores todas las oraciones de los artículos encontrados, en el hilo principal. Al calcularlas una sola vez al generar el sitio, cada pregunta tarda unos 0,2 segundos, y como esas oraciones se indexan con el modelo completo, la oración destacada correcta subió del 83 % al 89 %.

**Para llevarse:** si el modelo corre en otro entorno que donde lo mediste, mídelo donde corre.

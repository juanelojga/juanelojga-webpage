---
title: 'LLMs, máquinas de estados y agentes: deja que el modelo elija la arista'
date: 2026-12-01
summary: >-
  Un LLM no es un agente, y los agentes que aguantan en producción son máquinas
  de estados por debajo. Una comparación entre LLMs, máquinas de estados y
  agentes, y por qué el modelo debe elegir la arista, no inventar las aristas.
category: ai
tags:
  - agentes de ia
  - máquinas de estados
  - langgraph
  - arquitectura
language: es
draft: false
readingTime: 7
faq: []
sources: []
---
Un LLM no es un agente. Y los agentes que aguantan en producción suelen ser máquinas de estados por debajo, con el modelo tomando decisiones solo en unos pocos puntos elegidos.

Estoy leyendo [AI Agents: The Definitive Guide](https://www.oreilly.com/library/view/ai-agents-the/0642572247775/ch01.html) de Nicole Koenigstein (O'Reilly, 2026). Esperaba que el capítulo 1 empezara con prompts, herramientas o un loop ReAct. Empieza con máquinas de estados finitos.

Al principio me sorprendió. Después tuvo todo el sentido. Este artículo es mi intento de poner las tres ideas lado a lado: qué es cada una, dónde falla cada una y por qué los sistemas útiles las combinan.

## El LLM: una función brillante sin memoria

Por sí solo, un LLM es una función. Entra texto, sale texto. No guarda estado entre llamadas, a menos que le envíes el historial cada vez.

Eso lo hace excelente para el lenguaje y el razonamiento, e inútil para actuar en el mundo. No puede llamar a tu API, comprobar si su SQL se ejecutó, ni darse cuenta de que su respuesta estaba mal. Como dice Koenigstein, un LLM aislado está limitado a su propia salida.

Cada chat "con estado" que has usado es en realidad tu aplicación guardando el estado y reenviándoselo al modelo.

## Máquinas de estados: aburridas, predecibles y rígidas

Una máquina de estados finitos (FSM) tiene un conjunto fijo de estados y transiciones explícitas entre ellos. Dado el estado actual y una entrada, siempre sabes cuál es el siguiente estado. Cada camino lo escribe un desarrollador.

Por eso las FSM aparecen donde la confiabilidad importa: flujos de checkout, procesamiento de pedidos, IVRs telefónicos, manejadores de protocolos. Puedes dibujarlas, probar cada transición y explicárselas a alguien que no es ingeniero.

El costo es la rigidez. Cada situación nueva necesita un estado nuevo y transiciones nuevas, y las transiciones se multiplican rápido. Los desarrolladores de videojuegos chocaron con este muro hace años: las FSM planas para el comportamiento de los NPC [escalaban mal y eran difíciles de extender](https://arxiv.org/pdf/2005.05842).

La solución fue la **máquina de estados jerárquica** (HSM), también conocida como statecharts. Un estado puede contener subestados, así que "En combate" puede incluir "Atacar", "Cubrirse" y "Recargar" sin que cada subestado tenga que conectarse con el resto del mundo. Ese anidamiento es la segunda mitad del capítulo de Koenigstein, y para los agentes importa más de lo que parece.

## Agentes: un LLM dentro de un loop

La definición de Koenigstein es la más clara que he visto: un agente es un modelo de lenguaje grande dentro de un ciclo de razonamiento, acción y retroalimentación.

1. **Razonar**: el modelo mira el objetivo y el estado actual, y decide qué falta o qué sigue.
1. **Actuar**: llama a una herramienta. Una búsqueda, una consulta a la base de datos, ejecutar código, una API.
1. **Observar**: el resultado de la herramienta vuelve al estado.
1. **Repetir** hasta que el modelo decide que terminó.

Así trabaja también un buen ingeniero. Planear, probar algo, leer el test que falla, ajustar.

El poder está en la flexibilidad. El agente maneja entradas que nadie planeó, porque nadie tuvo que escribir el camino de antemano. El riesgo es exactamente lo mismo. Sin un camino fijo, un agente puede quedarse en un loop, elegir la herramienta equivocada o gastar miles de tokens dando vueltas a un problema que un `if` de cinco líneas habría resuelto.

## Lado a lado

Las tres se diferencian sobre todo en una pregunta: ¿quién decide el siguiente paso?

{% table %}
- 
- LLM
- Máquina de estados
- Agente
---
- Guarda estado
- No, tú se lo reenvías
- Sí, un estado actual explícito
- Sí, lo lleva a través del loop
---
- Quién elige el siguiente paso
- No hay siguiente paso
- El desarrollador, en código
- El modelo, en tiempo de ejecución
---
- Actúa en el mundo
- No
- Sí, con acciones fijas
- Sí, con herramientas que elige
---
- Fortaleza
- Lenguaje y razonamiento
- Predecible y testeable
- Maneja entradas que nadie planeó
---
- Falla típica
- Respuestas incorrectas con confianza
- Demasiado rígida, las transiciones explotan
- Loops, herramientas equivocadas, tokens quemados
---
- Facilidad de depuración
- Media
- Alta
- Baja
{% /table %}

## Dónde se encuentran

Lo interesante es que no son tres opciones que compiten. Las mejores herramientas para agentes están convergiendo, casi sin decirlo, en máquinas de estados con un LLM adentro.

**LangGraph lo dijo desde el primer día.** En su [post de lanzamiento](https://blog.langchain.com/langgraph), el equipo de LangChain escribió que internamente llaman a estos flujos controlados "máquinas de estados", y que LangGraph es una forma de definirlos como grafos. Un objeto de estado tipado recorre el grafo. [Los nodos hacen el trabajo y las aristas deciden qué sigue](https://docs.langchain.com/oss/python/langgraph/graph-api/index.html), y un nodo puede contener una llamada a un LLM o código normal. Una arista condicional es donde el modelo tiene voto.

**StateFlow lo puso a prueba.** El [paper de StateFlow](https://arxiv.org/abs/2403.11322) (COLM 2024) modela la resolución de tareas con LLMs como una máquina de estados. Separa el *process grounding*, los estados y transiciones, del *sub-task solving*, las acciones dentro de cada estado. Las transiciones las deciden reglas o el LLM. En los benchmarks de SQL y Bash de InterCode superó a un loop ReAct libre en tasa de éxito, con un costo varias veces menor.

**Anthropic traza la misma línea.** Su guía [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) separa los *workflows*, donde los LLMs y las herramientas siguen caminos de código predefinidos, de los *agentes*, donde el modelo dirige su propio proceso. Su consejo: empieza con lo más simple que funcione y agrega autonomía solo cuando la tarea lo necesite.

**La IA de videojuegos recorrió este camino primero.** La lógica de los NPC pasó de FSM planas a FSM jerárquicas y behavior trees porque la complejidad no paraba de crecer. Los grafos de agentes están chocando ahora con el mismo muro: los subgrafos de LangGraph son, en la práctica, estados jerárquicos.

## Mi postura: deja que el modelo elija la arista

Esta es la regla que me llevo de todo esto:

> Deja que el modelo elija la arista. No dejes que invente las aristas.

La máquina de estados es dueña de la forma del proceso: qué pasos existen, qué orden está permitido, dónde aprueba un humano, dónde termina. El LLM es dueño de las decisiones de criterio dentro de esa forma: qué rama encaja con esta entrada, qué poner en la consulta, si el resultado es suficientemente bueno.

Imagina un flujo de soporte: *Recibir solicitud* → *El modelo elige una ruta* → una de *Responder con la documentación*, *Emitir reembolso* o *Escalar a un humano* → *Enviar respuesta*. Cada caja y cada flecha existen antes de que el modelo se ejecute. El único trabajo del LLM es elegir una de tres aristas que ya están ahí.

En la práctica, eso se traduce en algunas reglas de diseño:

1. **Dibuja los estados antes de escribir un prompt.** Si tú no puedes nombrar los pasos, el modelo tampoco puede seguirlos.
1. **Haz que cada decisión del LLM sea una elección dentro de un conjunto cerrado.** "Enruta a `refund`, `escalate` o `answer`" se puede testear. "Decide qué hacer" no.
1. **Deja el trabajo determinista en código normal.** Validación, formato, chequeos de autenticación y reintentos no necesitan un modelo.
1. **Ponle un techo a cada loop.** Un máximo de iteraciones también es una transición: hacia un fallback o hacia un humano.
1. **Anida cuando crezca.** Cuando un grafo se llena demasiado, convierte un grupo de estados en un subgrafo. Es la lección de los statecharts de 1987, todavía vigente.
1. **Gánate la autonomía.** Empieza como workflow. Dale al modelo más libertad de elección solo donde los datos muestren que el enrutamiento rígido está fallando.

## Cierre

Los LLMs razonan. Las máquinas de estados controlan. Los agentes funcionan cuando les das ambas cosas.

La pregunta que vale la pena hacerse sobre cualquier sistema de IA no es "¿es un agente?". Es "¿dónde decide el modelo y dónde decide el código?". Si puedes responder eso con claridad, puedes testearlo, depurarlo y explicárselo a quien paga los tokens.

Voy apenas en el primer capítulo del libro. Seguiré escribiendo a medida que avance.

## Fuentes

- Nicole Koenigstein, [AI Agents: The Definitive Guide, capítulo 1](https://www.oreilly.com/library/view/ai-agents-the/0642572247775/ch01.html), O'Reilly, 2026
- LangChain, [post de lanzamiento de LangGraph](https://blog.langchain.com/langgraph)
- LangChain, [documentación de la Graph API de LangGraph](https://docs.langchain.com/oss/python/langgraph/graph-api/index.html)
- Wu et al., [StateFlow: Enhancing LLM Task-Solving through State-Driven Workflows](https://arxiv.org/abs/2403.11322), COLM 2024
- Anthropic, [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
- Iovino et al., [A Survey of Behavior Trees in Robotics and AI](https://arxiv.org/pdf/2005.05842)
- Colledanchise y Ögren, [Behavior Trees in Robotics and AI: An Introduction](https://arxiv.org/pdf/1709.00084)

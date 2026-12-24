---
title: Arquitectura
description: Arquitectura de Paper, la app gratuita y de código abierto para macOS.
lang: es
source_commit: 51ff2295b5da2f5411941c8a45c215daa5692643
generated: true
parent: Desarrollo
nav_order: 2
---
<a id="paper-architecture"></a>

# Arquitectura de Paper

Paper es una app de barra de menús para macOS y Apple Silicon. SwiftPM separa las reglas de funcionamiento de las integraciones con el sistema: `PaperCore` contiene los tipos de valor y las decisiones; el ejecutable `Paper` se encarga de AppKit, SwiftUI, la persistencia y los adaptadores.

<a id="follow-a-setting"></a>

## Sigue el recorrido de un ajuste

1. Una acción de menú, un control de Settings o un App Intent llama a `PaperState`.
2. `PaperState` actualiza los ajustes tipados, normaliza las selecciones y guarda el estado local. Para decidir la visibilidad, usa las reglas de `PaperCore`.
3. `OverlayController` observa el estado y los eventos del sistema, y decide qué pantallas necesitan una ventana. Los cambios de estado que llegan muy seguidos se agrupan.
4. Cada pantalla habilitada recibe una `PaperOverlayWindow` que no se activa y deja pasar los clics. Un mosaico de textura de Deckle almacenado en caché alimenta su capa; el alfa de la ventana determina la intensidad.

La desactivación manual y las exclusiones de pantalla siempre tienen prioridad. Los aspectos guardados y los cambios automáticos no anulan Snooze, la pausa de presentación, los horarios ni las reglas de energía. Revisa las reglas y sus pruebas antes de cambiar su prioridad.

<a id="source-map"></a>

## Mapa del código

| Área | Archivo principal | Responsabilidad |
| --- | --- | --- |
| Ciclo de vida | `Sources/Paper/PaperApp.swift` | Barra de menús, apertura de Settings y ciclo de vida de la app |
| Estado y comandos | `Sources/Paper/PaperState.swift` | Ajustes, aspectos, importaciones, persistencia y comandos compartidos |
| Reglas puras | `Sources/PaperCore/` | Visibilidad, horarios, cálculo solar, aspectos, atajos y modelos de biblioteca |
| Ventanas de textura | `Sources/Paper/OverlayController.swift` | Ciclo de vida de las pantallas, ventanas y colocación de texturas |
| Adaptadores del sistema | `SystemEnvironment.swift`, `SystemOverviewMonitor.swift`, `ExcludedPanelMonitor.swift` | Cambios de energía y apps; consultas acotadas a metadatos públicos de ventanas |
| Interfaz de ajustes | `PaperView.swift`, `ScheduleControls.swift`, `LibraryControls.swift`, `WorkflowControls.swift` | Controles de configuración |
| Automatización | `PaperIntents.swift`, `GlobalShortcut.swift` | Acciones nativas de Atajos y registro de atajos de teclado |
| Importaciones y copias | `BoundedJSONFile.swift`, `PaperArchive.swift` | Lecturas acotadas, validación y fusión atómica de bibliotecas |
| Diagnóstico | `PaperDiagnostics.swift` | Esquema filtrado de informes de Paper y adaptador compartido |
| Instancia única | `SingleInstance.swift` | Una instancia por usuario y reapertura de Settings |

Los archivos sin directorio indicado están en `Sources/Paper/`.

<a id="rendering-and-provenance"></a>

## Renderizado y procedencia

Paper conserva sin cambios las versiones fijadas de `TexturePreset.swift` y `TextureRenderer.swift` de Deckle. `CustomPaper.swift` contiene el modelo y la conversión extraídos de `PaperMill.swift`. El motor genera mosaicos reutilizables y admite recetas legacy, spectral, spectral-plus y spectral-fiber. Las cachés de campo, grano y composición guardan dos entradas cada una. Así cabe un estilo a dos escalas de pantalla. Al volver a una textura que ha salido de la caché, el motor regenera el mosaico.

`GrainSize`, en PaperCore, define las cuatro escalas admitidas. El selector, la normalización de ajustes y la validación de copias comparten esos valores. El acabado mate va de 0 a 1. Los ajustes y estilos anteriores usan cero. El primer estilo guardado con grano a 4× o acabado mate superior a cero usa la misma colección de versión 2 que las recetas ampliadas. Consulta la [compatibilidad de las copias](/docs/development/recipes/#moving-between-versions).

`PaperState.adjustments` lee el estilo activo una vez para la muestra y la capa de pantalla. El tamaño cambia el campo de grano y la intensidad del grano regula su opacidad. El acabado mate solo afecta a la composición del tinte y reutiliza el mosaico del grano. Intensity controla la opacidad final. Incluye la escala de pantalla en la identidad de la tarea de previsualización para pedir el mosaico adecuado al cambiar de pantalla.

El catálogo viene directamente de Deckle. Paper coloca Soft Wove primero como opción inicial, sin mantener una lista aparte de identificadores. Los ajustes por pantalla cambian la intensidad efectiva de forma independiente al aspecto elegido.

Los [avisos de terceros](https://github.com/aindaco1/paper/blob/51ff2295b5da2f5411941c8a45c215daa5692643/THIRD_PARTY_NOTICES.md) y el [manifiesto de dependencias](https://github.com/aindaco1/paper/blob/51ff2295b5da2f5411941c8a45c215daa5692643/docs/vendor-sources.json) recogen las revisiones, los hashes y las licencias. Importar una receta cambia su identidad local y conserva la semilla de renderizado; consulta [recetas](/es/docs/development/recipes/).

<a id="system-behavior"></a>

## Comportamiento del sistema

Las ventanas de textura no toman el foco ni interceptan la entrada. Paper usa metadatos públicos de ventanas para las exclusiones y Mission Control. No captura la pantalla, lee títulos de ventanas, instala event taps ni cambia la gamma. Los monitores de visibilidad se detienen cuando la textura no puede mostrarse.

La activación de apps, los cambios de pantalla, la suspensión y reactivación, y los cambios de sesión llegan a adaptadores con funciones acotadas. Los horarios fijos usan temporizadores para sus límites y notificaciones de cambios de hora. Los horarios solares consultan la ciudad introducida mediante el geocodificador de Apple y calculan las horas solares aproximadas localmente.

Las pruebas de `PaperCore` comprueban las reglas. No demuestran el comportamiento con todas las apps a pantalla completa, monitores, versiones del sistema o herramientas de captura. La guía de [pruebas](/es/docs/operations/testing/) distingue estas comprobaciones.

<a id="local-state-and-services"></a>

## Estado local y servicios

Los ajustes usan el dominio de preferencias `xyz.dustwave.paper`. La colección guarda juntas las recetas y sus referencias. La primera vez que se necesitan los campos nuevos, Paper guarda toda la colección en `collection.v2` y conserva `collection.v1` o las claves anteriores para las versiones antiguas. Sigue usando v2 aunque elimines la última receta v4. Al abrir la app, Paper busca primero v2. Los cambios hechos en una versión anterior se importan a mano. Al exportar, Paper elige la versión más antigua compatible con el contenido actual. Una importación inválida o demasiado grande deja intacta la colección. Si no puede leer los ajustes, Paper los conserva para su recuperación y desactiva la textura.

Los perfiles de escritorio, las asignaciones a apps, los atajos y otros ajustes del equipo se guardan localmente. Las exportaciones incluyen papeles personalizados, favoritos y aspectos guardados, pero no todas las preferencias.

El paquete de escritorio de Dust Wave Platform, fijado a una revisión concreta, integra Sparkle y el diagnóstico con revisión previa. Paper mantiene su propio esquema de informes y destino de envío. La app no incluye un motor de voz ni de IA. Consulta [privacidad](/es/privacy/), [integración de escritorio](https://github.com/aindaco1/paper/blob/51ff2295b5da2f5411941c8a45c215daa5692643/docs/SHARED_DESKTOP_MIGRATION.md) y [publicación](/es/docs/operations/releasing/).

<a id="changing-the-code"></a>

## Cambiar el código

Mantén las nuevas reglas comprobables en `PaperCore` y las API de Apple en adaptadores acotados. Reutiliza los comandos de `PaperState` para que menús, Settings, atajos y App Intents se comporten igual. Conserva las versiones fijadas del código externo y su procedencia. Sigue la [guía de contribución](/es/docs/development/quickstart/) para ejecutar las comprobaciones.

<a id="source-material"></a>

## Material de origen

Esta página sigue el código de Paper en [`51ff229`](https://github.com/aindaco1/paper/tree/51ff2295b5da2f5411941c8a45c215daa5692643). Su contenido técnico se mantiene en [docs/architecture.md](https://github.com/aindaco1/paper/blob/51ff2295b5da2f5411941c8a45c215daa5692643/docs/architecture.md). Los detalles sobre los servicios de este sitio web se mantienen aquí.

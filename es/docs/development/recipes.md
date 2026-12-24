---
title: Recetas y copias de seguridad
description: Recetas y copias de seguridad de Paper, la app gratuita y de código abierto para macOS.
lang: es
source_commit: 689f49e3ff9289c180d92f18c489352a897053e8
generated: true
parent: Desarrollo
nav_order: 3
---
<a id="paper-recipes"></a>

# Recetas de Paper

Paper importa recetas JSON compatibles con Deckle, incluidos archivos `.decklepaper.json`. Una receta describe una textura; no contiene una imagen, un plugin ejecutable ni instrucciones para descargar contenido de la web.

<a id="import-an-example"></a>

## Importa un ejemplo

Guarda [Soft Linen](https://github.com/aindaco1/paper/blob/689f49e3ff9289c180d92f18c489352a897053e8/docs/examples/soft-linen.decklepaper.json) y elige **Import paper…** en Paper. Puedes seleccionar varios archivos. Los inválidos muestran un error y los válidos se importan.

Cada archivo admite hasta 1 MiB (1.048.576 bytes), y Paper guarda hasta 50 papeles personalizados. Cada receta importada recibe un identificador local nuevo y conserva su semilla de renderizado. Importar una receta dos veces no funciona igual que volver a importar una copia de biblioteca sin cambios.

<a id="recipe-fields"></a>

## Campos de la receta

El modelo y la conversión están en [`CustomPaper.swift`](https://github.com/aindaco1/paper/blob/689f49e3ff9289c180d92f18c489352a897053e8/Sources/Paper/Vendor/Deckle/CustomPaper.swift), extraídos de la revisión fijada de Deckle. Usa esa implementación como referencia al ampliar una receta.

| Campo | Significado |
| --- | --- |
| `id`, `name` | Identidad original y nombre visible; la importación asigna una identidad local nueva |
| `tintRed`, `tintGreen`, `tintBlue` | Canales de color del tinte |
| `wash` | Intensidad de la capa de tinte |
| `weave`, `blotch` | Aportaciones del entramado y de la textura de baja frecuencia |
| `engineVersion` | Motor: legacy (1), spectral (2) o spectral-plus (3) |
| `seed` | Semilla determinista de renderizado |
| `fiberAngle`, `fiberStrength`, `surfaceRoughness` | Controles del motor spectral-plus |
| `darkGrainStrength`, `lightGrainStrength` | Ajustes opcionales de intensidad del grano |

Las recetas antiguas pueden omitir campos nuevos. El decodificador aplica valores de compatibilidad y, si hace falta, obtiene una semilla determinista a partir de la identidad original. El motor limita los parámetros a sus rangos válidos. Paper rechaza números no finitos y datos incompletos o incompatibles. Elimina los caracteres de control y los espacios al principio y al final del nombre, que debe seguir siendo legible y tener un máximo de 80 caracteres.

Paper permite importar y eliminar recetas. Esta versión no incluye un editor ni una galería en línea.

<a id="library-backups"></a>

## Copias de la biblioteca

**Export library…** crea una copia JSON versionada con recetas personalizadas, favoritos y hasta ocho aspectos guardados. **Import library…** la fusiona con la colección actual. Los identificadores en conflicto de recetas y aspectos se reasignan juntos; volver a importar el mismo contenido no crea duplicados. Una fusión inválida o que supere los límites no cambia nada.

La copia tiene el mismo límite de 1 MiB. No incluye la ciudad, reglas de apps, identidades de pantallas, perfiles de escritorio, atajos ni todos los demás ajustes. Consulta [`PaperArchive.swift`](https://github.com/aindaco1/paper/blob/689f49e3ff9289c180d92f18c489352a897053e8/Sources/Paper/PaperArchive.swift) y sus pruebas para ver el comportamiento exacto.

<a id="credit"></a>

## Créditos

Quienes contribuyen a Deckle crearon el modelo de recetas, la conversión de presets y el motor de texturas que usamos aquí. Paper conserva sus avisos MIT y registra el código exacto en el [manifiesto de dependencias](https://github.com/aindaco1/paper/blob/689f49e3ff9289c180d92f18c489352a897053e8/docs/vendor-sources.json). Consulta los [avisos de terceros](https://github.com/aindaco1/paper/blob/689f49e3ff9289c180d92f18c489352a897053e8/THIRD_PARTY_NOTICES.md).

<a id="museum-studies"></a>

## Estudios del museo

Usa **Import paper…** para añadir las recetas Spectral+ que te gusten. Prueba una intensidad del 20 al 35% con texto, dibujos de líneas finas o fotografías en blanco y negro.

- [Kanagawa Fibre](https://github.com/aindaco1/paper/blob/689f49e3ff9289c180d92f18c489352a897053e8/docs/examples/met-45434.decklepaper.json) toma como referencia los bordes claros de [una xilografía de Hokusai](https://www.metmuseum.org/art/collection/search/45434).
- [Copperplate](https://github.com/aindaco1/paper/blob/689f49e3ff9289c180d92f18c489352a897053e8/docs/examples/met-336228.decklepaper.json) estudia las líneas finas de [Melencolia I, de Durero](https://www.metmuseum.org/art/collection/search/336228).
- [Silver Street](https://github.com/aindaco1/paper/blob/689f49e3ff9289c180d92f18c489352a897053e8/docs/examples/met-631027.decklepaper.json) se inspira en los tonos cálidos de [una fotografía callejera](https://www.metmuseum.org/art/collection/search/631027).

El Met identifica las tres imágenes como obras de dominio público. Las recetas solo contienen parámetros y una semilla fija. Un borde claro y uniforme de la imagen digital puede reflejar el tono del soporte o del escáner. Los resultados son interpretaciones visuales.

Para reproducir un estudio, guarda en tu Mac la ficha de la obra de la [API del Met](https://metmuseum.github.io/) y su archivo primaryImageSmall. Por ejemplo, ejecuta `swift script/study_papers.swift 45434.json 45434.jpg` y guarda la salida estándar en un archivo .decklepaper.json. La herramienta comprueba la marca de dominio público y mide el color, la variación y la dirección de los detalles de una zona clara. Deckle genera el grano a partir de estos parámetros. No se incluye ninguna imagen del museo.

<a id="source-material"></a>

## Material de origen

Esta página sigue el código de Paper en [`689f49e`](https://github.com/aindaco1/paper/tree/689f49e3ff9289c180d92f18c489352a897053e8). Su contenido técnico se mantiene en [docs/recipes.md](https://github.com/aindaco1/paper/blob/689f49e3ff9289c180d92f18c489352a897053e8/docs/recipes.md). Los detalles sobre los servicios de este sitio web se mantienen aquí.

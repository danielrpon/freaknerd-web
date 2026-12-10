---
version: 1
slug: "blueprint-cosmetica-index-html"
primary_target: "blueprint-cosmetica/index.html"
related_targets: []
---

# Surface brief · /blueprint-cosmetica/

Scope: página de producto independiente en freaknerd.co. Modo: Persuade.
Audiencia: gerentes y dueños de pymes de perfumería con marca propia (1–3 marcas), sin área de investigación. Llegan por referido o LinkedIn y leen en el celular.
Acción: escribir por WhatsApp («Hablemos de tu marca»).
Prueba disponible: el método (5 sesiones, 15 plantillas), la trayectoria de los consultores en texto. Sin casos, testimonios, logos ni cifras de resultado. Sin precios.
Restricciones: solo perfumería; otras categorías como «próximamente». Ningún dato ni nombre del primer cliente. No publicar hasta cumplir la bandera (primer caso andando + visto bueno de Mathias). Bloque de trayectoria de Mathias pendiente de su visto bueno.

## Direction contract
THESIS: la página demuestra el mecanismo antes de explicarlo: el plano de la partida. Un tablero de ajedrez con los seis espacios de demanda de la categoría, tus fichas (naranja), las de la competencia (blanco) y la jugada hacia el espacio donde nadie juega. Hilo de toda la página: espacios de demanda = el tablero (sesiones 1 y 2), dónde jugar = las fichas (3 y 4), cómo ganar = las jugadas (5). La rueda olfativa deja el héroe y pasa a la sesión 4 como herramienta de competencia y precio. Rechaza el héroe de titular sobre botón con fila de tarjetas.
OWN-WORLD: marca v2 de Freaknerd: crema #F4EFE6 de fondo, pizarra #2C312E, naranja #FF4A1C solo para el hueco y la acción, azul #2E4FA6 para competencia y rótulos mono; Montserrat 900 en titulares, JetBrains Mono en etiquetas; celdas rectas, sin radios ni sombras.
STORY: el visitante entiende que su equipo puede decidir dónde gana cada marca sin depender de estudios costosos (mensaje único: «Sin depender de estudios costosos: el tablero se arma con lo que tu equipo ya sabe y con conversaciones en tienda y con distribuidores. Si ya tienes un estudio, lo usamos.»), cree que el método es concreto (5 sesiones que dejan piezas) y escribe por WhatsApp.
FIRST VIEWPORT: izquierda ~45%: titular del one-pager «Tu perfume ya huele bien. Falta decidir dónde gana.» con la celda seleccionada en «dónde gana»; bajada (programa de cinco sesiones de 2 horas, en tres meses, solo para perfumería) con «tu equipo» resaltado en tinte naranja; botón de WhatsApp «Hablemos de tu marca» y enlace a las sesiones; debajo, la nota de estudios. Derecha: el tablero a ~510px (panel azul, cuadrícula 8×8, seis espacios punteados con rótulo mono: Diario · para mí, Ocasión especial, Regalo práctico, Regalo de lujo, Expresarme, Descubrir), leyenda Tus fichas · Competencia · Donde nadie juega, «Ejemplo ilustrativo» y la lectura aria-live. En celular el tablero va debajo del botón, a ancho completo, y la nota de estudios después del tablero.
FORM: estructura 4 de la lista propia (el tablero primero), dealt lead. seed:2fbbdd2c7e511758
SIGNATURE INTERACTION: al entrar, una sola vez, las fichas caen en su lugar, luego se dibuja la jugada (reina, caballo y torre) y al final se marca en naranja el espacio donde nadie juega (Regalo de lujo). Al pasar, tocar o enfocar con teclado un espacio, se enciende y un texto aria-live dice su nombre, qué lo define y quién juega ahí. Reduced-motion y sin JS: todo quieto y completo desde el inicio. La rueda olfativa (sesión 4) conserva su lectura al pasar/tocar/enfocar un gajo, sin animación de entrada, a ~470px y con rótulos solo en las subfamilias clave.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

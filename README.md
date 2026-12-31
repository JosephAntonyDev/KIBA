# KIBA · Arena de clanes

Aplicación React, TypeScript y Vite con Firebase Auth y [KIBA-API](https://github.com/JosephAntonyDev/KIBA-API). Con Node 24 ejecuta `npm ci`, `npm run dev` y abre [KIBA](http://localhost:5196/). Usa `npm test` y `npm run build` para verificar la aplicación. `npm run dev` reenvía /v1 a producción: usa una cuenta de prueba, porque los cambios son reales. `npm run dev:local` abre el puerto 5197 con sesiones de invitado y la API en `127.0.0.1:8787`, sin tocar producción.

## Identidad

KIBA significa colmillo. De ahí sale todo el sistema: el patrón uroko de escamas hecho con el colmillo del logo, los bordes dentados y los estandartes de tela. Vive en `src/brand`:

- `crest.ts` dibuja el emblema de cada clan a partir de su nombre. El mismo nombre da siempre el mismo dibujo. Si el clan elige un logo, se usa el logo.
- `weave.ts` teje el estandarte en un canvas y `Cloth.tsx` lo mueve con el viento. Se detiene fuera de la pantalla y no se anima con movimiento reducido.
- `theme.css` reúne colores, tipografía y piezas comunes.

Las ilustraciones propias se modelan en Blender con `scripts/artwork.mjs`. Los detalles están en [ARTWORK.md](ARTWORK.md).

## Páginas

| Ruta | Contenido |
| --- | --- |
| `#portada` | Estandartes de los líderes, próximo torneo y últimos resultados |
| `#ranking/TEMPORADA/JUEGO` | Podio, posiciones, movimiento semanal y racha |
| `#juegos` y `#juego/ID` | Ambiente, mejores clanes y torneos de cada juego |
| `#clan/ID` | Página del clan. Cambia para visitante, integrante, capitán y líder |
| `#nuevo-clan` y `#editar-clan/ID` | Formulario con el estandarte en vivo |
| `#explorar` | Eventos públicos con filtros |
| `#ver/ID` | Evento en vivo, sin cuenta |

## Portada

La raíz abre una portada pública. #explorar muestra eventos reales publicados por sus creadores. La búsqueda por evento, clan o juego se combina con los filtros de tipo, juego y estado antes de paginar. Las tarjetas muestran el nombre y el logo actuales del clan organizador. Los eventos privados, incluidos los anteriores a esta función, solo se comparten con el enlace de espectador. Cambiar a privado cierra el acceso desde Explorar y conserva el enlace de Compartir hasta que se desactive. #inicio y #crear pasan por Firebase. Las rutas #ver siguen abriendo los enlaces del clan sin registro.

## Compartir en vivo

En un evento propio, abre Compartir y crea el enlace. Puedes copiarlo o abrir WhatsApp para elegir el destinatario. Cualquiera con la URL puede ver los nombres, el juego, los premios y los resultados. Desactivar enlace corta el acceso. Volver a activarlo genera otro enlace. La vista de espectador usa EventSource y reintenta si pierde la conexión.

## Reglas

Se admiten de 2 a 50 nombres únicos. En eliminación directa, las plazas libres dan pase a los primeros inscritos. Si se eligen tres lugares con cuatro o más participantes, los perdedores de semifinales juegan por el bronce. En liga hay una vuelta, tres puntos por victoria, cero por derrota y desempate por orden de inscripción. En el formato mixto el primero juega contra el último clasificado, el segundo contra el penúltimo y así sucesivamente.

Elige de uno a tres lugares en copas o formato mixto. En liga y sorteos puedes elegir hasta el total de participantes. El premio es opcional y se asigna en orden.

## Sorteos

Hay tres modos: ruleta, eliminación y equipos equilibrados. La API decide y guarda el resultado antes de animar, y la web solo lo muestra: `outcome.ts` compara lo que ya se vio con lo guardado, y cada escena recibe ese resultado. Quien organiza y quien mira usan el mismo componente. Se puede excluir a ganadores anteriores del clan, dar más boletos a alguien (la probabilidad queda a la vista), sortear varios premios y repetir uno con motivo.

Para agregar un modo, regístralo en `modes` (`src/raffle/application.ts`, con su copia en la API) y crea su escena en `src/raffle/stages`. Si reparte en vez de elegir, usa `splits`.

«Comprobar resultados» repite el cálculo en el navegador con la semilla publicada.

## Módulos

- auth define el puerto Identity y el adaptador Firebase. Las contraseñas solo se envían a Firebase.
- events y community definen sus repositorios y adaptadores HTTP. workspace coordina la carga paginada y las escrituras con revisión.
- brand contiene el emblema, la tela, el patrón y el tema.
- ranking, landing y app cubren el ranking, las páginas públicas y el marco de la web.
- tournament y raffle presentan los duelos y sorteos confirmados por la API.
- games ofrece el catálogo con [imágenes de las tiendas oficiales](ARTWORK.md).
- shared incluye el transporte con renovación del token y los componentes comunes.

Los datos se cargan al iniciar sesión y recargar la página. Las ediciones concurrentes se rechazan si la revisión está desactualizada. El contenido del antiguo prototipo no se importa. Cloudflare Workers Builds publica dist con Wrangler.

## Referencias de diseño

La [tabla M7 Arena](https://dribbble.com/shots/27234445-Daily-UI-019-M7-Arena-eSports-Leaderboard) inspiró separar el ganador destacado del detalle de lugares para mantener legibles los nombres en móvil. [Ruleta Aleatoria](https://ruleta-aleatoria.es/) reúne audio y resultados. Aquí el volumen se mantiene bajo mediante síntesis Web Audio y se puede silenciar desde Ajustes. El selector usa un diálogo nativo con cierre por Escape siguiendo el [patrón de WAI](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).

El [flujo de seguimiento de torneos de Arma](https://dribbble.com/shots/24041863-Esports-Tournament-Tracker-Flow) reúne cruces y posiciones. KIBA separa las rondas en pantallas estrechas para no comprimir los nombres. [Wheel and Names](https://www.wheelandnames.com/es/wheel-of-names/) ofrece retirada opcional del ganador. Aquí se aplica siempre dentro del sorteo. El símbolo es un SVG propio.

La ruta #clan/ID presenta los integrantes, la portada, el logo y los eventos públicos de un clan mientras tenga al menos uno publicado.

En Mis clanes puedes invitar a una cuenta por @usuario o compartir un enlace revocable de siete días. Las cuentas vinculadas aparecen en el listado de integrantes. El líder administra el clan, organiza eventos en su nombre y puede traspasarlo. Los capitanes invitan y responden solicitudes.

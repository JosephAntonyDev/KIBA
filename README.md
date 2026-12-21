# KIBA · Arena de clanes

Aplicación React, TypeScript y Vite con Firebase Auth y [KIBA-API](https://github.com/JosephAntonyDev/KIBA-API). Con Node 24 ejecuta `npm ci`, `npm run dev` y abre [KIBA](http://localhost:5196/). Usa `npm test` y `npm run build` para verificar la aplicación. El servidor de desarrollo reenvía /v1 a producción. Usa una cuenta de prueba. Los cambios son reales.

## Portada

La raíz abre una portada pública. #explorar muestra eventos reales publicados por sus creadores. La búsqueda por evento, clan o juego se combina con los filtros de tipo, juego y estado antes de paginar. Las tarjetas muestran el nombre y el logo actuales del clan organizador. Los eventos privados, incluidos los anteriores a esta función, solo se comparten con el enlace de espectador. Cambiar a privado cierra el acceso desde Explorar y conserva el enlace de Compartir hasta que se desactive. #inicio y #crear pasan por Firebase. Las rutas #ver siguen abriendo los enlaces del clan sin registro.

## Compartir en vivo

En un evento propio, abre Compartir y crea el enlace. Puedes copiarlo o abrir WhatsApp para elegir el destinatario. Cualquiera con la URL puede ver los nombres, el juego, los premios y los resultados. Desactivar enlace corta el acceso. Volver a activarlo genera otro enlace. La vista de espectador usa EventSource y reintenta si pierde la conexión.

## Reglas

Se admiten de 2 a 50 nombres únicos. En eliminación directa, las plazas libres dan pase a los primeros inscritos. Si se eligen tres lugares con cuatro o más participantes, los perdedores de semifinales juegan por el bronce. En liga hay una vuelta, tres puntos por victoria, cero por derrota y desempate por orden de inscripción. En el formato mixto el primero juega contra el último clasificado, el segundo contra el penúltimo y así sucesivamente.

Elige de uno a tres lugares en copas o formato mixto. En liga y ruleta puedes elegir hasta el total de participantes. Cada giro equivale a una persona ganadora distinta y el premio es opcional. Los premios se asignan en orden. Se solicita entropía a Web Crypto al pulsar el botón y se descartan los valores sobrantes antes de aplicar el módulo. El resultado se guarda antes de animar para que una recarga no repita el giro. La API calcula y guarda los resultados en D1. El historial se reconstruye desde los premios.

## Módulos

- auth define el puerto Identity y el adaptador Firebase. Las contraseñas solo se envían a Firebase.
- events y community definen sus repositorios y adaptadores HTTP. workspace coordina la carga paginada y las escrituras con revisión.
- tournament y raffle presentan los duelos y giros confirmados por la API.
- games ofrece el catálogo con [imágenes de las tiendas oficiales](ARTWORK.md).
- shared incluye el transporte con renovación del token y los componentes comunes.

Los datos se cargan al iniciar sesión y recargar la página. Las ediciones concurrentes se rechazan si la revisión está desactualizada. El contenido del antiguo prototipo no se importa. Cloudflare Workers Builds publica dist con Wrangler.

## Referencias de diseño

La portada toma como referencia la composición de [esta propuesta para eSports](https://dribbble.com/shots/27104861-Gaming-Website-Design-Esports-Tournament-Landing-Page-UI-UX) y la entrada a torneos de [TeamWars](https://teamwars.pro/es). KIBA adapta el encuadre del samurái en móvil.

La [tabla M7 Arena](https://dribbble.com/shots/27234445-Daily-UI-019-M7-Arena-eSports-Leaderboard) inspiró separar el ganador destacado del detalle de lugares para mantener legibles los nombres en móvil. [Ruleta Aleatoria](https://ruleta-aleatoria.es/) reúne audio y resultados. Aquí el volumen se mantiene bajo mediante síntesis Web Audio y se puede silenciar desde Ajustes. El selector usa un diálogo nativo con cierre por Escape siguiendo el [patrón de WAI](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).

El [flujo de seguimiento de torneos de Arma](https://dribbble.com/shots/24041863-Esports-Tournament-Tracker-Flow) reúne cruces y posiciones. KIBA separa las rondas en pantallas estrechas para no comprimir los nombres. [Wheel and Names](https://www.wheelandnames.com/es/wheel-of-names/) ofrece retirada opcional del ganador. Aquí se aplica siempre dentro del sorteo y se numeran los segmentos con más de 24 jugadores para mantenerlos legibles. Los emblemas de animales se generaron para KIBA y el símbolo es un SVG propio.

La ruta #clan/ID presenta los integrantes, la portada, el logo y los eventos públicos de un clan mientras tenga al menos uno publicado.

En Mis clanes puedes invitar a una cuenta por @usuario o compartir un enlace revocable de siete días. Las cuentas vinculadas aparecen en el listado de integrantes. Solo el creador administra el clan y organiza eventos en su nombre.

# KIBA · Arena de clanes

Mockup interactivo de un organizador local. React, TypeScript y Vite. Con Node 24, ejecuta `npm ci` y `npm run dev`. Abre [KIBA](http://127.0.0.1:5196/). Usa `npm test` para probar las reglas y `npm run build` para validar los tipos y generar dist.

## Una partida de prueba

- Abre Copa Rōnin y selecciona ganadores. Cada ronda se habilita cuando termina la anterior. Puedes deshacer el último resultado.
- Crea una liga con tres nombres, elige dos clasificados y completa los tres duelos. El tercero obtiene el bronce y los dos primeros juegan la final.
- Abre Lluvia de diamantes y gira. Recarga la página para comprobar que se conserva el premio. El historial reúne los sorteos y los podios.

## Reglas del prototipo

Se admiten de 2 a 50 nombres únicos. En eliminación directa, las plazas libres dan pase a los primeros inscritos. Si se eligen tres lugares con cuatro o más participantes, los perdedores de semifinales juegan por el bronce. En liga hay una vuelta, tres puntos por victoria, cero por derrota y desempate por orden de inscripción. En el formato mixto el primero juega contra el último clasificado, el segundo contra el penúltimo y así sucesivamente.

Elige de uno a tres lugares en copas o formato mixto. En liga y ruleta puedes elegir hasta el total de participantes. Cada giro equivale a una persona ganadora distinta y el premio es opcional. Los premios se asignan en orden. Se solicita entropía a Web Crypto al pulsar el botón y se descartan los valores sobrantes antes de aplicar el módulo. El resultado se guarda antes de animar para que una recarga no repita el giro. Los datos son editables desde el navegador. Para premios reales se necesitaría validación del servidor.

## Módulos y límites

- **events** define Competition y el puerto EventStore, validación, creación, listado e historial. browser.ts adapta localStorage y Web Crypto.
- **tournament** separa el cálculo puro de tabla y eliminatorias en domain.ts, el registro de resultados en application.ts y la presentación en Board y Bracket.
- **raffle** recibe un puerto RandomSource y mantiene el cálculo separado de la animación de Wheel.
- **games** ofrece un catálogo de doce juegos con [imágenes de las tiendas oficiales](ARTWORK.md), búsqueda y favoritos.
- **community** gestiona perfiles, clanes y listas de participantes. Incluye un clan de muestra.
- **shared** reúne navegación, metadatos, estados y estilos comunes. main.tsx conecta los adaptadores y las vistas.

Cada compilación de producción usa claves nuevas de almacenamiento local para eventos y perfil. La demo vuelve a su estado inicial al publicar una compilación nueva y conserva los cambios entre recargas de la misma versión. Los integrantes que se editan en un evento no cambian la plantilla del clan. Las muestras se usan al iniciar sin datos. No hay sincronización entre pestañas, cuentas ni servidor. Para una API, convertir EventStore a operaciones asíncronas, manejar errores y versiones por evento, y trasladar las decisiones de sorteo y validación al servidor.

## Referencias de diseño

La [tabla M7 Arena](https://dribbble.com/shots/27234445-Daily-UI-019-M7-Arena-eSports-Leaderboard) inspiró separar el ganador destacado del detalle de lugares para mantener legibles los nombres en móvil. [Ruleta Aleatoria](https://ruleta-aleatoria.es/) reúne audio y resultados. Aquí el volumen se mantiene bajo mediante síntesis Web Audio y se puede silenciar desde Ajustes. El selector usa un diálogo nativo con cierre por Escape siguiendo el [patrón de WAI](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).

El [flujo de seguimiento de torneos de Arma](https://dribbble.com/shots/24041863-Esports-Tournament-Tracker-Flow) reúne cruces y posiciones. KIBA separa las rondas en pantallas estrechas para no comprimir los nombres. [Wheel and Names](https://www.wheelandnames.com/es/wheel-of-names/) ofrece retirada opcional del ganador. Aquí se aplica siempre dentro del sorteo y se numeran los segmentos con más de 24 jugadores para mantenerlos legibles. Los emblemas de animales se generaron para KIBA y el símbolo es un SVG propio.

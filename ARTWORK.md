# Recursos gráficos de KIBA

## Catálogo de juegos

Iconos del App Store de México y portadas de Xbox en WebP de 440 × 440. Las marcas e imágenes pertenecen a sus respectivos titulares.

- [Mobile Legends: Bang Bang](https://apps.apple.com/mx/app/mobile-legends-bang-bang/id1160056295) · mlbb.webp
- [Free Fire: Felices Fiestas](https://apps.apple.com/mx/app/free-fire-felices-fiestas/id1300146617) · ff.webp
- [Call of Duty®: Mobile](https://apps.apple.com/mx/app/call-of-duty-mobile/id1287282214) · cod.webp
- [Minecraft: Explora con amigos](https://apps.apple.com/mx/app/minecraft-explora-con-amigos/id479516143) · minecraft.webp
- [Clash Royale](https://apps.apple.com/mx/app/clash-royale/id1053012308) · clash.webp
- [Brawl Stars](https://apps.apple.com/mx/app/brawl-stars/id1229016807) · brawl.webp
- [Roblox](https://apps.apple.com/mx/app/roblox/id431946152) · roblox.webp
- [Magic Chess: Go Go](https://apps.apple.com/mx/app/magic-chess-go-go/id6612014908) · chess.webp
- [VALORANT](https://www.xbox.com/en-US/games/store/p/9N1NLJK9SKRN) · valorant.webp
- [Rocket League®](https://www.xbox.com/en-US/games/store/p/C125W9BG2K0V) · rocket.webp
- [Tom Clancy's Rainbow Six Siege](https://www.xbox.com/en-US/games/store/p/C12T09DSVP8J) · r6.webp
- [Fortnite](https://www.xbox.com/en-US/games/store/p/BT5P2X999VH2) · fortnite.webp

## Fondos astronómicos

NASA Image and Video Library

- [carina_nebula](https://images.nasa.gov/details/carina_nebula)
- [PIA12348](https://images.nasa.gov/details/PIA12348)
- [PIA03653](https://images.nasa.gov/details/PIA03653)
- [PIA15416](https://images.nasa.gov/details/PIA15416)

## Personalización

Los nueve emblemas de animales de `public/avatars` son ilustraciones generadas para KIBA. Se usan en perfiles y clanes y no se reemplazan.

`cat.webp` es una imagen aportada por el dueño del proyecto para usarla de foto de perfil. El personaje parece ser Jiji, de Studio Ghibli, y pertenece a su titular.

## Ilustraciones propias

Trece portadas y doce máscaras modeladas por código en Blender y renderizadas con Cycles. No usan modelos, texturas ni fotografías de terceros. Las telas llevan los mismos emblemas que genera la web.

```sh
node scripts/artwork.mjs             # todas, unos tres minutos con GPU
node scripts/artwork.mjs dragon fox  # solo esas
```

Necesita Blender 4.2 o posterior. Si no está en el PATH, indica el ejecutable en la variable `BLENDER`.

- Portadas: Estandartes, Fauces, Duelo, Dragón, Tesoro, Kitsune, Kabuto, Hielo, Cerezos, Castillo, Torii, Campamento y Velocidad.
- Máscaras: `mask-*.webp`, `mage.webp`, `skull.webp` y `helmet.webp`.

El script nunca toca Rōnin, Sombras, Katana neón, los emblemas de animales, el gato ni el arte de los juegos.

## Portadas de Mobile Legends

Ilustraciones oficiales de MOONTON recortadas para los banners de KIBA. Las imágenes pertenecen a sus titulares.

- [Nolan](https://play.mobilelegends.com/lore/hero/Nolan)
- [Hayabusa](https://play.mobilelegends.com/lore/hero/Hayabusa)
- [Miya](https://play.mobilelegends.com/lore/hero/Miya)
- [Kagura](https://play.mobilelegends.com/lore/hero/Kagura)
- [Ling](https://play.mobilelegends.com/lore/hero/Ling)

Rōnin, Sombras y Katana neón son ilustraciones originales generadas para KIBA.

## Retratos de personajes

Los retratos se sirven desde `public/avatars` en WebP. Alpha y Sun también tienen versiones panorámicas en `public/covers`.

- Mobile Legends, arte de MOONTON en las fichas de [Nolan](https://play.mobilelegends.com/lore/hero/Nolan), [Alpha](https://play.mobilelegends.com/lore/hero/Alpha), [Miya](https://play.mobilelegends.com/lore/hero/Miya), [Hayabusa](https://play.mobilelegends.com/lore/hero/Hayabusa), [Kagura](https://play.mobilelegends.com/lore/hero/Kagura), [Ling](https://play.mobilelegends.com/lore/hero/Ling), [Layla](https://play.mobilelegends.com/lore/hero/Layla), [Gusion](https://play.mobilelegends.com/lore/hero/Gusion), [Fanny](https://play.mobilelegends.com/lore/hero/Fanny), [Alucard](https://play.mobilelegends.com/lore/hero/Alucard), [Lancelot](https://play.mobilelegends.com/lore/hero/Lancelot).
- [Sun, Spring Blessings](https://www.uhdpaper.com/2021/11/sun-spring-blessings-skin-4k-1061f.html) de Mobile Legends, vía UHDpaper.
- [Valorant API](https://valorant-api.com/v1/agents?isPlayableCharacter=true), iconos de agentes de Riot Games.
- [Data Dragon](https://ddragon.leagueoflegends.com/cdn/16.24.1/data/en_US/champion.json), iconos de campeones de League of Legends, versión 16.24.1.
- [Brawlify](https://brawlify.com/brawlers/), retratos de Brawl Stars de Supercell.

## Más portadas

- Mobile Legends incluye también los retratos panorámicos de Gusion, Layla, Fanny, Lancelot y Alucard de las fichas enlazadas arriba.
- League of Legends utiliza ilustraciones de [Data Dragon de Riot Games](https://developer.riotgames.com/docs/lol#data-dragon) de Ahri, Jinx, Yasuo, Akali, Zed, Lux, Ekko y Vi.

Las portadas de Valorant, Rocket League, Fortnite y Rainbow Six Siege utilizan arte promocional y capturas de las fichas de Xbox enlazadas en el catálogo.

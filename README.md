# Meridian · 3D World

[Explore online](https://alind1007.github.io/3D-World/) · [Download the standalone HTML](https://github.com/Alind1007/3D-World/raw/refs/heads/main/index.html)

Choose a landscape and select **Enter world**. Meridian opens in Winter Valley. Explore at your own pace, with no scores or time limits.

## Map and discoveries

There are 15 interactive discoveries across five worlds. Open the map with **M** or tap the minimap. Choose a pin or a location in the list. The blue arrow marks your position. North is up.

- **Follow arrow** keeps you in control. The arrow points to the next turn along the dashed route. In Ocean or Orbit, watch for the rise and dive hints.
- **Guide me** takes you along the route and turns the camera toward the discovery. Use the movement keys or press **G** to take control again.
- When you arrive, press **F** or tap the action on screen. Use **Next** to find another discovery, or explore freely.

Checkmarks are saved locally when the browser allows storage. The online site and the downloaded file may keep separate progress.

## Mac and PC

Point with your mouse or trackpad to steer. Keep the pointer near the center for straight travel and move toward an edge for a faster turn. Open **Controls** to adjust steering sensitivity.

| Input | Action |
| --- | --- |
| M | Open or close the map |
| G | Start or stop the guide |
| F | Interact at the selected destination |
| W / S | Move forward / backward |
| A / D | Strafe left / right |
| Either Shift (⇧) | Hold to boost while moving |
| Hold primary click | Travel forward without a keyboard |
| Space | Toggle auto-glide for hands-free forward movement |
| Arrow keys | Look around |
| E / Q | Rise / descend in Ocean and Orbit |
| R | Return to the starting view |
| Esc or Worlds | Return to the world selector |

On touchscreens, hold one finger on the scene to travel and slide it to steer. Touch with a second finger to boost. Release to stop.

## Places to explore

| World | Route |
| --- | --- |
| Coral Passage | Dive into Pearl Grotto for a chest, send up a signal at the wreck, and awaken the crystals in Violet Hollow. |
| Earth Orbit | Power the station, ignite the plasma gate and call a meteor shower from the lookout. |
| Winter Valley | Light a fire by the cabin, illuminate the bridge and reveal the aurora upstream. |
| Palm Lagoon | Launch a sailboat, turn on the lighthouse and trigger an eruption at Ember Caldera. |
| Neon Bay | Remix the neon, start the observation wheel and launch fireworks at the western intersection. |

## Offline use

Download the complete `index.html` (about 36 MB) and open it in a browser with WebGL 2 and hardware acceleration. All code, textures and preview images are embedded. No installation, server or network connection is needed after downloading.

The scenes combine procedural geometry, photographic textures, shaders and animated wildlife. They have bounded terrain and simplified collisions. A desktop GPU is recommended. The renderer adjusts resolution while exploring to reduce frame drops.

## Credits

- [Three.js](https://threejs.org/) r175, MIT license included in the HTML. Water normal map from the Three.js examples.
- [Poly Haven](https://polyhaven.com/) CC0 surface textures, normal maps and sky panoramas. Asset names appear in the HTML.
- Earth, Moon and cloud maps from the [Three.js planet textures](https://github.com/mrdoob/three.js/tree/dev/examples/textures/planets) and the [three-globe night map](https://github.com/vasturiano/three-globe/blob/master/example/img/earth-night.jpg).
- [NASA Goddard Scientific Visualization Studio](https://svs.gsfc.nasa.gov/3895/) star map.

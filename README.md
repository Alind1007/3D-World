# Meridian · 3D World

[Explore online](https://alind1007.github.io/3D-World/) · [Download the standalone HTML](https://github.com/Alind1007/3D-World/raw/refs/heads/main/index.html)

Meridian opens in Winter Valley. Select **Begin the crossing** to play The Long Night, or choose **Ocean → Begin the dive** for Echoes Below. Both chapters offer **Explore freely**. Orbit, Island and City open directly in free exploration.

## Echoes Below

Three silent relays guard the migration route through Coral Passage. Restore them in any order to hear the calls of a humpback and her calf.

- **C** or **Sonar** sends a pulse through the reef and lights up the route. Use **G** for a guided swim.
- **F** or **Tune relay** starts a repair. Press **F** or tap **Lock signal** as the white line crosses the green band. Each successive relay needs one more lock. A miss widens the band for another try.
- **Oxygen** drains faster when boosting. Rise into open water near the surface or repair a relay to refill. An emergency ascent preserves repaired relays. **Assist** slows oxygen loss and makes signals easier to catch.
- Earn a star for completing the dive, another for perfect tuning and a third for avoiding emergency ascents. Select **Swim with them** to follow the whales without an oxygen limit.

## Field journal

Open **Journal** on the world selector and choose any of 15 landmarks to travel there in free exploration. Press **P** or tap the camera to freeze the scene. Drag to aim, adjust the zoom, choose a film look and toggle the grid. **Save PNG** downloads a clean image without the interface. Press **P** again or choose **Exit** to resume.

When the landmark name appears in the viewfinder, saving also adds a small preview to the journal. Returning for a new photo replaces that preview. The collection stays in this browser when local storage is available. Photos and interaction checkmarks are separate.

## The Long Night

The Meridian beacon has gone dark. Carry fire up Winter Valley and light five fires before the blizzard takes you.

- **Warmth** falls in the cold, faster in the storm and in the river. Stand by a lit fire to recover.
- **Your torch** halves the cold. Light it at any burning fire with **F**. Sprinting burns it faster.
- **Gusts** blow it out. Listen for the rising wind, then hold **C**, the right mouse button or **Shield** on touchscreens.
- **Aurora shards** glow away from the direct route and restore warmth. The map shows all five fires and marks uncollected shards with gold diamonds.
- If you collapse, you wake beside the last fire you lit.
- Earn stars for finishing, for finding every shard and for never collapsing. Your best time is saved locally.

Press **G** for a trail of lights to the next fire. Turn on **Assist** in Controls for gentler cold and the full auto-guide.

## Map and discoveries

There are 15 interactive discoveries across five worlds. Open the map with **M** or tap the minimap. Choose a pin or a location in the list. The blue arrow marks your position. North is up.

- **Follow arrow** keeps you in control. The arrow points to the next turn along the dashed route. In Ocean or Orbit, watch for the rise and dive hints.
- **Guide me** takes you along the route and turns the camera toward the discovery. Use the movement keys or press **G** to take control again.
- When you arrive, press **F** or tap the action on screen. Use **Next** to find another discovery, or explore freely.

Checkmarks are saved locally when the browser allows storage. The online site and the downloaded file may keep separate progress.

## Mac and PC

Click the scene to look around with the mouse, and press **Esc** to free the pointer. Turn off **Mouse look** in **Controls** to steer by pointing instead. Controls also has sensitivity, music, sound effects, reduced camera motion and Assist.

| Input | Action |
| --- | --- |
| M | Open or close the map |
| G | Start or stop the guide |
| F | Interact at the selected destination |
| C | Send a sonar pulse underwater or shield the torch in winter |
| Right mouse | Shield your torch |
| P | Enter or leave photo mode |
| N | Mute or unmute |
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

Download the complete `index.html` (about 36 MB) and open it in a browser with WebGL 2 and hardware acceleration. All code, textures and preview images are embedded, and all music and sound effects are generated by the page. No installation, server or network connection is needed after downloading.

The scenes combine procedural geometry, photographic textures, shaders and animated wildlife. They have bounded terrain and simplified collisions. A desktop GPU is recommended. The renderer adjusts resolution while exploring to reduce frame drops.

## Credits

- [Three.js](https://threejs.org/) r175, MIT license included in the HTML. Water normal map from the Three.js examples.
- [Poly Haven](https://polyhaven.com/) CC0 surface textures, normal maps and sky panoramas. Asset names appear in the HTML.
- Earth, Moon and cloud maps from the [Three.js planet textures](https://github.com/mrdoob/three.js/tree/dev/examples/textures/planets) and the [three-globe night map](https://github.com/vasturiano/three-globe/blob/master/example/img/earth-night.jpg).
- [NASA Goddard Scientific Visualization Studio](https://svs.gsfc.nasa.gov/3895/) star map.

# Meridian · 3D World

[Explore the five worlds](https://alind1007.github.io/3D-World/)

Meridian is a free-roaming 3D experience in a single HTML file. There are no objectives, scores, or time limits.

**Point to travel.** Move the pointer toward a place and let the camera turn and glide. The farther from center you point, the faster you move. Keep the pointer near an edge to turn continuously. Bring it back to the center to stop. On a touchscreen, hold a finger on the scene and release to stop.

Move the pointer to reveal the world selector. The circular arrow returns you to the starting view. The adjacent button toggles full screen where supported.

| World | What to look for |
| --- | --- |
| Ocean | Follow the sandy channel under the stone arch to find the wreck. Look up for sharks and a manta ray. |
| Orbit | Fly past a solar array toward Earth's night side, the Moon and a belt of rocky debris. |
| Valley | Trace the river through pines, wildflowers and snowy ridges. |
| Island | Cross the shallows between two palm-covered islands. |
| City | Follow the wet boulevard past neon towers. Head east from the starting view to reach the waterfront. |

## Offline use

[Download index.html](https://github.com/Alind1007/3D-World/raw/refs/heads/main/index.html) and open it in a modern browser with WebGL 2 and hardware acceleration. All scripts, textures, and shaders are embedded. No server, network connection, or installation is needed after downloading.

The environments are generated in the browser with bounded terrain and simplified object collisions. The renderer adjusts resolution to the frame rate. A desktop GPU is recommended.

## Credits

- [Three.js](https://threejs.org/) r175, MIT license included in the HTML.
- [Poly Haven](https://polyhaven.com/) CC0 surface textures and sky panoramas. Asset names appear in the HTML.
- Earth, Moon and cloud maps from the [Three.js planet textures](https://github.com/mrdoob/three.js/tree/dev/examples/textures/planets) and the [three-globe night map](https://github.com/vasturiano/three-globe/blob/master/example/img/earth-night.jpg).

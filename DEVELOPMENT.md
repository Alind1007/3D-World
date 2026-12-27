# Meridian development

## Reproduce the standalone file

Use Python 3.10 or later from the repository root.

```sh
python3 tools/build.py
python3 tools/build.py --check
```

Commit both source changes and the generated `index.html`. The builder reads the ordered scripts in `src/`, the page and stylesheet, the prebuilt Three.js distribution and the binary files listed in `assets/index.json`. It runs without fetching packages. GitHub Pages serves the same file that you can download. Keep the portfolio separate.

The scripts share a classic-script scope to avoid module fetches under local file URLs. The final script, `boot.js`, starts the game. Preserve the script order and use unique top-level names. Keep existing discovery, mission, picture and field IDs stable. Append new entries with explicit migrations. The current build checks counts for the existing catalogue.

Only rebuild the vendor bundle when changing Three.js or its exports. From `tools/`, run `npm ci` and `npm run vendor`. The lockfile pins the toolchain and `credits.txt` retains the licence and asset acknowledgements. Then regenerate the HTML at the repository root.

## Verification

Install Python Playwright and Chromium for the browser tests. The script uses Chromium on PATH if available. Otherwise use the browser installed by Playwright.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/smoke.py --mode balanced --systems --missions --save /tmp/meridian-check
python3 tests/smoke.py --mode low --systems --save /tmp/meridian-battery
python3 tests/smoke.py --mode high --systems --save /tmp/meridian-high
python3 tests/touch.py --save /tmp/meridian-touch
python3 tests/layout.py
node tests/soles.cjs
```

The harness intercepts one local request with the built bytes, rejects external requests and turns off networking. It uses a synthetic frame clock and software WebGL at 480 × 320. The frame counts establish submitted work at this view. CPU submission time includes driver and host scheduling. Neither is a device benchmark.

* The default run renders seven opening views, checks mirror validity, pauses a static puzzle and sends Guide from reset to all 93 sites.
* `--missions` exercises the 210 consecutive route legs, including stopping and replanning. The test covers travel. It does not solve every puzzle.
* `--systems` exercises study predicates, save merging and rejection, chapel access and consent, animal controls and movement. The pad test reconstructs marker positions from the animation inputs. Inspect the deformed mesh separately.
* `--save DIR` writes per-pass statistics, route results and screenshots. Combine it with `--systems` to render the river and chapel close-ups, encode a photograph and read back the optional local archive.
* `--routes-only` bypasses rendering after startup for faster navigation checks. It cannot validate shaders, images or GPU behaviour.

### Additional regression tests

`tests/layout.py` checks 44 touch layouts across free exploration, winter, the dive and flight controls. It uses the page template and stylesheet without the 3D scene. It flags controls that overlap or sit outside the viewport.

`tests/touch.py` runs a 390 × 844 touch browser with network access disabled and no origin storage. It dispatches touch events for the movement stick, simultaneous camera drag, rise and descend buttons. It also exercises the notebook, the temporary progress warning and the Parish sound gate.

`tests/soles.cjs` runs in Node.js with the committed Three.js bundle. It uses the jungle terrain and the three supplied animal instances in isolation, without props, for 40 simulated seconds at 25 ms intervals. A CPU implementation of the lower shader examines each loaded foot at every step. It samples tiger vertices at or below 14 mm and elephant vertices at or below −11 mm in bind space. It reports horizontal slip in metres per second and the vertical separation from the terrain. The maximum gap includes the rounded edges of the pads. The test fails if any sampled vertex penetrates the terrain by 3 cm or slides by 1 mm/s. Keep the CPU model aligned with skinPose when changing the shader. This test is separate from the in-browser anchor test.

The reef test checks that the four sharks switch between patrol, pursuit and recovery during the replay without jumps in their trajectories. It does not certify collision against every coral branch.

## Profiling a real device

Enable **Show frame statistics** in Controls. Travel from the start of Emerald Basin to Mist Falls, turn back toward the river, then switch to Hollow Parish and enter the chapel. Repeat after warm-up and after a long session. Use **Export frame data** to keep the most recent 600 sampled frames and 240 player frame intervals. Record browser version, hardware, power state, temperature, internal resolution and tier beside each run. The counters are also exposed as `window.meridianMetrics`. The shadow pass is cached separately from live passes. Check p95 and p99 frame times and capture GPU timings separately before tuning the tier caps.

Compare the same route, viewport and time on desktop WebGL 2, an integrated laptop GPU, iOS Safari and Android Chrome. Check both the hosted release and a downloaded local file, including permission failures, backgrounding, touch cancellation, audio unlock, changing the lens, tab restoration and progress transfer. A 60 Hz frame is 16.67 ms. Battery mode uses 33.34 ms as its adaptive resolution target.

## Implementation boundaries

* World files build bounded procedural scenes. Terrain strips share vertices, and each camera selects contiguous tile indices. The common surface query uses the visible grid diagonal. The player motor uses substeps, approximate colliders and a swimming support height. It does not model full rigid-body interactions.
* Texture decoding is staged by world with two concurrent decodes. The browser still parses the complete HTML and encoded payload on startup. Peak memory varies by browser. Budget both decoded images and render targets.
* The custom lighting path uses authored colours, cached directional shadows, wet-surface highlights, contact shading and limited depth-based scattering. The jungle and lagoon lighting cycle grades the image. It does not rotate the shadowed sun or simulate light transport. The dry season affects vegetation and rainfall.
* Procedural leg deformation uses the supplied meshes, four terrain anchors and bend controls. It cannot guarantee contact across every vertex or match a skinned anatomical model with authored motion clips. Species evidence checks pose, framing, distance, terrain and trunk proxies. Fine foliage can still occlude a shot.
* Field studies supplement the 70 original missions. The tram is scenery. The chapel has a walkable aisle. Other buildings retain simplified collision and exteriors.
* Existing local progress keys remain readable. JSON import validates every field before merging. Optional full PNGs stay in the current browser origin. Local file storage rules and eviction vary by browser.

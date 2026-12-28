# Rendering the art

The pictures in `art/` come from these Blender scripts. You only need them to change the art.

1. In a work folder: `python -m venv v && v/bin/pip install bpy numpy pillow`, and copy these scripts there.
2. Fetch the sources named in `art/CREDITS.md`: Poly Haven models and surfaces with `getph.py` (into `ph/` and `tx/`), its skies as 8k HDR files into `hd/`, Smithsonian scans with `getsi.py` (into `si/`, then `undraco.mjs` unpacks them to `si2/`), and the Khronos BarramundiFish as `kh/fish.glb`.
3. Render: `top.py <place> 80`, `walls.py <place> 72`, `tiles.py 0/1`, `worm.py 0/1`, `sprites.py 0/1 <names>`, `friends.py 0/1` (the friendly animals), `beak.py` then `beak_pack.py <art dir>` (the raven seen from underground). `0/2` and `1/2` split the work over two processes. `SPP` and `K` in the environment set samples and size, for quick previews.
4. `pack.py <repo>/art` grades and compresses everything, then run `node tools/build-sw.mjs`.

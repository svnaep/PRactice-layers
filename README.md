# PRactice Layers (After Effects Extension)

An Adobe After Effects CEP layering extension inspired by Prime Tool.

## Features
- **Sequence & Stagger:** Sequence layers end-to-end, stagger by N frames, or reverse layer stacking order.
- **Parent & Null:** Create a Null and parent selected layers, or unparent selected layers.
- **Anchor & Align:** Center anchor point to layer content, or center layers in the composition.
- **Trim & Precomp:** Trim In/Out points to the playhead, or pre-compose each selected layer individually.
- **Batch Rename:** Rename selected layers with a custom prefix and zero-padded numbering.

## Local Installation (Windows)
1. Enable CEP debug mode in Registry (`HKEY_CURRENT_USER\Software\Adobe\CSXS.9` -> `PlayerDebugMode` = `1`, and `CSXS.10`/`CSXS.11` if using newer AE).
2. Copy or symlink this folder to:
   `%APPDATA%\Adobe\CEP\extensions\PRactice-layers`
3. Restart After Effects and open **Window > Extensions > PRactice Layers**.

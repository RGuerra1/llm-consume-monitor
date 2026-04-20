# Assets

Place the following files here before building:

- `iconTemplate.png` — 18×18 px monochrome PNG for the macOS menu bar tray icon.  
  Must be named `iconTemplate` so macOS applies the system Template Image treatment (auto dark/light adaptation).
- `iconTemplate@2x.png` — 36×36 px Retina version of the same icon.
- `icon.icns` — Full app icon in macOS `.icns` format (required for electron-builder packaging).

## Quick placeholder (for dev)

You can generate a minimal placeholder icon with ImageMagick:

```bash
convert -size 18x18 xc:black assets/iconTemplate.png
convert -size 36x36 xc:black assets/iconTemplate@2x.png
```

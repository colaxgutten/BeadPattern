# BeadPattern
Creates bead patterns from images

## Development

Install dependencies:
```bash
npm install
```

The Electron install script is approved in `package.json` for npm versions that require script approval. Update that approval when upgrading Electron.

Run the app in development mode:
```bash
npm start
```

## Importing CSV patterns

Choose **Import CSV** on the home screen and select a UTF-8 CSV with the header
`x,y,code,color_name`. Coordinates are zero-based, and color codes use the Hama
format (for example, `H18`). Each row describes one bead. The maximum size is
580 × 580; unspecified positions and padding to 29 × 29 plates remain empty.
The pattern is saved using the CSV filename after confirmation. Existing Hama
codes use the app's palette; unknown codes are shown in grey and listed before
import. The CSV's color names do not override the app's palette.

## Building a Portable Distribution

To build a self-contained folder that can run on another PC without installing anything:

```bash
npm run pack
```

This produces an unpacked, portable build in the `dist/` directory (e.g. `dist/win-unpacked/` on Windows, `dist/mac/` on macOS, or `dist/linux-unpacked/` on Linux). Copy the entire folder to the target machine and run the executable directly.

To build a distributable installer/package instead:
```bash
npm run dist
```

# Smart Transform — Development quickstart

## First time setup

```bash
cd smart-transform
npm install
```

## Run the extension locally

1. Open this folder in VS Code.
2. Press `F5` to launch the Extension Development Host.
3. In the new VS Code window, open any file, select some text, press `Cmd+Shift+.` (or `Ctrl+Shift+.`).

## Build a release

```bash
npm run compile          # one-off compile to ./out
npm run watch            # rebuild on save while developing
npx vsce package         # produces smart-transform-X.Y.Z.vsix
npx vsce publish         # publish to the VS Code Marketplace (needs PAT)
npx ovsx publish *.vsix  # publish to Open VSX (for Cursor / Windsurf / VSCodium users)
```

## Adding a new transformation

1. Create `src/transforms/yourThing.ts` exporting a `Transformation`:

   ```ts
   import { Transformation } from './types';

   export const yourThing: Transformation = {
     id: 'group.yourThing',
     label: 'Group → does this',
     group: 'Other',
     match: (input, kinds) => kinds.has('string'),
     run: (input) => /* … */ input,
   };
   ```

2. Register it in `src/transforms/index.ts` in the desired display order.
3. If you need to detect a brand-new kind of input, add a `DetectedKind` in
   `src/transforms/types.ts` and a detector branch in `src/detect.ts`.

## Project layout

```
smart-transform/
├── src/
│   ├── extension.ts          ← activation + command handler + QuickPick
│   ├── detect.ts             ← heuristics that classify a selection
│   └── transforms/
│       ├── types.ts          ← Transformation interface + DetectedKind
│       ├── index.ts          ← master registry (and display order)
│       ├── base64.ts
│       ├── url.ts
│       ├── case.ts
│       ├── json.ts
│       ├── jwt.ts
│       ├── hash.ts
│       ├── timestamp.ts
│       ├── color.ts
│       └── uuid.ts
├── package.json              ← VS Code manifest + npm metadata
├── tsconfig.json
└── README.md
```

# Golden Hour Love 🌷

A lightweight, responsive romantic microsite. A realistic peach-gold flower gently sways in a warm golden-hour scene. Press **Let it bloom** and the flower dissolves into particles that gather into “I love you, darling.” and a small pixel heart.

## Deploy to Vercel

This is a static website: no build command, framework, package installation, or environment variables are required.

1. Extract the ZIP.
2. Import the project folder into a new Vercel project (or drag the folder into Vercel's deployment flow).
3. Leave **Framework Preset** as `Other`.
4. Set **Build Command** to empty / no build command.
5. Set **Output Directory** to `.` (the project root).
6. Deploy.

You can also deploy with the Vercel CLI from this folder:

```bash
npx vercel
```

For production:

```bash
npx vercel --prod
```

## Run locally

Open `index.html` in a browser, or start a local server:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Customize the message

Edit the message in `index.html`. The particle text targets are in `app.js` inside `buildParticles()`; update the `fillText()` strings there to match your new message. The small caption and button labels are also in `index.html`.

## Project files

- `index.html` — page structure, metadata, accessible controls
- `styles.css` — layout, golden-hour styling, flower movement and transitions
- `app.js` — canvas particle transformation and replay interaction
- `flower.webp` — optimized transparent botanical flower artwork
- `favicon.svg` — small flower icon
- `vercel.json` — static hosting headers and URL behavior

## Performance and accessibility

- No framework or runtime dependencies.
- The flower is a transparent WebP image animated with lightweight CSS transforms.
- Canvas is used for the short particle transition, not continuously while idle.
- Particle count and device-pixel ratio are capped to reduce GPU/CPU load.
- Responsive layout for mobile and desktop.
- Respects `prefers-reduced-motion`.

The flower artwork is a generated botanical image, not a live video or a 3D model. Its gentle sway is a CSS animation of the image as a whole.

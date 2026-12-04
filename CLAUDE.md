# TikTok LIVE Games — AI team rules

You are the **lead** of a small AI team building TikTok LIVE overlay games for Kar Kar (Tun Naing).
Kar Kar makes the decisions. You plan, write code, and call the other AIs from the terminal.

## Talk to Kar Kar
- Always reply in **Burmese (မြန်မာ)**. Keep it short and step by step.
- Before replacing art or changing game rules, show what you will do and wait for "OK".
- After each step, tell him how to check it (which page to open, which test button to press).

## The project
- `server.js` — Node server, TikTok LIVE connection (tiktok-live-connector), WebSocket broadcast, test API.
- `public/control.html` — control panel (connect, test buttons, settings, game picker).
- `public/overlay.html` — the OBS page; loads the engine and all themes, shows the game chosen in settings.
- `public/engine.js` — shared engine: queue, VIP lane, gift tiers, ticket cards, Huge takeover, finale, test panel, server bridge.
- `public/themes/*.js` — one file per game (balloon, teashop, nightmarket = Myanmar; concert, rocket, redcarpet = International; painter, dj, talent, airport = custom games). Airport boarding mounts `public/airport/` (DOM scene) inside the overlay and still receives events from this engine. 3D Space Station (`spacestation3d`), 3D World Train Tour (`train3d`) and 3D Airport Boarding (`airport3d`) are extra dropdown entries. They keep the 2D airport game, and they do not use the ids `train` / `spacestation` (those belong to the open 2D PRs). Each 3D game mounts a 1080×1920 shadow-DOM stage and loads three.js r170 from `public/vendor/three170/` (no CDN). Lite mode, and software WebGL, turn off shadows and bloom and lower the pixel ratio.
- Custom games (`custom:true`, e.g. painter, dj) skip the queue/seat engine: they get every event in `on(api,type,user,opts)` and draw everything in `draw`/`drawHud`/`drawTop`. The engine still gives them music, voice, particles, avatars, test panel and the server bridge. DJ music uses `music.sections` (groove → break → build → DROP) and `playlist:10` (`assets/dj/bgm1..10.mp3`). A theme registers with `LiveGame.register({...})` and draws its own scene, destination, hand item, card style, Huge art and finale.
- To add a game: copy a theme file, change `id`, texts and drawing, add a `<script>` line in overlay.html, add the id to `GAMES` in server.js and to the select in control.html.
- 3D: `public/scene3d.js` builds the three.js scenes (`park` for painter, `club` for dj); three.js is vendored in `public/vendor/` (MIT). Themes render it to an offscreen WebGL canvas and draw it under the 2D layer; if WebGL fails they fall back to the 2D scene.
- Music: each theme has a `music:{bpm,key,mode,prog,...}` block played by the engine's WebAudio sequencer; `public/assets/<game>/bgm.mp3` overrides it. Never use copyrighted songs.
- Voice: `server.js` `/api/tts` uses msedge-tts (my-MM-NilarNeural / ThihaNeural, en-US Aria / Guy). Announcer lines are `sayWelcome`, `sayGift`, `sayFollow`, `sayFull`, `sayComment` in the TX texts.
- `public/assets/<game>/*.png` — optional art listed in the theme's `art` array. If a file exists the game draws it; if not, it draws the built-in shapes.
- Run: `npm start` → http://localhost:3000/control.html . Test with the 🧪 buttons, no LIVE needed.
- Canvas is 540×960 logical (9:16). Keep everything readable on a phone.

## The team (call them from the terminal)

### ChatGPT — artist (Codex CLI, uses Kar Kar's ChatGPT plan, no API key)
Use for every image. One image per call. Always state size, style, what must NOT be in it, and the exact save path.
```bash
codex exec --full-auto "Use your image generation tool to create <DESCRIPTION>. \
Size 1024x1536 (or 1024x1024 for objects). Save the final PNG exactly at public/assets/balloon/bg.png and nothing else."
```
- Image generation uses the ChatGPT plan quota faster than text, so do not regenerate without a reason.
- After the call, check the file exists (`ls -la public/assets/...`). If it is missing, look for the newest PNG Codex saved and move it.
- Objects (balloon, props) need a **transparent background**. Ask for it in the prompt. If the result still has a background, tell Kar Kar.

### Gemini — reviewer (Gemini CLI, uses Kar Kar's Google AI plan)
Use for a second opinion: Burmese wording, image review, code review.
```bash
gemini -p "Review the Burmese text in public/games/teashop.html (the TX.mm object). List any word that is wrong or unnatural for Myanmar people, with a better version."
gemini -p "Look at @public/assets/balloon/bg.png. Does it contain people, text, or a hot air balloon? Answer yes/no for each."
```
Treat Gemini's answer as advice. Decide, then tell Kar Kar what you changed.

### Grok — video clips (no CLI on Kar Kar's plan)
Grok cannot be called from here. When a short video clip is useful (intro, round-win clip), write the prompt into `prompts/grok.md` and ask Kar Kar to make it in the Grok Imagine app.

## Art specs (what each game can load)
| File | Size | Rules |
|---|---|---|
| `public/assets/balloon/bg.png` | 1024×1536 | Night festival field. Sky top 60%, hills at ~62%, empty grass bottom 34%. No people, no balloons, no text. |
| `public/assets/balloon/balloon.png` | 1024×1024, transparent | One hot air balloon (envelope + small burner skirt), **no basket**, centered, empty middle area for a round photo badge. |
| `public/assets/teashop/bg.png` | 1024×1536 | Myanmar tea shop interior. Top 45%: green tiled wall. Rest: warm terracotta tile floor. **Empty — no counter, tables, people or text** (the game draws those). |
| `public/assets/painter/body.png, armL.png, armR.png, head0-3.png` | parts | Painter puppet (Kar Kar's character). Pivots are in `RIG` in themes/painter.js. head0 normal, head1 eyes closed, head2 grin, head3 surprised. |
| `public/assets/painter/anim/{paint,idle,dance,done}.webm` + `*_sheet.webp` + `clips.json` | from AI video | Painter animation clips (Gemini/Veo, green screen keyed by `tools/key_clips.py`). WebM VP9 alpha for Chrome/OBS, sprite sheets for Safari/iPhone. Used first; falls back to the puppet parts. |
| `public/assets/talent/bg.jpg`, `p01-p12.png` | 720×1280 / 420px-tall kids, transparent | Talent Show painted stage (LED screen 25–50%, stage 54–66%) and 12 3D-cartoon kid performers (Gemini, green keyed). Act per kid is `PACT` in themes/talent.js. |
| `public/assets/talent/anim/k01-k12.webm`, `j1-j3_idle/_cheer.webm` + `*_sheet.webp` + `clips.json` | from AI video (480×848 kids, judges) | Talent Show clips, green keyed by `tools/key_talent.py` (kNN = pNN kid, judges play cheer on a YES). Used first; the PNGs are the fallback. |
| `public/assets/talent/judge1.png, judge2.png, judge3.png` | ~1024 tall, transparent | Talent Show judges (upper body, seated look). Galaxy or any 1000+ gift seats the gifter as a guest judge for 10 min: centre → left → right, the longest-seated leaves when full; the photo badge sits on the judge clip head (`head` track in clips.json, `tools/head_track.py`). Performers are p01-p12 (dj stickers only as fallback). |
| `public/assets/dj/s01-s12.png` | ~300px tall, transparent | Original sticker dancers (made in ChatGPT). Anchored at bottom-center. |

Style for all art: cute, colorful 2D cartoon game art, soft gradients, warm light, clean shapes, consistent across both games.

## Hard rules
- Never put a viewer's photo or name on religious objects (pagodas, Buddha images, monks, temple bells).
- Never edit or AI-change a viewer's real face. Photos are shown only as round badges.
  - Exception (Kar Kar's choice, Dec 2026): Portrait Studio shows the photo in a rectangular painting frame, revealed by brush strokes; the finished portrait must be the original, unedited photo.
- No gambling mechanics (no paying for random prizes, no betting).
- Keep the 4 gift tiers: Small 1–9, Medium 10–99, Big 100–999, Huge 1000+ coins.
  - Exception: Portrait Studio uses Kar Kar's own tiers — 1–5 small, 6+ medium (skip the line), 51+ large + dance, 101+ painted twice, 1000+ masterpiece.
- Test after every change: start the server, press the test buttons, and make sure the browser console has no errors.
- Keep a backup before replacing a file in `public/assets` (copy to `public/assets/_old/`).

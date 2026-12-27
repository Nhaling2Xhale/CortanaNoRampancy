# CortanaNoRampancy

> A desktop-wide AI assistant concept: an always-available overlay that can sit on top of the desktop, talk, listen, and remember notes on this computer.

**Status:** Early prototype with two runnable pieces. No API key and no cloud model.

- **Desktop overlay:** transparent, frameless, always-on-top Electron window. It speaks, listens, and writes notes to disk.
- **Browser demo:** [live voice demo](https://nhaling2xhale.github.io/CortanaNoRampancy/prototype/) (Edge or Chrome, allow the microphone). Source: [prototype/index.html](prototype/index.html).

## Desktop quick start

```bash
git clone https://github.com/Nhaling2Xhale/CortanaNoRampancy.git
cd CortanaNoRampancy
npm install
npm test
npm start
```

`npm test` checks the command engine, including notes that survive a restart of the store.

### What the overlay can do

Click the orb, press Space, or type:

- `help`
- `time` or `date`
- `note buy milk` then `read my notes`
- `forget my notes`
- `timer for 10 seconds`
- `open github` (also youtube, gmail, outlook, maps)
- `search electron transparent window`

Drag the top bar to move the window. The position is remembered. **Ctrl+Shift+Space** brings it back after you hide it or turn on click-through. The Voice button turns spoken replies off without disabling typed commands. Notes are stored in the app's user-data folder as `notes.json`.

## Vision

Most assistants live inside one app. This project imagines a companion that sits on top of the entire desktop as a lightweight overlay, sees what you are working on only with permission, and helps across programs.

## Planned features

- **Desktop overlay avatar** — an always-available, movable, click-through animated character.
- **Voice in and out** — click or press Space to talk; replies can be spoken. A wake word is not implemented.
- **Context awareness** — optional reading of the active window, off by default. Not built yet.
- **System actions** — open a small allow-list of sites and search the web. Opening arbitrary apps is not built yet.
- **Pluggable AI backend** — a local or cloud model can be added later. Not wired up.
- **Privacy first** — commands stay on this machine unless you explicitly open a site or search.

## Possible tech stack

| Area | Current choice | Later option |
|---|---|---|
| Overlay | Electron | Tauri or WinUI 3 |
| Avatar | CSS orb | Live2D or Three.js |
| Speech | Web Speech API inside Electron | Whisper and a local voice |
| Memory | JSON file in user data | Encrypted store |
| AI brain | Local command list | Ollama or a user-supplied key |

## Roadmap

1. Transparent always-on-top overlay — done
2. Text chat with local commands — done
3. Voice input and spoken replies in the desktop window — done
4. Animated avatar that reacts while listening and speaking — done as the orb
5. Screen and active-window awareness, opt-in only
6. A pluggable model backend

## Note on naming

"Cortana" and "Halo" are trademarks of Microsoft. This is a personal fan-inspired project with no affiliation. A public release would use an original name and original avatar and voice assets.

## License

Licensed under the [MIT License](LICENSE). Free for any use, personal or commercial; just keep the copyright notice crediting John Warren (Nhaling2Xhale).

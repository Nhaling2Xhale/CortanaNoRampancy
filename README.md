# CortanaNoRampancy

> A desktop-wide AI assistant concept: an always-available overlay that can sit on top of the desktop, with a voice-style browser demo and a local desktop chat panel.

**Status:** Early prototype with two runnable pieces.

- **Browser demo:** [live voice demo](https://nhaling2xhale.github.io/CortanaNoRampancy/prototype/) (Edge or Chrome, allow the microphone). Source: [prototype/index.html](prototype/index.html).
- **Desktop overlay:** an Electron window that is transparent, frameless, always on top, and draggable. Chat is local. There is no cloud model and no API key.

## Desktop quick start

```bash
git clone https://github.com/Nhaling2Xhale/CortanaNoRampancy.git
cd CortanaNoRampancy
npm install
npm test
npm start
```

`npm test` checks the command engine without launching a window.

### What the overlay can do

Type any of these into the panel:

- `help`
- `time` or `date`
- `note buy milk` then `read my notes`
- `timer for 10 seconds`
- `open github` (also youtube, gmail, outlook, maps)
- `search electron transparent window`

Drag the blue header to move the window. **Ctrl+Shift+Space** brings it back after you hide it or turn on click-through. Notes last only for the current app session.

## Vision

Most assistants live inside one app. This project imagines a companion that sits on top of the entire desktop as a lightweight overlay, sees what you are working on only with permission, and helps across programs.

## Planned features

- **Desktop overlay avatar** - an always-available, movable, click-through animated character that can be minimized or hidden.
- **Voice in and out** - wake word, speech-to-text, and spoken replies inside the desktop window.
- **Context awareness** - optional reading of the active window, off by default.
- **System actions** - open apps, find files, manage windows, set reminders.
- **Pluggable AI backend** - swap between a cloud model and a local model. Not wired up yet.
- **Privacy first** - everything opt-in, local by default, and a clear indicator when listening or watching.

## Possible tech stack

| Area | Options |
|---|---|
| Overlay / UI | Electron (current proof of concept), Tauri, or WinUI 3 |
| Avatar | CSS orb today, Live2D or Three.js later |
| Speech-to-text | Browser speech API in the demo, Whisper later |
| Text-to-speech | Browser speech synthesis today |
| AI brain | Optional later: a local model via Ollama, or a user-supplied API key |
| Automation | Windows UI Automation, PowerShell |

## Roadmap

1. Transparent always-on-top overlay window — done on the Electron branch
2. Text chat with local commands — done on the Electron branch
3. Voice input and spoken replies inside the desktop window
4. Animated avatar that reacts to speech
5. Screen and active-window awareness, opt-in only
6. System actions and a pluggable model backend

## Note on naming

"Cortana" and "Halo" are trademarks of Microsoft. This is a personal fan-inspired project with no affiliation. A public release would use an original name and original avatar and voice assets.

## License

Licensed under the [MIT License](LICENSE). Free for any use, personal or commercial; just keep the copyright notice crediting John Warren (Nhaling2Xhale).

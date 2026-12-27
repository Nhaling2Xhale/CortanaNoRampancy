# CortanaNoRampancy

> A desktop-wide AI assistant concept: think Clippy, but for your whole computer instead of just Office, with an animated holographic-style avatar and a natural voice inspired by Cortana from Halo.

**Desktop starter:** a minimal Node entry point (`src/main.js`) and a static overlay mock (`overlay-mock.html`) are included for the future desktop app.

## Quick start

```bash
git clone https://github.com/Nhaling2Xhale/CortanaNoRampancy.git
cd CortanaNoRampancy
npm start
```

Open `overlay-mock.html` in a browser to see a simple visual placeholder for the always-on-top avatar idea.

**Status:** Early prototype. **[Try the live voice demo](https://nhaling2xhale.github.io/CortanaNoRampancy/prototype/)** (best in Edge or Chrome; allow the microphone). It runs in the browser today: an animated orb avatar, voice input and spoken replies, plus commands for time, date, timers, notes, web search and opening sites. Source: [prototype/index.html](prototype/index.html). Next step: wrap it in a transparent, always-on-top desktop window (Electron or Tauri) and add an AI model backend.

## Vision

Most assistants live inside one app. This project imagines a companion that sits on top of the entire desktop as a lightweight overlay, sees what you're working on (with permission), and helps across every program.

## Planned features

- **Desktop overlay avatar** - an always-available, movable, click-through animated character that can be minimized or hidden.
- **Voice in and out** - wake word, speech-to-text and natural text-to-speech.
- **Context awareness** - optional reading of the active window or screen to give relevant help.
- **System actions** - open apps, find files, manage windows, set reminders, search the web.
- **Pluggable AI backend** - swap between cloud or local language models.
- **Privacy first** - everything opt-in, local by default, clear indicator when listening or watching.

## Possible tech stack

| Area | Options |
|---|---|
| Overlay / UI | Electron, Tauri, or WinUI 3 / WPF with a transparent window |
| Avatar | Live2D, Three.js, or Unity for a 3D model |
| Speech-to-text | Whisper (local) or Azure Speech |
| Text-to-speech | Azure Neural TTS, Piper, or a custom voice |
| AI brain | Azure OpenAI / OpenAI API, or a local model via Ollama |
| Automation | Windows UI Automation, PowerShell |

## Roadmap

1. Transparent always-on-top overlay window with a placeholder avatar
2. Text chat connected to an AI model
3. Voice input and spoken replies
4. Animated avatar that reacts to speech (lip sync, idle states)
5. Screen and active-window awareness
6. System actions and plugins

## Note on naming

"Cortana" and "Halo" are trademarks of Microsoft. This is a personal fan-inspired project with no affiliation; a public release would use an original name and original avatar/voice assets.

## License

Licensed under the [MIT License](LICENSE). Free for any use, personal or commercial; just keep the copyright notice crediting John Warren (Nhaling2Xhale).

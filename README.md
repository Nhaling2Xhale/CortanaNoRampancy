# CortanaNoRampancy

> A desktop-wide AI assistant concept: an always-available overlay that can sit on top of the desktop, talk, listen, and remember notes on this computer.

**Status:** Early prototype. Built-in commands need no key and no network. Window titles are off until you opt in. Unknown questions can optionally go to a model running on this machine.

- **Desktop overlay:** transparent, frameless, always-on-top Electron window. It speaks, listens, and writes notes to disk.
- **Browser demo:** [live voice demo](https://nhaling2xhale.github.io/CortanaNoRampancy/prototype/) (Edge or Chrome, allow the microphone). Source: [prototype/index.html](prototype/index.html). The browser cannot see other windows.

## Desktop quick start

```bash
git clone https://github.com/Nhaling2Xhale/CortanaNoRampancy.git
cd CortanaNoRampancy
npm install
npm test
npm start
```

`npm test` checks commands, the model client, and the watch switch. None of those tests read a real window.

### What the overlay can do

Click the orb, press Space, or type:

- `help`
- `time` or `date`
- `copy hello` then `paste`
- `open downloads` (also documents, desktop, home)
- `task write the report` then `tasks` or `done 1`
- `note buy milk` then `read my notes`
- `forget my notes`
- `timer for 10 seconds`
- `open github` (also youtube, gmail, outlook, maps)
- `search electron transparent window`
- `watch this window` then `what am I working on`
- `stop watching`

### Window watching

Watching starts **off** on every launch. It is not saved. Turn it on with the **Watch off** button or by saying `watch this window`. The button turns red and says **Watching** while it is on.

What it collects: the title of the other app you were using, remembered in memory only. It does not read the pixels, the document text, or the clipboard, and it does not write the title to disk. Click another app after turning it on, then ask `what am I working on`. If a local model answers an unknown question while watching is on, that title is included in the local prompt and still does not leave the machine.

`stop watching` clears the remembered title immediately.

Anything else the command list does not recognize stays unanswered unless a local model is running. Drag the top bar to move the window. The position is remembered. **Ctrl+Shift+Space** brings it back after you hide it or turn on click-through. The Voice button turns spoken replies off. Notes are stored in the app's user-data folder as `notes.json`.

### Optional local model

If [Ollama](https://ollama.com) is running, an unknown question is sent only to `127.0.0.1`. If it is not running, the overlay says it does not know that command. Nothing is sent to a cloud API.

```bash
ollama serve
ollama pull llama3.2
```

Optional environment variables, both checked before use:

- `OLLAMA_MODEL` defaults to `llama3.2`
- `OLLAMA_HOST` defaults to `http://127.0.0.1:11434` and is rejected unless the host is localhost

## Vision

Most assistants live inside one app. This project imagines a companion that sits on top of the entire desktop as a lightweight overlay, sees what you are working on only with permission, and helps across programs.

## Planned features

- **Desktop overlay avatar** — an always-available, movable, click-through animated character.
- **Voice in and out** — click or press Space to talk; replies can be spoken. A wake word is not implemented.
- **Context awareness** — window title only, off on every launch, forgotten on quit. Full screen reading is not implemented.
- **System actions** — open a small allow-list of sites and search the web. Opening arbitrary apps is not built yet.
- **Pluggable AI backend** — localhost Ollama is wired up. A cloud key is intentionally not.
- **Privacy first** — known commands stay on this machine. Only unknown questions are offered to a local model, and only on localhost.

## Possible tech stack

| Area | Current choice | Later option |
|---|---|---|
| Overlay | Electron | Tauri or WinUI 3 |
| Avatar | CSS orb | Live2D or Three.js |
| Speech | Web Speech API inside Electron | Whisper and a local voice |
| Memory | JSON file in user data | Encrypted store |
| Context | Opt-in window title | Opt-in screen text, still local |
| AI brain | Commands, then Ollama on localhost | A user-supplied cloud key, if you want one |

## Roadmap

1. Transparent always-on-top overlay — done
2. Text chat with local commands — done
3. Voice input and spoken replies in the desktop window — done
4. Animated avatar that reacts while listening and speaking — done as the orb
5. Active-window title, opt-in only — done
6. A pluggable model backend — local Ollama done; cloud stays off

## Note on naming

"Cortana" and "Halo" are trademarks of Microsoft. This is a personal fan-inspired project with no affiliation. A public release would use an original name and original avatar and voice assets.

## License

Licensed under the [MIT License](LICENSE). Free for any use, personal or commercial; just keep the copyright notice crediting John Warren (Nhaling2Xhale).

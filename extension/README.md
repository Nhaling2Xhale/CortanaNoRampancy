# CortanaNoRampancy - Browser Extension

The browser side of the assistant. It works on a normal web page in Microsoft Edge or Google Chrome. It does not run until you open it and give it a command.

## What it can do
- **Summarize** the page you are on (title, main sections, key paragraphs)
- **Read aloud** the page
- **Find** a word or phrase and highlight matches, or **clear highlights**
- **Scroll** up or down
- **Search** the web or **open** an http(s) site
- **Save notes** and list them (the last 50, in this browser only)
- **Fill forms** with your saved name, email and phone, after a confirmation. Passwords, file inputs, and hidden fields are skipped.
- **Time and date**
- Voice input with the Talk button, plus spoken replies

Open it by clicking the toolbar icon or pressing **Alt+Shift+C**. Type `help` to see every command.

## Install
1. Download this repository and unzip it, or clone the branch that contains this folder.
2. Edge: go to `edge://extensions`. Chrome: go to `chrome://extensions`.
3. Turn on **Developer mode**.
4. Click **Load unpacked** and choose the `extension` folder.
5. Pin the extension to your toolbar.

## Privacy
Permissions are `activeTab`, `scripting`, and `storage`. A page is read only after you invoke a command. Notes and your profile stay in `chrome.storage.local`. Opening a site only accepts http and https addresses. Nothing is sent to a cloud model.

## Known limits
- Browser settings pages and the extension store cannot be scripted.
- Voice input inside the small popup depends on the browser. Typing always works.
- This is not the desktop overlay. Window titles and Ollama live in the Electron app.

MIT License - (c) 2026 John Warren (Nhaling2Xhale)

# <img src="assets/brand/icon.svg" height="28" alt="" /> Accessible Find in Page

This project is an accessibility-focused browser extension intended to replace the default find-in-page (Ctrl+F) of Chromium-based browsers and Firefox. I've been diagnosed with Retinitis Pigmentosa, a degenerative eye condition that severely impacts my vision. As a result, I found it challenging to use the default find-in-page feature, which often made it difficult to locate search results on a page. This extension aims to address these challenges with large, customizable highlights and effects that make results easy to see and easy to locate.

## Contents

- [Demo](#demo)
- [Features](#features)
- [Installation](#installation)
- [Usage and keyboard shortcuts](#usage)
  - [Where it can't run](#where-it-cant-run)
- [Ideas for the future](#ideas-for-the-future)
- [Development](#development)
- [Contributing](#contributing)
- [Privacy](#privacy)
- [License](#license)

## Demo

<a href="https://www.youtube.com/watch?v=9k-zGguDNWg">
  <img src="https://i.ytimg.com/vi/9k-zGguDNWg/maxresdefault.jpg" alt="" width="640" /><br />
  Watch the narrated demo on YouTube (3:07)
</a>

## Features

<img src="docs/images/find-bar.png" alt="The find bar searching for “lighthouse”: every match highlighted in yellow, the current one dark with yellow text in an orange frame, the rest of the page dimmed, and the current match repeated in large text right below it" width="720" />

- **Highlights you can see:** your own colors for matches and for the current match, an underline that doesn't rely on color, and a border around the current match.
- **Find the current match quickly:** blinking and a ring that shrinks onto the match (as slow and as thick as you like), plus a spotlight that dims the rest of the page, guide lines across the screen, and a magnifier that repeats the match in large text right next to it, which you can turn on from the find bar. The find bar steps aside if it would cover the match.
- **All matches at a glance:** a list of every match with the words around it, in large text. Move through it with the arrow keys and the page follows.
- **Read aloud:** hear the sentence around the current match, or have each match read as you move to it, with the browser's built-in voices. Paste any text into the find bar to hear it too. Select text on any page and press your read aloud shortcut to hear it, even with the find bar closed (set it once on Chrome's extension shortcuts page; the suggested key is Alt+R).
- **Automatic style:** matches on a dark background, on a dark website or in a code block on a light one, switch to colors made for dark backgrounds. Every profile has its own, which you can change too.
- **A big, readable find bar** with adjustable text size (100–300%), light and dark themes, six screen positions, and your recent searches on the arrow keys (kept on your device only).
- **Smarter search:** finds text across links and formatting, ignores accents and case unless you ask (`acao` finds “Ação”), treats curly and straight quotes alike, matches whole words if you want, and searches inside web components. Opens collapsed sections that contain a match, like the browser does.
- **Doesn't break pages:** highlights are painted by the browser (CSS Custom Highlight API) without changing the page, so web apps and editors keep working.
- **Profiles for your eyes:** built-in color profiles for cataracts, light sensitivity, and red-green, blue-yellow or no color vision. You can change and reset them, or make your own, from scratch or from a copy. The settings show each profile's colors beside how they look on light and on dark pages.
- **Keyboard first:** every action has a key (see below). Screen readers hear the match count and the words around the match.
- **Your shortcuts:** the find bar's Alt shortcuts can be changed one by one or all at once (to Ctrl+Alt, Alt+Shift, Ctrl+Shift, or on Linux the Super/Windows logo key), for systems where Alt is taken, like i3 and other window managers.
- **Backups and shared profiles:** save all your settings to a file and restore them, or export a single profile to share it with others.
- **A practice page** to try everything safely, linked from the welcome screen and the settings.

<img src="docs/images/results-list.png" alt="The list of all matches open under the search box: five numbered sentences in large text with “lighthouse” highlighted, the current one framed" width="720" />

## Installation

### Chrome Web Store

Go to the [Chrome Web Store listing](https://chromewebstore.google.com/detail/accessible-find-in-page/micmgbkeghgbbdmmoieoodhmofafhhlp) and click "Add to Chrome". It works in other Chromium-based browsers too, like Edge and Brave.

### Firefox Add-ons

Go to [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/accessible-find-in-page/) and click "Add to Firefox". It needs Firefox 140 or newer (desktop). If you'd like it on another browser's store, please open an issue.

### From source

You need Node.js 22 or newer (`nvm use` picks it up from `.nvmrc`).

1. Clone the repository.
2. Run `npm install`.
3. Run `npm run build` (or `npm run build:firefox` for Firefox).
4. Chrome: open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and select the `.output/chrome-mv3` folder.
5. Firefox: open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on…** and select `.output/firefox-mv3/manifest.json` (it stays until Firefox restarts).

## Usage

After installing, a welcome page opens. Choose how Ctrl+F should work:

- **Ctrl+F on every website (recommended).** Accessible Find opens when you press Ctrl+F on any site. On pages extensions aren't allowed to run on, the browser's own find opens instead, so Ctrl+F always does something. Your browser will ask you to allow access to all websites, because the extension has to be on each page to notice Ctrl+F. It only reads a page when you search it, and your searches never leave your device.
- **Keyboard shortcut only.** No site access needed. The default shortcut is Alt+Shift+F, and you can set it to Ctrl+F on the browser's shortcuts page (`chrome://extensions/shortcuts`, or in Firefox ☰ → Add-ons and themes → ⚙ → Manage Extension Shortcuts). On pages it can't run on, a message explains why, and pressing the shortcut again opens the browser's own find (with Ctrl+F; with another key, Ctrl+F goes straight there).

You can also click the toolbar icon. Change everything later from the find bar's quick settings or the full settings page.

<img src="docs/images/quick-settings.png" alt="The find bar's quick settings, open under the search box: the profile, switches for blinking, the ring, the spotlight, the magnifier, guide lines, the underline and the automatic style, and the text size" width="720" />

<img src="docs/images/settings.png" alt="The settings page at Highlight style: the profile with New profile, Duplicate and Rename, and side by side, how matches look on light pages and on dark pages, each above its own colors" width="720" />

| Key | Action |
| --- | --- |
| Enter / Shift+Enter | Next / previous match |
| ↑ / ↓ | Recent searches, or the previous / next match while the list is open |
| Alt+L | Show or hide the list of all matches |
| Alt+R | Read aloud: the current match, the text you selected, or text you pasted into the find bar (press again to stop) |
| F3, Ctrl+G (Shift for previous) | Next / previous match, even when the page has focus |
| Ctrl+Enter | Open the link (or press the button) at the current match |
| Esc | Close, leaving the current match selected |
| Alt+C / Alt+A / Alt+W | Match case / match accents / whole words only |

The Alt shortcuts can be changed in the settings, under Find bar shortcuts. Reading also works on any page without the find bar, with no site access needed: it reads the selected text, or the sentence you last clicked in, or what you typed in a text box (never a password). That needs a browser shortcut, "Read aloud the selected text", so websites can't take the key for themselves. Set or check it on the browser's extension shortcuts page (the Read aloud settings open it): the suggested key is Alt+R, but Chrome leaves it unset when another extension has it.

### Where it can't run

Browsers don't let any extension run on their own pages (settings, history, the new tab page), on the extension store, or inside the built-in PDF viewer; Firefox also keeps extensions off some other Mozilla sites (support, accounts). Opening Accessible Find there shows why, and how to use the browser's own find instead. Local files need **Allow access to file URLs** on the extension's details page in Chrome, and "Ctrl+F on every website" in Firefox. Text inside embedded frames and form fields isn't searched yet.

## Ideas for the future

Not planned yet. If one of these would help you, please open an issue.

- **PDFs:** open them in a built-in PDF viewer (PDF.js) where Accessible Find works, since the browser's own viewer is off-limits to extensions.
- **Find bar next to the match:** an option to move the bar beside the current match, so both stay inside a narrow field of view.
- **Embedded frames and form fields:** search text inside iframes (comments, embedded documents) and inside text boxes.
- **Several terms at once,** each in its own color, for scanning a page for more than one thing.
- **Translations,** starting with Portuguese, and a release on Edge Add-ons.
- **PDFs in Firefox:** its own find API even works in its built-in PDF viewer.
- **A true magnifier lens** that enlarges the page itself around the match, images and layout included, instead of a copy of the text.
- **Main content only:** an option to skip matches in menus, headers and footers.
- **Per-site preferences:** remember a profile, text size or bar position for each website.
- **Matches by section:** group the results list under the page's headings, to see where on the page each match is.
- **Find from the right-click menu:** search for the selected text without the keyboard.
- **Choose where the current match lands:** keep it in the center, or the top third, of the screen.
- **Regular expressions** for advanced searches.
- **Text in images:** find words inside pictures and scanned pages, recognized on the device.

## Development

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts a browser with the extension and reloads it on changes |
| `npm run build` | Production build in `.output/chrome-mv3` |
| `npm run build:firefox` | Firefox build in `.output/firefox-mv3` |
| `npm run zip` | Zip for the Chrome Web Store |
| `npm run zip:firefox` | Zip for Firefox Add-ons, plus the source code zip its reviewers ask for |
| `npm test` | Unit tests (search engine, settings) |
| `npm run test:e2e` | Builds a test version and runs end-to-end tests in Chromium with Playwright |
| `npm run test:firefox` | Builds the Firefox test version and runs it in your installed Firefox (Puppeteer) |
| `npm run typecheck` | TypeScript checks |
| `npm run icons` | Regenerates the PNG icons from `assets/brand/*.svg` |
| `npm run store-assets` | Renders the Chrome Web Store screenshots and promo tiles into `store/` |
| `npm run store-video` | Records the narrated demo video, `store/demo.mp4` (needs `ffmpeg` and a local Kokoro voice) |

The extension is built with [WXT](https://wxt.dev), React, Tailwind CSS and [shadcn/ui](https://ui.shadcn.com). The design is documented in [docs/BRAND.md](docs/BRAND.md), and the rules for contributors (and AI coding agents) are in [AGENTS.md](AGENTS.md).

How it fits together:

- `src/entrypoints/background.ts`: opens the finder from the shortcut, toolbar button or Ctrl+F. It injects the finder into the page on demand, explains when a page is off-limits, and manages every-website mode.
- `src/lib/search/`: builds a searchable copy of the page's visible text (through shadow DOM, across inline elements) and maps matches back to DOM ranges. Pure functions, unit-tested.
- `src/lib/finder/`: the in-page side. Highlights use the CSS Custom Highlight API; the find bar and the visual effects live in a closed shadow root in the browser's top layer.
- `src/pages/`: the find bar (shown in an iframe, connected to the page by a private message channel), the settings page, the toolbar popup and the practice page.
- `src/lib/settings/`: settings stored in `chrome.storage.sync`, including the upgrade from version 1.

## Contributing

Feel free to contribute! Any help is appreciated, be it code, documentation, or just ideas. If you like the extension, please star this repository and leave a review on the [Chrome Web Store](https://chromewebstore.google.com/detail/accessible-find-in-page/micmgbkeghgbbdmmoieoodhmofafhhlp) or [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/accessible-find-in-page/).

If Accessible Find in Page has helped you and you’d like to say thanks, you can [buy me a coffee](https://www.buymeacoffee.com/bearkillerpt).

## Privacy

Accessible Find collects nothing and makes no network requests. Pages are searched on your device, and recent searches stay there. See the [privacy policy](PRIVACY.md).

## License

[MIT](LICENSE). Atkinson Hyperlegible Next is used under the [SIL Open Font License](public/fonts/OFL.txt).

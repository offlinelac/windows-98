# Windows 98 Desktop Experience

An authentic, CRT-free 4:3 Windows 98 (1998) desktop operating system simulation featuring full lifecycle boot/shutdown sequences, Guest login, classic window management, File Explorer, Internet Explorer, a complete suite of classic applications, and the entire catalog of 737 icons, 35 wallpapers, and 315 sounds from `win98icons.alexmeub.com`.

### User Review & Critical Decisions

> [!IMPORTANT] All key design and scope decisions were confirmed during clarification. Review the summary below before proceeding to implementation.

- **Application Suite**: Full classic suite including File Explorer, Internet Explorer, Paint, Notepad, Minesweeper, Solitaire, Calculator, and Sound Player, alongside Control Panel utilities.
- **Asset Catalog Access**: Built-in **Icon Explorer** (all 737 icons from `ac_plug` to `xml_gear`), **Display Properties** (all 35 wallpapers from `baseball` to `windows_98`), and **Sound Settings** (all 315 sounds from `baseball_asterisk` to `windows_98_restore_up`) using direct `win98icons.alexmeub.com` assets without modification or removal.
- **Viewport Framing**: Centered `4:3` display frame surrounded by a clean dark bezel with a dedicated fullscreen toggle, strictly free of CRT scanlines or curvature distortion.
- **Startup Flow**: Clickable **Power On** button to unlock browser audio/video playback, followed by the startup video (`https://files.catbox.moe/wr9641.mp4`), the **Guest** login dialog, and the Windows 98 startup chime (`https://www.myinstants.com/media/sounds/microsoft-windows-98-startup-soundmp3_160k.mp3`).

---

### 1. Overview & Core Concept

- **What It Does**: Recreates the 1998 Windows 98 desktop inside a crisp, responsive `4:3` viewport. Users power on the machine, watch the boot video, sign in as `Guest`, and interact with draggable, resizable, minimizable, and maximizable 3D-beveled windows, a multi-level Start Menu, Quick Launch taskbar, desktop icons, and working classic apps and games.
- **Target Audience / Persona**: Retro computing enthusiasts, nostalgic visitors, and users exploring classic Windows 98 UI ergonomics, iconography, wallpapers, and system sounds.
- **Key Value**: Preserves 100% of the authentic Windows 98 visual grammar—pixel-crisp MS Sans Serif typography, real Windows 98 pixel mouse cursors, classic audio feedback, zero emojis, and the complete unmodified `win98icons.alexmeub.com` archive—without visual clutter or modern UI leaks.

---

### 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Power On & Boot**: Opens on a powered-off dark `4:3` monitor frame with a physical-style **Power On** trigger. Clicking it starts the boot video (`https://files.catbox.moe/wr9641.mp4`) and smoothly transitions (with a Skip option after load or upon video end) into the Windows 98 Guest Login modal.
  2. **Guest Login**: Classic "Welcome to Windows" dialog pre-filled with username `Guest` (editable or ready to confirm). Clicking **OK** or pressing Enter triggers the Windows 98 startup sound (`microsoft-windows-98-startup-soundmp3_160k.mp3`) and reveals the desktop, icons, and taskbar.
  3. **Desktop, Start Menu & Taskbar**: Users double-click desktop icons (*My Computer*, *My Documents*, *Network Neighborhood*, *Recycle Bin*, *Internet Explorer*, *Icon Explorer*, *Paint*, *Notepad*, *Minesweeper*, *Solitaire*, *Calculator*, *Sound Player*), click Quick Launch shortcuts (**File Explorer** and **Internet Explorer** pinned on the taskbar), or open the cascading **Start Menu** (*Programs*, *Documents*, *Settings*, *Find*, *Help*, *Run...*, *Shut Down...*).
  4. **Asset Exploration & Customization**:
     - **Icon Explorer**: Browse, search, filter, and inspect all 737 icons (`ac plug` through `xml gear`) with paginated/virtualized grids so rendering stays fast and bug-free, plus copy-URL and icon preview inspectors.
     - **Display Properties**: Preview and apply all 35 wallpapers (`baseball wallpaper` through `windows 98 wallpaper`) in Center, Tile, or Stretch modes onto the live desktop, persisted locally.
     - **Sound Settings & Sound Player**: Browse, search, audition, and assign any of the 315 system sounds (`baseball asterisk` through `windows 98 restore up`) to OS events (startup, shutdown, window open/close, menu click, error, exclamation).
  5. **Shutdown Sequence**: Choosing **Start > Shut Down...** opens the classic "Shut Down Windows" radio dialog. Confirming **Shut down** plays the shutdown chime (`windows-98-shutdown-sound.mp3`), runs the shutdown video (`https://files.catbox.moe/wr9641.mp4`), and displays the classic `"Windows 98 Will Be Shutdown"` screen with a **Restart** button to boot again.

- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Authentic Windows 98 Standard Classic UI—flat, crisp, zero CRT scanlines, zero rounded modern pills, zero emojis anywhere in the interface.
  - *Color Palette*: Authentic system tokens (`--win98-desktop: #008080`, `--win98-surface: #c0c0c0`, `--win98-highlight-light: #ffffff`, `--win98-highlight-soft: #dfdfdf`, `--win98-shadow: #808080`, `--win98-shadow-dark: #000000`, `--win98-title-active-start: #000080`, `--win98-title-active-end: #1084d0`, `--win98-title-inactive: #808080`, `--win98-selection: #000080`). Outer bezel uses deep charcoal (`#121316`) so the `4:3` display stands out cleanly.
  - *Typography & Cursors*: Pixel-authentic MS Sans Serif (`Pixelated MS Sans Serif` / `'MS Sans Serif'` bitmap-style webfont with `font-smoothing: none`) at `11px`–`12px` for UI chrome, `Fixedsys` / `'Lucida Console'` for Notepad and Run dialogs, and tabular numerals for Calculator, Minesweeper counters, and the taskbar system tray clock. Real pixel-accurate Windows 98 cursor assets (`default`, `pointer`, `text`, `wait`, `crosshair`, `move`, `nwse-resize`, `nesw-resize`, `ew-resize`, `ns-resize`, `not-allowed`, `help`) mapped across interactive states.
  - *Component Styling*: Classic 2px outset and inset 3D borders (`border-top/left` vs `border-bottom/right`), sunken text inputs and status bars, recessed taskbar window buttons, and authentic menu separators.

- **Interactive Feedback & Motion**:
  - Crisp, zero-bounce window focus switching, instant menu hover highlights (`#000080` background with `#ffffff` text), real-time clock updates in the system tray, and audio feedback tied to OS sound events (with mute/volume control in the tray speaker icon).

---

### 3. Key Product Decisions & Trade-Offs

- **Complete Asset Index Verification & Resilience**:
  - *Chosen Approach*: Extract and bundle the exact verified manifest of all 737 icons, 35 wallpapers, and 315 sounds directly from `win98icons.alexmeub.com` so every entry preserves its original `win98icons.alexmeub.com` asset link, exact title, and ordering (`ac plug` → `xml gear`, `baseball wallpaper` → `windows 98 wallpaper`, `baseball asterisk` → `windows 98 restore up`).
  - *Why*: Guarantees zero missing items, prevents broken names or gaps, and avoids runtime scraping failures while keeping all `win98icons.alexmeub.com` URLs intact.
  - *Alternatives Considered*: Hardcoding a small sample or guessing filenames—rejected because the requirement strictly forbids missing or altered icons, wallpapers, and sounds.

- **Client-Side Audio/Video Playback & Browser Autoplay Rules**:
  - *Chosen Approach*: Gate startup behind a clickable **Power On** screen inside the `4:3` frame and include lightweight media fallback handling (e.g., audio playback + graceful video error/skip handling if an external media server throttles or requires interaction).
  - *Why*: Modern browsers block unmuted `<video>` and `<audio>` autoplay without a user gesture; clicking **Power On** unlocks both video and audio reliably.
  - *Alternatives Considered*: Immediate unmuted autoplay on page load—rejected because browsers silently block audio and stall video.

- **State & Local Persistence**:
  - *Chosen Approach*: Client-side React state combined with `localStorage` for persisting selected wallpaper, wallpaper display mode (Center/Tile/Stretch), custom sound scheme mappings, Notepad/Paint saved files in the virtual filesystem, and Minesweeper best times.
  - *Why*: Matches single-user desktop OS preferences without requiring account registration or external databases.

- **Virtual Filesystem & Built-In Browser**:
  - *Chosen Approach*: A unified virtual filesystem (`C:\`, `C:\My Documents`, `C:\Windows`, `C:\Windows\Desktop`, `C:\Program Files`, `Recycle Bin`) shared between File Explorer, Notepad, Paint, and Run; plus an Internet Explorer window featuring classic 1998-style portals, bookmark presets (including a `win98icons.alexmeub.com` gallery showcase, local HTML viewer, and safe iframe navigation with fallback notice for `X-Frame-Options`-blocked sites).
  - *Why*: Ensures File Explorer and Internet Explorer work cohesively without dead buttons or blank frames.

---

### 4. Technical Architecture & Data Strategy

- **Architecture & Component Diagram**:

```
┌───────────────────────────────────────────────────────────────────────────┐
│ Outer Dark Bezel + Fullscreen Toggle (Viewport Wrapper)                   │
│ ┌───────────────────────────────────────────────────────────────────────┐ │
│ │ 4:3 OS Display Container (No CRT Scanlines, Win98 Pixel Cursors)      │ │
│ │                                                                       │ │
│ │  [Boot State Machine]                                                 │ │
│ │   POWER_OFF ──(Click Power)──> BOOT_VIDEO (wr9641.mp4)                │ │
│ │        ▲                              │                               │ │
│ │        │                              ▼                               │ │
│ │   SHUTDOWN_SCREEN <── SHUTDOWN_VIDEO <── GUEST_LOGIN (Startup MP3)    │ │
│ │   ("Windows 98 Will Be Shutdown")             │                       │ │
│ │                                               ▼                       │ │
│ │  ┌─────────────────────────────────────────────────────────────────┐  │ │
│ │  │ Desktop Shell (Wallpaper Layer + Selectable Desktop Icon Grid)  │  │ │
│ │  │                                                                 │  │ │
│ │  │  ┌───────────────────────────────────────────────────────────┐  │  │ │
│ │  │  │ Window Manager (Z-Index Stack, Drag, Resize, Min/Max)     │  │  │ │
│ │  │  │  • File Explorer         • Internet Explorer              │  │  │ │
│ │  │  │  • Icon Explorer (737)   • Display Properties (35)        │  │  │ │
│ │  │  │  • Sound Settings (315)  • Sound Player                   │  │  │ │
│ │  │  │  • Paint                 • Notepad                        │  │  │ │
│ │  │  │  • Minesweeper           • Solitaire                      │  │ │
│ │  │  │  • Calculator            • Control Panel / Run / ShutDown │  │  │ │
│ │  │  └───────────────────────────────────────────────────────────┘  │  │ │
│ │  │                                                                 │  │ │
│ │  │  ┌───────────────────────────────────────────────────────────┐  │  │ │
│ │  │  │ Taskbar: [Start] | [Quick Launch: Explorer, IE] | [Tasks] │ [Tray + Clock] │
│ │  │  └───────────────────────────────────────────────────────────┘  │  │ │
│ │  └─────────────────────────────────────────────────────────────────┘  │ │
│ └───────────────────────────────────────────────────────────────────────┘ │
└───────────────────────────────────────────────────────────────────────────┘
```

- **Data Model & State**:
  - **OS Lifecycle State**: `'POWER_OFF' | 'BOOT_VIDEO' | 'GUEST_LOGIN' | 'DESKTOP' | 'SHUTDOWN_SEQUENCE' | 'SHUTDOWN_DONE'`, plus active user (`Guest`), current wallpaper ID and mode (`center` | `tile` | `stretch`), volume/mute state, and active sound scheme mappings.
  - **Window Manager State**: Array of open window records (`id`, `appId`, `title`, `iconUrl`, `x`, `y`, `width`, `height`, `zIndex`, `minimized`, `maximized`, `params`) with boundary clamping inside the `4:3` desktop above the taskbar.
  - **Virtual Filesystem**: Tree structure rooted at `My Computer` (`C:\`, `A:\`, `D:\`) supporting folder navigation, file creation/saving from Notepad and Paint, move-to-Recycle-Bin, restore, and empty Recycle Bin.
  - **Asset Manifests**: Typed registries containing all 737 icons, 35 wallpapers, and 315 sounds linked to `win98icons.alexmeub.com` with category/keyword metadata for instant search and zero-lag pagination.

- **Interactive Component & State Mapping**:
  - **Desktop & Taskbar**: Clicking outside clears icon selection; double-clicking opens the target app or folder; Start Menu cascades through Programs, Settings, Documents, Find, Help, Run, and Shut Down; Quick Launch immediately focuses or spawns **File Explorer** and **Internet Explorer**; Tray speaker toggles sound/volume and Tray clock shows live local time + date tooltip.
  - **App Handlers**:
    - *File Explorer*: Address bar, Up/Back/Forward history, tree sidebar, icon/list/detail views, opening `.txt` files in Notepad, `.bmp`/`.png` in Paint, `.wav` in Sound Player, and `.exe` shortcuts into their respective apps.
    - *Internet Explorer*: Address bar, Back/Forward/Stop/Refresh/Home toolbar, classic bookmarks bar, interactive retro web pages, and iframe mode with clean fallback handling.
    - *Paint*: Canvas drawing tools (pencil, brush, eraser, fill bucket, line, rectangle, ellipse, color picker, clear, save to virtual filesystem).
    - *Notepad*: Editable monospace text buffer, New/Open/Save/Save As, Word Wrap, Time/Date insertion, Find dialog.
    - *Minesweeper*: Beginner (9×9), Intermediate (16×16), Expert (16×30) boards, first-click safety, flood-fill reveal, right-click flags, smiley reset state, 7-segment timer & mine counter, local high scores.
    - *Solitaire*: Standard Klondike 52-card deck, stock/waste draw, 7 tableau columns, 4 suit foundations, click-to-move and drag/drop support, New Deal and Undo.
    - *Calculator*: Standard Windows 98 button grid (`+`, `-`, `*`, `/`, `sqrt`, `%`, `1/x`, memory keys `MC/MR/MS/M+`, Backspace, CE, C) with keyboard support.
    - *Icon Explorer / Display Properties / Sound Settings / Sound Player*: Searchable, paginated/categorized views over all 737 icons, 35 wallpapers, and 315 sounds with instant live preview, Apply wallpaper, and Play/Stop/Assign sound controls.

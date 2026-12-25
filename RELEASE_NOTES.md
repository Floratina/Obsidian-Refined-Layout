# Refined Layout — Release Notes

**English** | [简体中文](RELEASE_NOTES_zh-CN.md) | [繁體中文](RELEASE_NOTES_zh-TW.md) | [日本語](RELEASE_NOTES_ja.md)

## 1.2.2

#### Obsidian 1.16 compatibility and embedded content improvements

- Added support for Obsidian 1.16's desktop `.webview-frame` / `<webview>` embed hosts and Reading view local images (`.image-embed`), restoring centering, width limits, aspect-ratio scaling, and corner radius for desktop video, music, podcast, and standalone web embeds.
- Added support for Obsidian 1.16's `#invert` image fragment: automatic backdrops are skipped only in dark mode when an `invert(...)` filter is actually active on the rendered image, while uninverted external images and the fullscreen lightbox retain automatic backdrop protection. The per-image background modal now reflects `#invert` status accurately and no longer mislabels opaque cross-origin images as using CORS fallback.
- Fixed an issue on Obsidian 1.16+ where local `app://` images triggered CORS fallback during Canvas pixel reads by decoding them asynchronously via `vault.readBinary` to restore accurate transparency detection.
- Separated standalone images from inline images mixed with text or placed side by side on the same line so inline and side-by-side images are no longer centered or stretched. Added **Standalone layout for line-break images** under **Embedded content → Embed switches** (enabled by default; respects Obsidian's native inline flow when strict line breaks are enabled) and **Automatic backdrop for inline images** under **Transparent image background** (disabled by default).
- Added corner radius support for standalone external images inside lists in Reading view (while keeping them left-aligned). Pure-image table cells across Editing and Reading views (in body, Callouts, and blockquotes) now inherit container corner radius and automatic transparent backdrops, while cells containing text remain inline.

#### New layout controls and scope isolation

- Added a **Blockquote embedded content** group under **Blockquote**, enabling independent Editing and Reading view controls for maximum width, corner radius, top/bottom spacing, and post-heading spacing for images and enabled embed cards inside blockquotes (indexed by native settings search).
- Added a per-view **Remove content left indent** switch (disabled by default) under **Callout → Card padding** to reset left padding and margin on `.callout-content` without affecting card padding or vertical spacing.
- Standardized embedded notes (`.markdown-embed` / `.markdown-embed-content`) to use Reading view layout rules in both Live Preview and Reading view, preventing outer Editing view, table, Callout, or blockquote rules from leaking in.
- Expanded Dataview style isolation to cover block-level Dataview and DataviewJS queries (including custom `dataviewJsKeyword` code blocks and built-in table/list view containers), while keeping inline queries aligned with their surrounding paragraph.

#### Settings import/export, image background manager, and mobile improvements

- Unified settings import and export across desktop and mobile while separating per-image background records: **Export settings** opens a modal with one-click clipboard copy and exports layout parameters only by default (omitting local image paths and external URLs for safer sharing), with an **Include custom per-image backgrounds** toggle for full backups. **Import settings** opens a modal for pasting JSON while retaining **Import from JSON file**; layout-only imports preserve existing per-image backgrounds in the current vault while full backups replace them, with empty-input, UTF-8 BOM, override-object validation, and inline error messages.
- Added the **Manage transparent image backgrounds** modal (accessible from the settings home page and **Embedded content → Transparent image background**) to inspect record counts, source breakdown, and estimated size, run an offline file integrity check for recorded local vault images to clean up missing records, and remove individual entries, clear by source, or clear all records without resetting layout settings.
- Added support for responding to external `data.json` changes from multi-device sync, and improved settings persistence queueing and batched refreshes when vault images are renamed or deleted.
- Added dynamic soft-keyboard avoidance and scroll restoration on mobile for the per-image background modal and settings import/export modals (no changes on desktop).
- Fixed excessive vertical spacing between the description and action buttons in the **Manage settings** row on mobile and narrow viewports.

#### Fixes and upgrade notes

- Fixed an issue in Live Preview where Up/Down arrow navigation across block embeds (such as images and HTML embed cards) could skip following compressed blank lines, and switched top-level direct media vertical spacing in Editing view to `content-box` padding to eliminate CodeMirror 6 height-map drift.
- Scoped Reading view table selectors to `.markdown-preview-view.markdown-rendered` so they no longer bleed into Live Preview tables, and changed table blank-line observation to incremental per-cell updates to improve editing performance in large tables. Fixed explicit widths on external images in Reading view and CSS selector issues where child combinators were nested inside `:is()` for Callouts and blockquotes.
- **Tightened lower bounds in Editing view:** To match the direct-media height-map fix, vertical spacing for body images, blockquote embedded content, and heading-to-media gaps in Editing view no longer accept negative values (minimum is now `0`). Saved negative values for those individual fields fall back to their defaults on load.

## 1.2.1

#### Callout Mermaid diagram layout settings

- Added a dedicated **Callout Mermaid diagrams** group under the Callout section, allowing Live Preview Mode and Reading view to independently configure **Portrait maximum width**, **Portrait aspect ratio threshold**, and **Landscape minimum width** for Mermaid diagrams inside Callouts (on Obsidian 1.15+, **Landscape minimum width** is automatically disabled just like the body setting).
- Added **Inner top spacing** (preserving title bar spacing when the diagram is the first element), **Inner bottom spacing**, and **Last Mermaid diagram bottom spacing** (overriding inner bottom spacing when a Mermaid diagram is the last element in a Callout).
- On upgrade from earlier versions, Callout Mermaid width and aspect ratio settings automatically inherit your saved body Mermaid values, while vertical margins and last-element bottom spacing use the new defaults.

#### Fixes and improvements

- Fixed an extra bottom margin on the last paragraph inside blockquotes in Reading view.
- Isolated embedded media re-measurement scheduling across pop-out windows to prevent cross-window interference and improved cleanup on window close.
- Improved TypeScript compatibility to align with Obsidian plugin review guidelines and simplified redundant CSS selectors without changing layout behavior.
- Updated the English and Simplified Chinese READMEs with comparison screenshots, layout comparison docs, changelog links, and a contributing guide.

#### Breaking changes

- **Updated default layout values:** Adjusted default typography and spacing values across Live Preview Mode and Reading view (including heading top margins, list and blockquote spacing, Callout padding/margins and heading line height, body and Callout embedded content widths/margins, table font size and line height, and default Callout Mermaid portrait width and aspect ratio threshold). New installations and setting resets use the new defaults directly; upgrades preserve saved valid layout settings and use the new defaults to fill in missing or invalid fields.

## 1.2.0

#### Unified embedded content layout

- Merged the former "Images" section into **Embedded content**, applying shared maximum width, corner radius, and top/bottom spacing to body images, embedded videos, music and audio cards, and other standalone embeds. Removed the image border width option.
- Added the **Video, audio & local media** switch (enabled by default), supporting local video and audio (`![[video.mp4]]`, `![[audio.mp3]]`, `<video>`, `<audio controls>`), Obsidian external video embeds, and common video, music, and podcast platform `<iframe>` embeds (YouTube, Bilibili, Vimeo, Twitch, Niconico, Spotify, Apple Music, Apple Podcasts, SoundCloud, Bandcamp, NetEase Cloud Music, QQ Music, TIDAL, Deezer, Mixcloud, Audiomack, and more). Web video iframes scale proportionally (defaulting to 16:9); music and podcast cards preserve their native height while respecting platform width caps and inline corner radii; native `<audio controls>` bars keep their default browser styling.
- Added the **Other standalone embeds** switch (disabled by default) to center and size other standalone web `<iframe>` embeds (maps, calendars, posts, web documents, etc.) with maximum width limits, corner radius, and vertical spacing, while leaving inline mixed content, multi-column layouts, hidden frames, and Obsidian note, PDF, and Canvas embeds untouched.
- Added **Following media card spacing** under **After headings** for the main body, Callouts, and blockquotes.

#### Transparent image background and per-image overrides

- Added **Transparent image background** under **Embedded content** to detect transparent images (including embedded SVG files) and apply a subtle backdrop when foreground text or lines blend into the current theme background.
- Supports separate configuration for **Dark mode background**, **Light mode background**, and **CORS-blocked external image fallback** (automatically skipping opaque formats such as JPG and BMP).
- Supports per-image overrides via **Set image background** in the image context menu (with live preview and quick swatches) or `#no-bg` / `#light-bg` link tags, and syncs backdrops to the native fullscreen lightbox.
- Automatically migrates or cleans up per-image overrides when vault files are renamed or deleted. **Reset settings** now also clears all custom per-image backgrounds while keeping your interface language choice.

#### Callout inner layout and spacing improvements

- Added dedicated **Nested card top margin** and **Nested card bottom margin** settings for Callouts nested inside another Callout.
- Added **Horizontal rule top spacing** and **Horizontal rule bottom spacing** for dividers inside Callouts.
- Expanded Callout images into **Callout embedded content** with shared width, corner radius, and top/bottom spacing controls for images and enabled embed cards, plus dedicated **Last embedded content bottom spacing** and **Last table bottom spacing** options.

#### Settings navigation redesign and inline changelog notice

- Reorganized the settings interface: the home page brings together language, settings management, changelog, and ten unified category entries. **Editing view** and **Reading view** switching now lives at the top of each category page and is shared across categories, paired with compact badges next to headings and horizontally scrollable group and H1–H6 tab bars. Native settings search on Obsidian 1.13+ indexes both views and labels each result with its view.
- Replaced the automatic update notes popup on install or update with an inline highlight on the **Changelog** row on the settings home page, which clears once you open the changelog.
- Refined settings callout notice styling, tab indicator transitions, panel switching, and keyboard focus sync.

#### Fixes and improvements

- Improved pop-out window attachment and cleanup for layout variables, table blank lines, embedded media, Mermaid diagrams, transparent image backgrounds, and image context menus.
- Fixed headings inside blockquotes in Live Preview Mode mistakenly triggering body heading-to-blockquote spacing, fixed Callout blank-line heading gap rules affecting unrelated blank lines and missing post-heading spacing for rendered elements in Live Preview Mode, and fixed missing post-heading spacing for code blocks, tables, images, and Callouts nested inside `blockquote` elements in Reading view.
- Prevented the image background context menu item from appearing when the Embedded content / Images module is disabled in the active view, fixed status labels in the per-image background modal for pending loads and disabled detection or CORS fallback, improved fragment hint matching (`#no-bg` / `#light-bg`) in the lightbox, and avoided redundant pixel analysis when detection is not needed.
- Unified numeric bounds validation on load and import, and scoped style refreshes so editing a setting avoids recomputing unrelated modules.

#### Breaking changes and upgrade notes

- **Removed image border width option:** The former image border width setting (`borderPx`) for body and Callout images—along with internal `--rl-*-image-border-px` and `--rl-*-callout-image-border-px` CSS variables—has been removed. Existing configuration files containing `borderPx` still load and import cleanly with that field ignored.
- **New defaults active on upgrade:**
  - **Video, audio & local media** is enabled by default for both views. If your Embedded content (formerly Images) module is on, image width, corner radius, and spacing also apply to supported media embeds. Turn off **Video, audio & local media** under **Embedded content** to keep styling limited to ordinary images.
  - **Automatic transparent image backdrop** is enabled by default (Neutral light gray `#dcdfe4` for dark mode and CORS fallback; off for light mode). Disable it under **Embedded content → Transparent image background** if you prefer no automatic backdrop.
- **New Callout spacing behavior:** Callout horizontal rules and Callout embedded content vertical margins now apply plugin defaults when the Callout module is enabled. Nested Callout margins and **Last table bottom spacing** automatically inherit your previously saved Callout outer margins and Callout table bottom spacing on upgrade.
- **Stricter numeric bounds validation:** Invalid or out-of-range values in saved or manually edited configuration files now fall back individually to defaults (for example, editor-only padding and blank-line fields in Live Preview Mode no longer accept negative values).
- **Compatibility:** Existing `schemaVersion` 1, 2, and 3 configurations migrate automatically. Configuration files exported from `1.2.0` include new fields that are ignored or unsupported by earlier versions (`1.0.4` and below). Requires Obsidian 1.12.7 or later; native settings search requires Obsidian 1.13 or later.

## 1.0.4

#### Obsidian 1.15 Mermaid compatibility

- Added support for the new Mermaid rendering engine in Obsidian 1.15, preserving portrait diagram centering and maximum width controls while working with native responsive sizing, zoom, and pan.
- On Obsidian 1.15 and later, "Landscape minimum width" is automatically disabled with an explanatory notice in settings, since Mermaid diagrams now natively resize, zoom, and pan. Earlier Obsidian versions retain this setting as before.
- Changed the default "Portrait aspect ratio threshold" from `1` to `0.8`. Existing saved values are not overwritten.

#### Other adjustments and fixes

- Changed the default bottom spacing for H5 and H6 headings inside callouts in Reading view from `-4px` and `-2px` to `4px` and `2px`.
- Fixed an extra divider line above the bottom button in the update notes dialog.

## 1.0.3

#### Added table layout settings

You can now adjust line height and paragraph spacing inside tables.

#### UI updates

- Updated the layout of the "Manage settings" buttons to be more compact.
- You can now view the changelog at any time.
- Updated the update notes dialog and added a "View full changelog" link.


## 1.0.2

#### Fixed list line height in Reading view

Regular lists, nested lists, and task lists now follow the body line height setting. Lists inside callouts and blockquotes follow their respective inner body line height settings.

#### Improved the update notes dialog

Redesigned the update notes dialog and improved its text layout.

## 1.0.1

#### Fixed an issue where the cursor skipped some blank lines when moving up or down with the arrow keys.

In Live Preview Mode, Up/Down now stop at blank lines compressed by the plugin. Shift+Up/Down also extends selections across these lines.

#### Other fixes

- Fixed an issue that prevented settings from being imported.
- Fixed missing confirmation and completion messages when resetting all settings.

## 1.0.0

#### Fixed an issue where the cursor skipped some blank lines when moving up or down with the arrow keys.

In Live Preview Mode, Up/Down now stop at blank lines compressed by the plugin. Shift+Up/Down also extends selections across these lines.

## 0.2.0

- **Native settings search:** On Obsidian 1.13 and later, search follows your selection of Live Preview Mode or Reading view and provides direct access to every heading level.
- **Simpler settings navigation:** The home page brings together global controls, the view switcher, and category links. Each category opens its own detail page with native controls.
- **Compatibility improvements:** Configuration import and export use native element helpers, and Mermaid diagram detection works more reliably across separate windows.

Existing settings and configuration files remain compatible. The minimum supported Obsidian version is 1.12.7.

## 0.1.0

Initial release.

- **Independent view settings:** Customize Live Preview Mode and Reading view separately, with module switches and layout values for each view. Changes apply immediately and save automatically.
- **Typography and layout controls:** Adjust line height, spacing, and appearance for body text, lists, headings, callouts, blockquotes, images, tables, and code blocks. Set the gap after headings according to the content that follows.
- **Mermaid diagram layout:** Control diagram width and centering, with horizontal scrolling for wide diagrams.
- **Configuration management:** Reset individual sections or all layout settings, and import or export complete configurations as JSON files.
- **Multilingual settings:** Choose English, Simplified Chinese, Traditional Chinese, or Japanese, or follow Obsidian’s language.

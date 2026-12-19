# Refined Layout — Release Notes

**English** | [简体中文](RELEASE_NOTES_zh-CN.md) | [繁體中文](RELEASE_NOTES_zh-TW.md) | [日本語](RELEASE_NOTES_ja.md)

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
- **Reset settings** now also clears all custom per-image backgrounds while keeping your interface language choice.

#### Callout inner layout and spacing improvements

- Added dedicated **Nested card top margin** and **Nested card bottom margin** settings for Callouts nested inside another Callout.
- Added **Horizontal rule top spacing** and **Horizontal rule bottom spacing** for dividers inside Callouts.
- Expanded Callout images into **Callout embedded content** with shared width, corner radius, and top/bottom spacing controls for images and enabled embed cards, plus dedicated **Last embedded content bottom spacing** and **Last table bottom spacing** options.

#### Settings navigation redesign and inline changelog notice

- Reorganized the settings interface: the home page brings together language, settings management, changelog, and ten unified category entries. **Editing view** and **Reading view** switching now lives at the top of each category page and is shared across categories, paired with compact badges and horizontally scrollable group and H1–H6 tab bars. Native settings search on Obsidian 1.13+ indexes both views and labels each result with its view.
- Replaced the automatic update notes popup on install or update with an inline highlight on the **Changelog** row on the settings home page, which clears once you open the changelog.

#### Other improvements and fixes

- Improved pop-out window support for table blank lines, embedded media, and transparent image backgrounds.
- Refined settings callout notice styling, panel transitions, and keyboard focus sync; existing settings files remain compatible.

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

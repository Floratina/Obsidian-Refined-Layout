# Refined Layout

**English** | [简体中文](README_zh-CN.md) · [Changelog](RELEASE_NOTES.md)

Refined Layout brings cleaner typography and spacing to your Obsidian notes, letting you adjust layout parameters directly in Obsidian Settings without writing or maintaining CSS snippets. You can configure independent module switches and values for Live Preview (Editing view) and Reading view, with changes taking effect immediately. The plugin supports both desktop and mobile and requires Obsidian `1.12.7` or later.

> [!NOTE]
> If you see a red exclamation mark and a **Risk** rating for this plugin in Obsidian Community Plugins, this is because the plugin uses a large number of `!important` declarations and `:has()` selectors to override Obsidian's default styles and third-party themes, and the Obsidian plugin scanner's Scorecard deducts points for each occurrence. The plugin will not damage your notes or introduce any mandatory proprietary syntax into your documents.

## Features and Examples

The plugin is organized into ten settings categories (Headings and Heading Decorations share a single module switch and are described together below). Editing view and Reading view each save their own module switches and values, so you can tune writing and reading layouts separately.

### Body Text and Lists

- **Body line height**: Adjust the vertical spacing between lines of ordinary body text for more comfortable long-form reading.
- **Blank lines and paragraphs**: In Editing view, adjust the height of actual blank lines so you can keep blank lines in Markdown while reducing excess vertical space; you can still move the cursor line by line across compressed blank lines with `↑` / `↓` and extend selections with `Shift`. In Reading view, adjust spacing between paragraphs.
- **List item and block spacing**: Control the top and bottom spacing between list items separately from the space above the first item and below the last item. Overall list spacing applies at the top and bottom boundaries without stacking on top of item spacing, making it easy to separate a list from surrounding paragraphs while keeping items compact.

![Comparison of body line height, paragraph spacing, list item spacing, and overall list spacing](docs/images/readme-en/body-and-lists.png)

### Headings and Decorative Lines

- **Headings (H1–H6)**: Set line height, top spacing, and bottom spacing independently for heading levels H1 through H6. In Editing view, you can also fine-tune the top padding when a document starts with a heading on the first line. This keeps wrapped multi-line headings tidy and clarifies section hierarchy.
- **Heading decorations (`::before` pseudo-elements)**: For heading accent lines already supplied by a theme via `::before` pseudo-elements, adjust horizontal offset, width, corner radius, distance from the text, and the height and vertical offset for each heading level, plus an extra offset for a first-line heading in Editing view. The plugin does not add decorations to themes that do not provide them. Headings and Heading Decorations share one module switch.

![Comparison of line height and vertical spacing across H1–H4 headings](docs/images/readme-en/headings.png)

![Comparison of wrapped multi-line headings and decorative accent line height and alignment for H4–H6](docs/images/readme-en/heading-decorations.png)

### Callouts

Callouts have layout settings independent of ordinary body text, helping mixed content—headings, paragraphs, lists, tables, media, and diagrams—stay structured inside a card without affecting the rest of the note.

- **Card appearance and title bar**: Adjust corner radius, outer top and bottom margins, separate top and bottom margins for nested callouts, and padding on all four sides, plus an optional per-view toggle (off by default) to remove left padding and margin from `.callout-content` without changing card padding or vertical spacing. For the title bar, adjust text line height and padding on all four sides, with separate top and bottom spacing for title-only and collapsed callouts.
- **Body text, lists, horizontal rules, and headings**: Independently configure internal body line height and paragraph spacing, list item and block spacing (with a separate bottom spacing option when a list is the last element), top and bottom spacing for horizontal rules, and line height and vertical spacing for H1–H6 headings.

![Comparison of callout title bar, horizontal rule spacing, nested callout top margin, and corner radius](docs/images/readme-en/callout-nested.png)

- **Internal tables**: Independently set font size, line height, blank line height, cell padding, inner and outer border widths, corner radius, and vertical spacing, plus an independent bottom spacing option when a table sits at the end of a callout.

![Comparison of table spacing, inner border width, and trailing table bottom margin inside a callout](docs/images/readme-en/callout-table.png)

- **Internal embedded content and Mermaid diagrams**: Set maximum width, corner radius, vertical spacing, and trailing bottom spacing for images and enabled embed cards inside callouts. Internal Mermaid diagrams also have independent controls for portrait aspect ratio threshold, portrait maximum width, landscape minimum width, vertical spacing, and trailing bottom spacing.

![Comparison of image maximum width, top spacing, and trailing image bottom spacing inside a callout](docs/images/readme-en/callout-image.png)

### Blockquotes

Blockquotes are configured separately from ordinary body text so long quotations and nested outlines do not interfere with main-body settings. You can independently adjust body line height, paragraph spacing, list item and block spacing, H1–H6 heading line height and vertical spacing, maximum width, corner radius, and vertical spacing for internal images and enabled embed cards, and internal table font size, line height, blank line height, cell padding, borders, corner radius, and vertical spacing.

![Comparison of heading line height, paragraph spacing, and nested list spacing inside a blockquote](docs/images/readme-en/blockquote-lists.png)

![Comparison of table outer border, inner borders, and corner radius inside a blockquote](docs/images/readme-en/blockquote-table.png)

### Embedded Content

In the **Embedded content** section, body images, audio/video embeds, and enabled standalone embed cards share unified maximum width, corner radius, and top/bottom spacing settings so different media types align cleanly with the note width. In Editing view, spacing around embedded content is controlled separately from actual blank lines in Markdown; embedded content inside callouts and blockquotes is managed separately in their respective sections.

#### Body Images

Set a maximum width cap, corner radius, and top/bottom spacing so large or wide images do not dominate the page and stay balanced with surrounding text. The plugin distinguishes standalone images from inline images mixed with text or placed side by side on one line, leaving inline and side-by-side images uncentered and unstretched. An optional **Standalone layout for line-break images** switch (enabled by default) controls whether a single image placed on its own line right after text without a blank line receives standalone image layout (respecting Obsidian's native inline flow when strict line breaks are enabled).

![Comparison of body image maximum width, corner radius, and top spacing](docs/images/readme-en/body-image.png)

#### Transparent Image Background

Automatically detects the foreground brightness of transparent images (including SVG files) and adds a soft backdrop when foreground lines, shapes, or text blend into the current theme background. You can configure separate backdrop colors for dark mode, light mode, and CORS-blocked external images, or override automatic detection per image via the right-click menu (**Set custom background color**) or `#no-bg` / `#light-bg` link fragments. An optional **Automatic backdrop for inline images** switch (disabled by default) extends automatic detection and backdrops (without extra frame padding) to inline or side-by-side transparent images, while per-image overrides remain available from the context menu even when it is off. Images with an active `#invert` dark-mode filter skip automatic backdrops unless explicitly overridden; when `#invert` does not actually invert the rendered image (for example, external images or the fullscreen lightbox without a matching inversion rule), automatic backdrop protection still applies. Backdrops also sync with Obsidian's native fullscreen lightbox.

![Comparison of automatic light gray backdrop, corner radius, and top spacing for a transparent image in dark mode](docs/images/readme-en/transparent-image-bg.png)

#### Video, Audio & Local Media (Enabled by Default)

Covers local video (`![[video.mp4]]`, `<video>`), local audio (`![[audio.mp3]]`, `<audio controls>`), Obsidian external video embeds, common video platform `<iframe>` embeds (YouTube, Bilibili, Vimeo, Twitch, Niconico, etc.), and common music and podcast platform `<iframe>` embeds (Spotify, Apple Music, Apple Podcasts, SoundCloud, Bandcamp, NetEase Cloud Music, QQ Music, TIDAL, Deezer, Mixcloud, Audiomack, and more).

Web video embeds scale proportionally using valid numeric dimensions when provided (falling back to 16:9 otherwise) to avoid stretching or black bars. Music and podcast cards preserve their native height and respect platform width caps, fixed-width compact players, and inline corner radii (setting radius to `0` leaves unrounded cards untouched). Native `<audio controls>` bars keep their browser styling without forced outer radii.

![Comparison of video embed top spacing, maximum width, aspect-ratio scaling, and corner radius](docs/images/readme-en/video-embed.png)

![Comparison of Spotify music card top spacing, maximum width, and horizontal centering](docs/images/readme-en/music-card.png)

#### Other Standalone Embeds (Disabled by Default)

When enabled, applies horizontal centering, the shared maximum width cap, corner radius, and vertical spacing to other standalone web `<iframe>` embeds on their own line (such as maps, calendars, posts, and web documents). Narrow cards are not stretched wider, and inline corner radii are respected (setting radius to `0` leaves cards unchanged). Inline mixed content, multi-column layouts, hidden frames, and Obsidian's native note, PDF, and Canvas embeds are left untouched.

![Comparison of OpenStreetMap standalone map card corner radius, maximum width, and horizontal centering](docs/images/readme-en/standalone-map-card.png)

### Tables

Configure tables independently for the main body, callouts, and blockquotes: font size (matching between display and editing states in Editing view), text line height, blank line height for multi-paragraph cells, cell padding, inner and outer border widths, overall corner radius, and top/bottom spacing around the table. Adjusting blank line height lets you tighten gaps between paragraphs inside a cell without cramping regular text line height.

![Comparison of table cell padding, text line height, blank line height, inner borders, and corner radius](docs/images/readme-en/table-typography.png)

### Code Blocks

Both views support adjusting code line height. Editing view also lets you adjust blank line spacing inside code blocks, while Reading view provides separate controls for the space above and below the entire code block.

![Comparison of code block top spacing, code line height, and bottom spacing](docs/images/readme-en/code-block.png)

### Spacing After Headings

Separately configure the gap after a heading in the main body, callouts, and blockquotes according to the element that immediately follows: paragraph, list, blockquote, code block, table, image, media card, or callout. Tightening the gap before one type of block does not affect other headings. In Editing view, you can also adjust the height of blank lines after headings.

![Comparison of spacing between headings and following blockquotes and code blocks in the main body](docs/images/readme-en/heading-gap-quote-code.png)

![Comparison of spacing between headings and following paragraphs and lists inside a callout](docs/images/readme-en/heading-gap-callout.png)

### Mermaid Diagrams

The plugin uses each diagram's original aspect ratio to distinguish portrait diagrams from standard or landscape diagrams, with a default threshold of `0.8` (a diagram whose height is at least 1.25 times its width is treated as portrait; saved values are not overwritten when defaults change).

- **Portrait maximum width**: Displays portrait diagrams centered at their original size without enlarging them, scaling down proportionally only when they exceed the configured percentage of the content width so tall flowcharts do not take over the page.
- **Landscape minimum width**: Preserves a minimum width for standard or landscape diagrams and allows horizontal scrolling when space is limited. Obsidian `1.15` and later natively support responsive Mermaid diagrams with zoom and pan, so this option is disabled on Obsidian `1.15+` (earlier supported versions remain active).

![Comparison of centering and maximum width cap for a vertical Mermaid flowchart](docs/images/readme-en/mermaid-portrait.png)

## Installation

### Option 1: Install from Obsidian Community Plugins

1. Open Obsidian and go to **Settings → Community plugins**.
2. Turn off **Restricted mode** if it is still enabled, then click **Browse**.
3. Search for `Refined Layout`, click **Install**, and then click **Enable**.

The plugin works on both desktop and mobile and requires Obsidian `1.12.7` or later.

### Option 2: Manual Installation from GitHub Releases

1. Open the [Releases page](https://github.com/Floratina/Obsidian-Refined-Layout/releases) and download `main.js`, `styles.css`, and `manifest.json` from the latest release.
2. In your vault folder, create a directory named `refined-layout` inside `.obsidian/plugins/` (for example, `<your-vault>/.obsidian/plugins/refined-layout/`) and place those three files inside it.
3. Restart Obsidian (or reload installed plugins in **Settings → Community plugins**), find **Refined Layout**, and toggle it on.

## Usage and Configuration

After enabling the plugin, open **Settings → Refined Layout**. The home page lists global controls alongside ten unified category entries:

1. Open any category page and switch between **Editing view** and **Reading view** at the top.
2. Enable the module and adjust its values, then return to your note to see the result. Module switches and layout values are stored independently for each view, while the active view selection is shared across category pages.
3. Because Editing view and Reading view have different underlying structures, some options differ between the two views.

### Restoring Defaults and Migrating Settings

- **Reset section**: Restores only the settings in the current section.
- **Reset all**: Restores layout values and module switches for both Editing and Reading views and clears all custom per-image backgrounds, while keeping your interface language choice.
- **Export settings**: Exports layout settings for both views by default (omitting local image paths and external URLs for safer sharing). Toggle **Include custom per-image backgrounds** to generate a full backup with one-click clipboard copy.
- **Import settings**: Paste exported JSON settings in the import modal or load an existing JSON file to replace your layout configuration immediately. Layout-only imports preserve existing per-image backgrounds in the current vault, while full backups replace them. Export a backup first if you want to keep your current setup.
- **Manage transparent image backgrounds**: Open the manager from the settings home page or **Embedded content → Transparent image background** to review saved record counts, source breakdown, and estimated size, run an offline file integrity check for recorded local vault images, and remove individual items, clear a source category, or clear all records without resetting layout parameters.

### Interface Language and Settings Search

- **Interface language**: Supports following Obsidian's language, Simplified Chinese, Traditional Chinese (Taiwan), English, and Japanese. Manual changes take effect immediately and are saved; when following Obsidian, unsupported or unrecognized languages fall back to English.
- **Settings search**: On Obsidian `1.13` and later, native settings search indexes both Editing view and Reading view parameters (including all H1–H6 settings) and labels each result with its view. Earlier supported versions use the same two-level settings layout without native settings search.

## Scope and Compatibility

The plugin targets ordinary notes in Live Preview and Reading view: embedded note cards (`.markdown-embed` / `.markdown-embed-content`) consistently use Reading view layout rules in both Live Preview and Reading view without inheriting outer Editing view rules. Style isolation is applied to Canvas, block-level Dataview and DataviewJS queries (including custom `dataviewJsKeyword` blocks and built-in table/list view containers, while inline queries follow their surrounding paragraph), and elements inside Mermaid diagrams. Mermaid options control the overall size and placement of the diagram rather than node text or connector styles.

Final appearance also depends on your theme, CSS snippets, and other layout plugins. If part of a note looks different from expected, disable the corresponding module first to check for overlapping style rules.

## Local Development and Deployment

### Prerequisites

- Node.js 24 (matching [DEVELOPMENT.md](DEVELOPMENT.md))
- A local Obsidian vault for testing

### Clone and Install Dependencies

```bash
git clone https://github.com/Floratina/Obsidian-Refined-Layout.git
cd Obsidian-Refined-Layout
npm ci
```

### Build and Deploy to Obsidian

- **Auto-sync to a local vault**: Open `esbuild.config.mjs` and change `pluginDir` to your test vault's `.obsidian/plugins/refined-layout` path. Run `npm run dev` to watch `src/`, `styles.css`, and `manifest.json` and rebuild/sync automatically, or run `npm run build` for TypeScript type checking, production bundling, and sync. Syncing only updates `main.js`, `styles.css`, and `manifest.json` and never overwrites `data.json`.
- **Build without modifying paths**: Run `npm run build -- --no-sync` (or `npm run dev -- --no-sync` in watch mode) to keep generated files in the repository root, then manually copy `main.js`, `styles.css`, and `manifest.json` into your vault's `.obsidian/plugins/refined-layout/` directory.

### Checks and Tests

Run the full check suite (ESLint, Stylelint, CSS checks, all unit tests, TypeScript type checking, and a non-sync production build):

```bash
npm run check
```

For more details on build options, browser regression tests, and the release workflow, see [DEVELOPMENT.md](DEVELOPMENT.md) and [CONTRIBUTING.md](CONTRIBUTING.md).

## Feedback and License

For version history and changes, see the [Changelog](RELEASE_NOTES.md) or [GitHub Releases](https://github.com/Floratina/Obsidian-Refined-Layout/releases).

Bug reports and suggestions are welcome via [GitHub Issues](https://github.com/Floratina/Obsidian-Refined-Layout/issues). When reporting a visual or layout issue, please include:

- Your Obsidian version and platform (desktop or mobile)
- Your Refined Layout version
- Your theme name and any CSS snippets or layout plugins that may affect the same elements
- The view where the issue occurs (Editing view, Reading view, or both)
- A short sample note or screenshot that reproduces the issue

This project is licensed under the [MIT License](LICENSE).

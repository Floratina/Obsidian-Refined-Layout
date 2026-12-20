# Refined Layout illustrated guide

[Overview](../README.md) · [简体中文](layout-zh-CN.md)

Open **Settings → Refined Layout**, choose a category, then select **Editing view** for Live Preview or **Reading view**. The selected view stays active as you move between categories. Each view keeps its own settings.

Each pair shows the same excerpt in the Flora theme. The left image has the layout modules off. The right image shows an example configuration. Open either image to inspect the details at full size.

| What you want to change | Where to start |
| --- | --- |
| Lines, paragraphs and nested lists | [Body and lists](#body-and-lists) |
| Wrapped headings and their vertical bars | [Headings and decorations](#headings-and-decorations) |
| The gap between a heading and the next item | [After headings](#after-headings) |
| Card edges, title bars and nested cards | [Callouts](#callouts) |
| Headings, text, lists and tables inside a quotation | [Blockquotes](#blockquotes) |
| Transparent images, players and web cards | [Embedded content](#embedded-content) |
| Text, blank lines and borders inside tables | [Tables](#tables) |
| Space inside and around code | [Code blocks](#code-blocks) |
| Diagram width, orientation and alignment | [Mermaid diagrams](#mermaid-diagrams) |

## Body and lists

### Keep blank lines in Live Preview

Look under the heading and above the list. Lower **Blank line height** in **Body & lists** to reduce both gaps while keeping the blank lines in your Markdown. Use ↑ and ↓ to move through them or hold Shift to extend a selection.

| Before | After |
| :---: | :---: |
| ![Blank lines around a paragraph in Live Preview · Before](images/edit-before.png) | ![Blank lines around a paragraph in Live Preview · After](images/edit-after.png) |

### Separate line spacing from paragraph spacing

In the right image, the lines in the first paragraph sit farther apart while the list moves closer to the paragraph. Start with **Body line height** to set the rhythm within each paragraph. In Reading view, use paragraph spacing to separate consecutive paragraphs.

| Before | After |
| :---: | :---: |
| ![Body text and nested list in Reading view · Before](images/lists-before.png) | ![Body text and nested list in Reading view · After](images/lists-after.png) |

Use list item spacing to bring adjacent entries closer together. Use overall list spacing to separate the first and last entries from surrounding paragraphs. At the two outer edges, the plugin applies the overall spacing once.

## Headings and decorations

Compare the two lines of the first heading, then look at the gap above the first paragraph. Each has a separate control.

| Before | After |
| :---: | :---: |
| ![Wrapped heading and colored bars at three heading levels · Before](images/headings-before.png) | ![Wrapped heading and colored bars at three heading levels · After](images/headings-after.png) |

1. In **Headings H1–H6**, select a level and adjust line height and space above and below. Editing view also provides extra top padding for a heading on the first line of a note.
2. If your theme draws a bar using `::before` (a decorative element created by CSS), open **Heading decorations**. Set the horizontal offset, width, corner radius and distance from the text.
3. Adjust each level’s bar height and vertical offset against the first line of text. Positive offsets move the bar down. Negative offsets move it up. Editing view offers an additional offset for a heading on the first line.

Both categories share one module switch.

## After headings

The first heading leads into a list. The next leads into a quotation. To move the list closer without changing the gap above the quotation, open **After headings** and adjust **Following list spacing**.

| Before | After |
| :---: | :---: |
| ![A heading followed by a list and another followed by a blockquote · Before](images/gaps-before.png) | ![A heading followed by a list and another followed by a blockquote · After](images/gaps-after.png) |

Choose where the heading appears (body, callout or blockquote), then select the item immediately below it. Paragraphs, lists, blockquotes, code blocks, tables, images, media cards and callouts each have their own setting.

If you left a blank line between the heading and the list, use **Blank line height after headings** in Editing view. To change the space under every heading of the same level, adjust that level’s bottom spacing.

## Callouts

Compare the space around the divider, then look at the gap between the list and the nested warning. You can bring the warning closer to the list while keeping the outer card’s padding.

| Before | After |
| :---: | :---: |
| ![Callout with a divider, list and nested warning · Before](images/callout-before.png) | ![Callout with a divider, list and nested warning · After](images/callout-after.png) |

![Title padding, divider spacing, nested top margin and card corner radius](images/callout-guide-en.png)

| Part of the card | Controls in Callout |
| --- | --- |
| Outside edges | Top and bottom margins, with a separate pair for nested cards |
| Inside edges | Padding on all four sides and a corner radius |
| Title bar | Line height and padding on all sides, with separate vertical padding for title-only and collapsed cards |
| Paragraphs, lists and headings | Line height, paragraph spacing, item and list spacing, and line height and spacing for each heading level |
| Divider | Space above and below the rule |
| Images and enabled embeds | Maximum width, corner radius and vertical spacing |
| Tables | Font size, line height, blank line height, padding, borders, corner radius and vertical spacing |

When a list, embed or table ends the card, use the corresponding final-item setting to reduce the gap at the bottom. Earlier items of the same type keep their regular spacing.

## Blockquotes

Open **Blockquote** to give quoted paragraphs more space while keeping a nested outline compact. The heading, two paragraphs and outline in this example all sit inside the same quotation.

| Before | After |
| :---: | :---: |
| ![Heading, paragraphs and nested list inside a blockquote · Before](images/quote-before.png) | ![Heading, paragraphs and nested list inside a blockquote · After](images/quote-after.png) |

Set line height, paragraph spacing and the gaps within and around lists here. This category also has its own H1–H6 and table settings. For a table immediately below a quoted heading, choose the blockquote section in **After headings**.

## Embedded content

### Make a transparent score legible in a dark theme

The lowest notes fall below the staff and blend into the dark page on the left. On the right, a light gray backdrop extends to the edges of the image.

| Before | After |
| :---: | :---: |
| ![Dark musical notes on a transparent background · Before](images/score-before.png) | ![Dark musical notes on a transparent background · After](images/score-after.png) |

Enable automatic detection in **Embedded content** and choose backgrounds for dark and light themes separately. The default uses neutral light gray in dark mode and leaves light mode off. For white line art on a light page, choose a darker backdrop. If a remote host prevents the browser from reading image pixels, the cross-origin fallback controls the background for eligible images.

| Desired result | Action |
| --- | --- |
| Pick a color for one image | Right-click the image, choose **Set image background** and select a swatch or enter a color. The fullscreen viewer uses the same background |
| Keep the image transparent | Use `![](score.svg#no-bg)` |
| Request neutral light gray | Use `![](score.svg#light-bg)` |
| Return to automatic detection | Choose **Follow automatic detection** and remove any background hint from the link |

The plugin checks the per-image choice first, then the link hint, then automatic detection.

### Align players with your text

The maximum width here is **78%** of the text column. The Spotify card gets narrower while keeping its height and rounded corners.

| Before | After |
| :---: | :---: |
| ![Centered Spotify artist card with a width limit · Before](images/music-before.png) | ![Centered Spotify artist card with a width limit · After](images/music-after.png) |

- **Images** share width, corner radius and vertical spacing with enabled cards. Inside a callout, use the callout’s own sizing and spacing controls.
- **Video, audio & local media** is on by default. Use local embeds such as `![[clip.mp4]]` and `![[recording.mp3]]` or an external video supported by Obsidian. Web videos use their supplied aspect ratio when available and fall back to 16:9. Music and podcast cards retain player height, platform width limits and inline corner radii. Native audio controls keep their browser appearance.
- **Other standalone embeds** is off by default. Turn it on to center a map or calendar on its own line. Wider cards shrink to fit the limit and narrow cards keep their width. A radius of zero preserves the card’s own corners.

## Tables

In the first data row, the AM and FM frequencies have a blank line between them, created with `<br><br>`. Reduce **Blank line height** to bring them closer while keeping ordinary lines of text at their current height.

| Before | After |
| :---: | :---: |
| ![Radio frequencies, cell spacing, borders and rounded corners · Before](images/table-before.png) | ![Radio frequencies, cell spacing, borders and rounded corners · After](images/table-after.png) |

| Part of the table | Controls |
| --- | --- |
| Headers and cell text | Font size, text line height and blank line height. In Editing view, the font size also applies while you edit a cell |
| Space between text and the cell edge | Cell padding |
| Grid and outline | Inner and outer border widths and table corner radius |
| Space between the table and nearby paragraphs | Space above and below tables |

The right image uses 15 px text, 9 px cell padding and a 12 px corner radius. Use **Body tables**, **Callout** or **Blockquote** according to where the table appears.

## Code blocks

In Live Preview, look between `bpm: 128` and `bands`. Reduce **Inner blank line spacing** to close this gap while keeping the rest of the code easy to scan.

| Before | After |
| :---: | :---: |
| ![Blank line inside a YAML block in Live Preview · Before](images/edit-code-before.png) | ![Blank line inside a YAML block in Live Preview · After](images/edit-code-after.png) |

In Reading view, adjust the code line height and the space above and below the entire block. Compare the gap between the paragraph and the same YAML example.

| Before | After |
| :---: | :---: |
| ![Code line height and spacing above a rendered block · Before](images/code-before.png) | ![Code line height and spacing above a rendered block · After](images/code-after.png) |

## Mermaid diagrams

This flowchart follows a radio signal from antenna to browser. Use the portrait width limit to center a tall diagram and leave room on either side.

| Before | After |
| :---: | :---: |
| ![Centered portrait WebSDR flowchart · Before](images/mermaid-before.png) | ![Centered portrait WebSDR flowchart · After](images/mermaid-after.png) |

The plugin divides the original width by the original height. A 600 × 900 diagram falls below the default threshold of `0.8`, so it counts as portrait. **Portrait maximum width** sets a percentage of the text column. Larger diagrams shrink proportionally and smaller diagrams keep their original size.

In Obsidian 1.15 and later, use native zoom and pan to explore wide diagrams. On earlier supported versions, set a minimum landscape width and scroll horizontally in narrow panes.

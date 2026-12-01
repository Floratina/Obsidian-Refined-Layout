import assert from "node:assert/strict";
import test from "node:test";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

const result = await build({
  entryPoints: [fileURLToPath(new URL("../../src/video-embed.ts", import.meta.url))],
  bundle: true,
  format: "esm",
  platform: "node",
  target: "es2021",
  write: false,
});

const { isVideoIframeSrc, readIframeAspectRatio } = await import(
  `data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`,
);

test("isVideoIframeSrc matches supported external and web video embeds", () => {
  const positiveUrls = [
    "https://releases.obsidian.md/youtube?v=6O4hrGPbBzY",
    "https://releases.obsidian.md/youtube/6O4hrGPbBzY",
    "https://www.youtube.com/embed/dQw4w9WgXcQ",
    "https://youtube.com/embed/abc123?feature=oembed",
    "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    "https://www.YOUTUBE.com/watch?v=dQw4w9WgXcQ",
    "https://www.youtube.com/shorts/abc123",
    "https://youtu.be/dQw4w9WgXcQ",
    "//player.bilibili.com/player.html?isOutside=true&bvid=BV1xx411c7mD&p=1",
    "https://player.bilibili.com/player.html?bvid=BV1xx411c7mD",
    "https://www.bilibili.com/blackboard/html5mobileplayer.html?bvid=BV1xx411c7mD",
    "https://b23.tv/abc123",
    "https://player.vimeo.com/video/123456789",
    "https://vimeo.com/video/123456789",
    "https://player.twitch.tv/?video=12345&parent=localhost",
    "https://clips.twitch.tv/embed?clip=Example&parent=localhost",
    "https://www.dailymotion.com/embed/video/x8abcde",
    "https://geo.dailymotion.com/player.html?video=x8abcde",
    "https://www.loom.com/embed/1234567890abcdef",
    "https://v.qq.com/txp/iframe/player.html?vid=x00000000",
    "https://player.youku.com/embed/XMTIzNDU2",
    "https://open.iqiyi.com/developer/player_js/coopPlayerIndex.html?vid=1",
    "https://www.ixigua.com/iframe/123456789",
    "https://www.acfun.cn/player/ac12345",
    "https://embed.nicovideo.jp/watch/sm9",
    "https://www.tiktok.com/embed/v2/123456789",
    "https://open.douyin.com/player/video?vid=123456",
    "https://embed.ted.com/talks/example",
    "https://fast.wistia.net/embed/iframe/abcdef",
    "https://streamable.com/e/abcdef",
    "https://odysee.com/$/embed/example/123",
    "https://rumble.com/embed/v12345/",
    "https://rutube.ru/play/embed/12345",
    "https://play.vidyard.com/abcdef",
    "https://iframe.mediadelivery.net/embed/1/2",
    "https://customer-abc.cloudflarestream.com/123/iframe",
    "https://peertube.example.org/videos/embed/12345",
    "https://drive.google.com/file/d/1AbCdEfGhIjKlMnOp/preview",
    "https://cdn.example.com/media/clip.mp4",
    "https://cdn.example.com/media/clip.webm?token=123",
  ];

  for (const url of positiveUrls) {
    assert.equal(isVideoIframeSrc(url), true, `Expected video URL to match: ${url}`);
  }
});

test("isVideoIframeSrc rejects tweets, audio embeds, generic web pages, and invalid URLs", () => {
  const negativeUrls = [
    "",
    "   ",
    "about:blank",
    "javascript:alert(1)",
    "data:text/html,<h1>Hi</h1>",
    "app://local/demo.pdf",
    "/relative/video.mp4",
    "https://platform.twitter.com/embed/Tweet.html?id=123",
    "https://releases.obsidian.md/twitter?id=123",
    "https://obsidian.md/",
    "https://twitter.com/user/status/123",
    "https://x.com/user/status/123",
    "https://open.spotify.com/embed/track/123",
    "https://w.soundcloud.com/player/?url=https://api.soundcloud.com/tracks/1",
    "https://embed.music.apple.com/us/album/123",
    "https://music.163.com/outchain/player?type=2&id=123",
    "https://docs.google.com/document/d/123/preview",
    "https://docs.google.com/spreadsheets/d/123/pubhtml",
    "https://www.google.com/maps/embed?pb=123",
    "https://calendar.google.com/calendar/embed?src=test",
    "https://drive.google.com/drive/folders/123",
    "https://www.youtube.com/channel/UC12345",
    "https://www.bilibili.com/",
    "https://example.com/article",
  ];

  for (const url of negativeUrls) {
    assert.equal(isVideoIframeSrc(url), false, `Expected non-video URL to be rejected: ${url}`);
  }
});

test("readIframeAspectRatio preserves valid numeric ratios and falls back otherwise", () => {
  const fakeIframe = (width, height) => ({
    getAttribute(name) {
      if (name === "width") return width;
      if (name === "height") return height;
      return null;
    },
  });

  assert.equal(readIframeAspectRatio(fakeIframe("560", "315")), "560 / 315");
  assert.equal(readIframeAspectRatio(fakeIframe("315", "560")), "315 / 560");
  assert.equal(readIframeAspectRatio(fakeIframe("640px", "480px")), "640 / 480");
  assert.equal(readIframeAspectRatio(fakeIframe("100%", "315")), null);
  assert.equal(readIframeAspectRatio(fakeIframe("560", "auto")), null);
  assert.equal(readIframeAspectRatio(fakeIframe(null, null)), null);
  assert.equal(readIframeAspectRatio(fakeIframe("0", "315")), null);
  assert.equal(readIframeAspectRatio(fakeIframe("-560", "315")), null);
  assert.equal(readIframeAspectRatio(fakeIframe("1000", "50")), null);
  assert.equal(readIframeAspectRatio(fakeIframe("50", "1000")), null);
});

import assert from "node:assert/strict";
import test from "node:test";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

async function loadSource(name) {
  const result = await build({
    entryPoints: [fileURLToPath(new URL(`../../src/${name}.ts`, import.meta.url))],
    bundle: true,
    format: "esm",
    platform: "node",
    target: "es2021",
    write: false,
  });
  return import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);
}

const {
  classifyIframeSource, classifyKnownIframeSrc, hasCustomAuthorCap, isVideoIframeSrc, readIframeAspectRatio,
  readIframeAuthorMaxWidth, readIframeOriginalWidth, resolveBandcampKind,
} = await loadSource("video-embed");
const { mergeSettings, parseSettingsJson } = await loadSource("settings");

test("isVideoIframeSrc matches supported external and web video embeds", () => {
  const positiveUrls = [
    "https://releases.obsidian.md/youtube?v=6O4hrGPbBzY",
    "https://releases.obsidian.md/youtube/6O4hrGPbBzY",
    "https://www.youtube.com/embed/dQw4w9WgXcQ",
    "https://youtube.com/embed/abc123?feature=oembed",
    "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    "https://www.YOUTUBE.com/watch?v=dQw4w9WgXcQ",
    "https://www.youtube.com/watch/example",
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
    assert.equal(classifyKnownIframeSrc(url), "video", url);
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
    "https://www.youtube.com/watching?v=123",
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

test("music and podcast players remain distinct from videos, including legacy Spotify URIs", () => {
  const responsive = [
    "https://open.spotify.com/embed?uri=spotify%3Aplaylist%3A3IJsMwDfw9nNWvyOv7eg07",
    "https://open.spotify.com/embed?uri=spotify%3Atrack%3A1Ue16ILTkrqDkysEcwSEOy",
    "http://open.spotify.com/embed/?uri=spotify:episode:AbC123",
    "//open.spotify.com/embed/track/AbC1?theme=0",
    "https://open.spotify.com/embed-podcast/show/S1",
    "https://open.spotify.com/embed-podcast/episode/E2",
    "https://open.spotify.com/embed-legacy/album/Album3",
    "https://embed.music.apple.com/jp/album/symphony-feat-zara-larsson/1210094024?i=1210094302",
    "https://embed.music.apple.com/JP/album/title/123?i=456",
    "https://embed.music.apple.com/gB/playlist/title/pl.AbCD123",
    "https://embed.podcasts.apple.com/US/podcast/title/id123",
    "https://embed.podcasts.apple.com/Ca/podcast/id123",
    "https://embed.music.apple.com/playlist/favorites/pl.123",
    "https://embed.music.apple.com/us/music-video/song/123",
    "https://embed.podcasts.apple.com/us/podcast/title/id123?i=987",
    "https://embed.podcasts.apple.com/podcast/id123",
    "https://w.soundcloud.com/player/?url=https%3A%2F%2Fapi.soundcloud.com%2Ftracks%2F42",
    ...["tracks", "albums", "playlists", "mix", "videos"].map((type) => `https://embed.tidal.com/${type}/a-B2`),
    "https://widget.deezer.com/widget/dark/track/123",
    "https://widget.deezer.com/widget/light/episode/45",
    "https://widget.deezer.com/widget/auto/podcast/78",
    "https://www.mixcloud.com/widget/iframe/?feed=%2Fu%2Fmix%2F",
    "https://player-widget.mixcloud.com/widget/iframe/?feed=/u/mix/",
    "https://audiomack.com/embed/song/artist/title",
    "https://www.audiomack.com/embed/playlist/artist/title",
    "https://podcasters.spotify.com/pod/show/example/embed/episodes/Episode-e123",
    "https://anchor.fm/show/embed/episodes/Episode-e123",
    "https://player.simplecast.com/ABC-123",
    "https://share.transistor.fm/e/A13b",
    "https://embed.acast.com/show/episode",
    "https://www.podbean.com/player-v2/?i=abc-123",
    "https://www.podbean.com/player-v2/abc123",
    "https://widget.spreaker.com/player?show_id=123",
    "https://widget.spreaker.com/player/?episode_id=456",
    "https://html5-player.libsyn.com/embed/episode/id/123/height/90/",
    "https://playlist.megaphone.fm/?e=ABC123",
    "https://playlist.megaphone.fm/?p=show",
    "https://omny.fm/shows/example/episode/embed",
  ];
  const fixed = [
    "https://bandcamp.com/EmbeddedPlayer/album=123/size=large/",
    "https://www.bandcamp.com/EmbeddedPlayer/size=small/track=234/",
    "//music.163.com/outchain/player?type=2&id=123&height=66",
    "https://music.163.com/outchain/player?type=0&id=42",
    ...["songid=12", "mid=AbCd1", "id=42"].map((param) => `https://i.y.qq.com/n2/m/outchain/player/index.html?${param}`),
  ];
  for (const [kind, urls] of [["responsive-audio", responsive], ["fixed-audio", fixed]]) {
    for (const url of urls) {
      assert.equal(classifyKnownIframeSrc(url), kind, url);
      assert.equal(isVideoIframeSrc(url), false, url);
      const lookalike = new URL(url, "https://example.org");
      lookalike.hostname += ".invalid";
      assert.equal(classifyKnownIframeSrc(lookalike.href), null, lookalike.href);
    }
  }
});

test("ordinary pages, malformed player paths, missing parameters and non-web sources are not known media", () => {
  const rejected = [
    "open.spotify.com/embed", "open.spotify.com/embed/?uri=", "open.spotify.com/embed?uri=spotify:track:",
    "open.spotify.com/embed?uri=spotify:playlist:123:extra", "open.spotify.com/embed?uri=spotify%253Atrack%253A123",
    "open.spotify.com/embedder/track/123", "open.spotify.com/embed/track/Ab1/extra", "open.spotify.com/track/123",
    "open.spotify.com/embed-podcast/track/123", "open.spotify.com/embed-legacy/foo/id",
    "music.apple.com/jp/album/123", "embed.music.apple.com/us/browse/123", "embed.music.apple.com/album/",
    "embed.music.apple.com/JP/ALBUM/123", "embed.podcasts.apple.com/Us/Podcast/id123",
    "embed.music.apple.com/JPN/album/123", "embed.podcasts.apple.com/12/podcast/id123",
    "embed.podcasts.apple.com/podcasts/123", "w.soundcloud.com/player?url=%20", "w.soundcloud.com/players?url=x",
    "bandcamp.com/EmbeddedPlayer/album=/", "bandcamp.com/album/track=1", "bandcamp.com/EmbeddedPlayer/notrack=1",
    "music.163.com/outchain/player?id=12", "music.163.com/outchain/player?type=2&id=-3", "music.163.com/song?id=1&type=2",
    "i.y.qq.com/n2/m/outchain/player/index.html?mid=", "i.y.qq.com/n2/m/outchain/playerx/index.html?id=1",
    "embed.tidal.com/track/1", "widget.deezer.com/widget/bad/track/123", "widget.deezer.com/widget/dark/foo/1",
    "www.mixcloud.com/widget/iframe/?feed=", "player-widget.mixcloud.com/widget/iframe/",
    "audiomack.com/embedder/song/artist/title", "www.audiomack.com/embed/song/",
    "podcasters.spotify.com/pod/show/episodes/abc", "anchor.fm/me/embed/episodes/",
    "player.simplecast.com/", "player.simplecast.com/id/extra", "share.transistor.fm/episode/1", "embed.acast.com/",
    "www.podbean.com/player-v2/?i=", "www.podbean.com/player-v2/?theme=light", "widget.spreaker.com/player?episode_id=",
    "html5-player.libsyn.com/embed/episode/id/xx", "playlist.megaphone.fm/?e=&p=", "omny.fm/shows/name/episode",
  ];
  for (const url of [...rejected.map((path) => `https://${path}`), "", "about:blank", "about:srcdoc", "data:text/html,abc",
    "blob:https://open.spotify.com/embed/track/1", "app://local/a", "ftp://open.spotify.com/embed/track/123",
    "javascript:alert(1)", "/embed/track/1", "https://", "https://open.spotify.com@invalid.test/embed/track/1"]) {
    assert.equal(classifyKnownIframeSrc(url), null, url);
  }
});

test("srcdoc takes precedence over src, including an empty inline document", () => {
  const iframe = (src, srcdoc = null) => ({
    style: {},
    getAttribute: (name) => ({ src, srcdoc })[name] ?? null,
  });
  for (const src of ["https://example.org/", "https://open.spotify.com/embed/track/1", "https://www.youtube.com/embed/1"]) {
    assert.equal(classifyIframeSource(iframe(src, "")), null);
    assert.equal(classifyIframeSource(iframe(src, "<p>local</p>")), null);
  }
  assert.equal(classifyIframeSource(iframe(null)), null);
  assert.equal(classifyIframeSource(iframe("about:blank")), null);
  assert.equal(classifyIframeSource(iframe("//example.org/document")), "generic");
  const bandcamp = iframe("https://bandcamp.com/EmbeddedPlayer/album=123/");
  bandcamp.style.width = "100%";
  assert.equal(classifyIframeSource(bandcamp), "responsive-audio");
  bandcamp.style.width = "330px";
  assert.equal(classifyIframeSource(bandcamp), "fixed-audio");
});

test("custom author caps are distinguished from an absent or unrestricted maximum", () => {
  for (const maxWidth of ["var(--player-limit)", "min(90%, 680px)", "fit-content", "0px", "30cqw"]) {
    const frame = { style: { maxWidth } };
    assert.equal(readIframeAuthorMaxWidth(frame), null);
    assert.equal(hasCustomAuthorCap(frame), true, maxWidth);
  }
  for (const maxWidth of ["", "none", " NONE "]) {
    assert.equal(hasCustomAuthorCap({ style: { maxWidth } }), false);
  }
});

test("fixed players without a pixel width retain their kind without an inferred width", () => {
  const attrs = new Map([["src", "https://music.163.com/outchain/player?id=123&type=2"]]);
  const frame = { style: { width: "" }, getAttribute: (name) => attrs.get(name) ?? null };
  assert.equal(classifyIframeSource(frame), "fixed-audio");
  assert.equal(readIframeOriginalWidth(frame), null);
  attrs.set("width", "100%");
  assert.equal(readIframeOriginalWidth(frame), null);
  frame.style.width = "330px";
  assert.equal(readIframeOriginalWidth(frame), "330px");
  frame.style.width = "";
  assert.equal(readIframeOriginalWidth(frame), null);
});

test("author caps and compact player widths preserve units and CSS priority", () => {
  const frame = (width, attr) => ({ style: { width }, getAttribute: (key) => key === "width" ? attr : null });
  for (const value of ["660px", "100%", "58.5%", "12.25px", "10em", "40rem", "65ch", "50vw", "80vh", "25vmin", "12vmax"]) {
    const style = Object.freeze({ maxWidth: value });
    assert.equal(readIframeAuthorMaxWidth({ style }), value);
    assert.equal(hasCustomAuthorCap({ style }), false);
  }
  for (const maxWidth of ["", "0px", "-1px", "0%", "auto", "660", "10ex", "var(--width)", "100% extra", `${"9".repeat(400)}px`]) {
    assert.equal(readIframeAuthorMaxWidth({ style: { maxWidth } }), null, maxWidth);
  }
  assert.equal(readIframeOriginalWidth(frame("320px", "330")), "320px");
  assert.equal(readIframeOriginalWidth(frame("100%", "330")), "330px");
  assert.equal(readIframeOriginalWidth(frame("", " 330px ")), "330px");
  for (const value of [null, "0", "-12px", "100%", "auto", "3rem", "Infinity", "9".repeat(400)]) {
    assert.equal(readIframeOriginalWidth(frame("", value)), null);
  }
  assert.equal(resolveBandcampKind(frame("", "100%")), "responsive-audio");
  assert.equal(resolveBandcampKind(frame("85%", "330")), "responsive-audio");
  assert.equal(resolveBandcampKind(frame("330px", "100%")), "fixed-audio");
  assert.equal(resolveBandcampKind(frame("", null)), "fixed-audio");
});

test("loading and importing schemas 1–3 keeps image settings and drops obsolete card options", () => {
  const obsolete = { video: { maxWidthPct: 68 }, audio: { radiusPx: 9 }, generic: { borderPx: 3 } };
  const table = { innerBorderPx: 4, outerBorderPx: 6 };
  for (const load of [mergeSettings, value => parseSettingsJson(JSON.stringify(value))]) {
    for (const schemaVersion of [1, 2, 3]) {
      for (const [margins, expectedMargins] of [
        [{}, { edit: [12, 12], read: [12, 12] }],
        [{ edit: { embedGapPx: 0 }, read: { embedGapPx: 23.5 } }, { edit: [0, 0], read: [23.5, 23.5] }],
        [{
          edit: { embedGapPx: 12, embedMarginTopPx: 0 },
          read: { embedGapPx: 23.5, embedMarginBottomPx: -3 },
        }, { edit: [0, 12], read: [23.5, -3] }],
        [{
          edit: { embedGapPx: 12, embedMarginTopPx: -2, embedMarginBottomPx: 0 },
          read: { embedGapPx: 23.5, embedMarginTopPx: 0, embedMarginBottomPx: -4 },
        }, { edit: [-2, 0], read: [0, -4] }],
      ]) {
        const saved = { schemaVersion };
        for (const mode of ["edit", "read"]) {
          const edit = mode === "edit";
          saved[mode] = {
            ...obsolete, table, modules: { images: false },
            image: { maxWidthPct: edit ? 73 : 81, radiusPx: 0, marginTopPx: 7, marginBottomPx: 15, borderPx: 2 },
            embeds: { mediaEnabled: false, genericEnabled: edit },
            callout: {
              ...obsolete, table,
              image: { maxWidthPct: 62, radiusPx: edit ? 12 : 3, borderPx: 1 },
              ...margins[mode],
            },
          };
        }
        const result = load(saved);
        assert.equal(result.schemaVersion, 3);
        for (const mode of ["edit", "read"]) {
          const current = result[mode];
          assert.equal(current.modules.images, false);
          assert.deepEqual(current.embeds, saved[mode].embeds);
          assert.deepEqual([current.callout.embedMarginTopPx, current.callout.embedMarginBottomPx], expectedMargins[mode]);
          assert.equal("embedGapPx" in current.callout, false);
          for (const [section, original] of [[current, saved[mode]], [current.callout, saved[mode].callout]]) {
            const expected = { ...original.image };
            delete expected.borderPx;
            assert.deepEqual(section.image, expected);
            for (const key of Object.keys(obsolete)) assert.equal(key in section, false, key);
            assert.equal(section.table.innerBorderPx, 4);
            assert.equal(section.table.outerBorderPx, 6);
          }
        }
        assert.deepEqual(load(result), result);
      }
    }
  }
});

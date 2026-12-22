import savedVideos from '../data/videos.json';

const CHANNEL_ID = 'UCVFC8Dd8Y0TIEhcA7X6s92w'; // youtube.com/@joerup
const FEED_URL = process.env.YOUTUBE_FEED_URL || `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;

const decode = (text) =>
  text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');

// Not every video has a full-size 16:9 thumbnail, so fall back to the smaller 16:9 one.
async function getThumbnail(id) {
  const large = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
  const res = await fetch(large, { method: 'HEAD', signal: AbortSignal.timeout(5000) });
  return res.ok ? large : `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
}

// The channel's public feed (no API key needed), newest first, skipping Shorts.
// YouTube only lists the 15 most recent uploads here.
async function fetchFeed() {
  const res = await fetch(FEED_URL, { signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error(`YouTube feed returned ${res.status}`);
  const xml = await res.text();
  const videos = xml
    .split('<entry>')
    .slice(1)
    .filter((entry) => !entry.includes('youtube.com/shorts/'))
    .map((entry) => ({
      id: entry.match(/<yt:videoId>(.*?)<\/yt:videoId>/)?.[1],
      title: decode(entry.match(/<title>(.*?)<\/title>/)?.[1] ?? ''),
      published: entry.match(/<published>(.*?)<\/published>/)?.[1] ?? null,
    }))
    .filter((video) => video.id);
  if (videos.length === 0) throw new Error('YouTube feed had no videos');
  return videos;
}

// The newest few videos. If YouTube can't be reached, uses data/videos.json instead.
export async function getLatestVideos(count = 4) {
  try {
    const videos = (await fetchFeed()).slice(0, count);
    return await Promise.all(videos.map(async (v) => ({ ...v, thumbnail: await getThumbnail(v.id) })));
  } catch (error) {
    console.error('Using saved videos:', error.message);
    return savedVideos
      .slice(0, count)
      .map((v) => ({ ...v, thumbnail: `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg` }));
  }
}

// Every video since a date, newest first, with no limit. Combines the feed with data/videos.json,
// so videos stay listed after they drop out of the feed, as long as they're in that file.
export async function getVideosSince(date) {
  let feed = [];
  try {
    feed = await fetchFeed();
  } catch (error) {
    console.error('Using saved videos only:', error.message);
  }
  const byId = new Map([...savedVideos, ...feed].map((v) => [v.id, v]));
  return [...byId.values()]
    .filter((v) => v.published && new Date(v.published) >= new Date(date))
    .sort((a, b) => new Date(b.published) - new Date(a.published));
}

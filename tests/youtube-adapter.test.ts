// Adapter tests. The DOM fixture below is SYNTHETIC: it mimics the structure the
// adapter expects. Replace it with a trimmed capture of the live page (personal
// data removed) once one is available; see docs/FINDINGS.md.
import { beforeEach, describe, expect, it } from 'vitest';
import { checkHealth, pageTypeFromUrl, readUpNext, videoIdFromHref } from '../src/adapters/youtube';

describe('pageTypeFromUrl', () => {
  it.each([
    ['https://www.youtube.com/', 'home'],
    ['https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'watch'],
    ['https://www.youtube.com/results?search_query=lofi', 'search'],
    ['https://www.youtube.com/playlist?list=PL123', 'playlist'],
    ['https://www.youtube.com/@somechannel', 'channel'],
    ['https://www.youtube.com/@somechannel/videos', 'channel'],
    ['https://www.youtube.com/channel/UC123', 'channel'],
    ['https://www.youtube.com/shorts/abc', 'shorts'],
    ['https://www.youtube.com/feed/subscriptions', 'other'],
    ['not a url at all %%%', 'other'],
  ])('%s -> %s', (url, expected) => {
    expect(pageTypeFromUrl(url)).toBe(expected);
  });
});

describe('videoIdFromHref', () => {
  it('reads ids from watch links only', () => {
    expect(videoIdFromHref('/watch?v=dQw4w9WgXcQ&list=x')).toBe('dQw4w9WgXcQ');
    expect(videoIdFromHref('/watch?v=short')).toBeNull();
    expect(videoIdFromHref('/shorts/dQw4w9WgXcQ')).toBeNull();
    expect(videoIdFromHref(null)).toBeNull();
  });
});

function item(tag: string, id: string, title: string, channel: string): string {
  return `<${tag}><a href="/watch?v=${id}"><span id="video-title">${title}</span></a>
    <ytd-channel-name><div id="text">${channel}</div></ytd-channel-name></${tag}>`;
}

describe('readUpNext', () => {
  beforeEach(() => {
    document.body.replaceChildren();
  });

  it('returns [] when the watch page is not present', () => {
    expect(readUpNext()).toEqual([]);
  });

  it('reads items, skips duplicates and bad links', () => {
    const root = document.createElement('div');
    root.innerHTML = `<ytd-watch-flexy><div id="secondary">
      ${item('ytd-compact-video-renderer', 'aaaaaaaaaaa', '  First   video ', 'Chan A')}
      ${item('yt-lockup-view-model', 'bbbbbbbbbbb', 'Second video', 'Chan B')}
      ${item('ytd-compact-video-renderer', 'aaaaaaaaaaa', 'Duplicate', 'Chan A')}
      <ytd-compact-video-renderer><a href="/shorts/ccccccccccc">Short</a></ytd-compact-video-renderer>
    </div></ytd-watch-flexy>`;
    document.body.append(root);
    expect(readUpNext()).toEqual([
      { videoId: 'aaaaaaaaaaa', title: 'First video', channel: 'Chan A' },
      { videoId: 'bbbbbbbbbbb', title: 'Second video', channel: 'Chan B' },
    ]);
  });

  it('caps the list at 20 items', () => {
    const root = document.createElement('div');
    const items = Array.from({ length: 30 }, (_, i) =>
      item('ytd-compact-video-renderer', `vid${String(i).padStart(8, '0')}`, `Video ${i}`, 'C'),
    ).join('');
    root.innerHTML = `<ytd-watch-flexy><div id="secondary">${items}</div></ytd-watch-flexy>`;
    document.body.append(root);
    expect(readUpNext()).toHaveLength(20);
  });
});

describe('checkHealth', () => {
  it('reports which parts of the app shell exist', () => {
    document.body.replaceChildren();
    expect(checkHealth()).toEqual({ app: false, pageManager: false, guide: false });
    const app = document.createElement('ytd-app');
    app.append(document.createElement('ytd-page-manager'));
    document.body.append(app);
    expect(checkHealth()).toEqual({ app: true, pageManager: true, guide: false });
  });
});

describe('channel info', () => {
  beforeEach(() => {
    document.body.replaceChildren();
  });

  it('accepts only channel paths on youtube.com', async () => {
    const { cleanChannelPath } = await import('../src/adapters/youtube');
    expect(cleanChannelPath('/@lofigirl')).toBe('/@lofigirl');
    expect(cleanChannelPath('/channel/UCSJ4gkVC6NrvII8umztf0Ow')).toBe('/channel/UCSJ4gkVC6NrvII8umztf0Ow');
    expect(cleanChannelPath('https://www.youtube.com/@lofigirl/videos')).toBeNull();
    expect(cleanChannelPath('https://evil.example/@x')).toBeNull();
    expect(cleanChannelPath('javascript:alert(1)')).toBeNull();
    expect(cleanChannelPath('/watch?v=dQw4w9WgXcQ')).toBeNull();
  });

  it('accepts only Google image hosts and asks for a larger avatar', async () => {
    const { cleanAvatarUrl } = await import('../src/adapters/youtube');
    expect(cleanAvatarUrl('https://yt3.ggpht.com/abc=s48-c-k-c0x00ffffff-no-rj')).toBe(
      'https://yt3.ggpht.com/abc=s240-c-k-c0x00ffffff-no-rj',
    );
    expect(cleanAvatarUrl('https://evil.example/a.png')).toBeNull();
    expect(cleanAvatarUrl('http://yt3.ggpht.com/abc=s48')).toBeNull();
    expect(cleanAvatarUrl(null)).toBeNull();
  });

  it('reads the owner block, info and description', async () => {
    const { readChannelInfo } = await import('../src/adapters/youtube');
    const root = document.createElement('div');
    root.innerHTML = `<ytd-watch-metadata>
      <div id="owner"><ytd-video-owner-renderer>
        <a href="/@sample" id="avatar"><img src="https://yt3.ggpht.com/x=s48-c-k"></a>
        <ytd-channel-name><a href="/@sample">  Sample   Channel </a></ytd-channel-name>
        <div id="owner-sub-count">1.2M subscribers</div>
      </ytd-video-owner-renderer></div>
      <div id="info">120K views  3 days ago</div>
      <div id="attributed-snippet-text">A long description...more</div>
    </ytd-watch-metadata>`;
    document.body.append(root);
    expect(readChannelInfo('dQw4w9WgXcQ')).toEqual({
      videoId: 'dQw4w9WgXcQ',
      name: 'Sample Channel',
      path: '/@sample',
      avatarUrl: 'https://yt3.ggpht.com/x=s240-c-k',
      subscribers: '1.2M subscribers',
      info: '120K views 3 days ago',
      description: 'A long description',
    });
  });

  it('returns null before the owner block exists', async () => {
    const { readChannelInfo } = await import('../src/adapters/youtube');
    expect(readChannelInfo('dQw4w9WgXcQ')).toBeNull();
  });
});

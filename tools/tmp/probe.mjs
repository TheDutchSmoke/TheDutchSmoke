for (const [label, headers] of [['own UA', { 'User-Agent': 'TheDutchSmoke-profile/1.0 (+https://github.com/TheDutchSmoke/TheDutchSmoke)' }], ['default UA', {}]]) {
  for (const u of ['https://v1.api.tracker.archiveteam.org/tenor/stats.json', 'https://legacy-api.arpa.li/tenor/stats.json', 'https://tracker.archiveteam.org/tenor/']) {
    try {
      const r = await fetch(u, { headers, signal: AbortSignal.timeout(20000) });
      const body = (await r.text()).replace(/\s+/g, ' ').slice(0, 160);
      console.log(label, new URL(u).host, r.status, r.headers.get('server'), r.status >= 400 ? body : '');
    } catch (e) { console.log(label, u, 'ERR', e.message); }
  }
}

// Keep the guide search lazy. Only the profile corpus is supplied by this page.
const FOLIO = {
  site: 'dw',
  lang: document.documentElement.lang.startsWith('en') ? 'en' : 'zh',
  home: '../index.html',
  other: document.documentElement.lang.startsWith('en') ? '../../guide/profiles.html' : '../en/guide/profiles.html',
  async guide() {
    const index = new URL('../search.json', location.href);
    const response = await fetch(index);
    if (!response.ok) throw new Error('Guide index ' + response.status);
    return (await response.json()).filter(row => row.href.split('#')[0] !== 'guide/profiles.html')
      .map(row => ({ ...row, href: new URL(row.href, index).href }));
  },
  legacy(hash) {
    if (!hash || hash.includes('/')) return hash;
    const [key, part] = hash.split('-');
    if (key === 'compare') {
      // Each former comparison opens the corresponding topic in a biography.
      return ['resnick/r14','resnick/r2','ludwig/r7','resnick/r19','russel/r12',
        'russel/r9','edwin/r12','russel/r5','boris/r6','boris/r0','ludwig/r13',
        'boris/r14/jayden','garret/r17','sam/r8','gunther/r2','sam/r19',
        'resnick/r7','boris/r8','boris/r2','garret/r7'][Number(part)] || 'resnick';
    }
    if (!Object.hasOwn(DATA,key)) return 'resnick';
    const peer = part || new URLSearchParams(location.search).get('with');
    const match = DATA[key].find(row => peer === 'links' ? row.other
      : peer === 'notes' ? ['性格与习惯','Personality and habits','Skills','能力与特长'].includes(row.sec)
      : peer && row.other === peer);
    return match ? key + '/r' + match.id + (match.other ? '/' + match.other : '') : key;
  }
};

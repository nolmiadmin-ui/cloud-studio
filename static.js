/* Versione statica per GitHub Pages: sostituisce il database di claude.ai con i file nella cartella data/.
   I dati vengono copiati ogni mattina dalla versione su claude.ai. Preferiti e sincronizzazione dei progressi non sono disponibili. */
(function(){
  if (window.claude) return;
  window.__STATIC = true;
  const cache = {};
  const load = name => cache[name] || (cache[name] = fetch('data/' + name + '.json').then(r => r.ok ? r.json() : null).catch(() => null));
  const refused = () => Promise.reject({ code: 'not_granted', message: 'Versione statica: sola lettura' });
  const collection = name => {
    const q = {
      orderBy() { return q; }, limit() { return q; }, where() { return q; },
      onSnapshot(cb, err) {
        const file = name === 'news' ? 'news' : name === 'radar' ? 'radar' : null;
        if (!file) { setTimeout(() => cb({ docs: [] }), 0); return () => {}; }
        load(file).then(arr => {
          if (!Array.isArray(arr)) { if (err) err({ code: 'unavailable' }); return; }
          cb({ docs: arr.map(d => { const id = d.__id || d.date || ''; const data = Object.assign({}, d); delete data.__id; return { id, exists: true, data: () => data }; }) });
        });
        return () => {};
      },
      doc() { return { set: refused, update: refused, delete: refused, onSnapshot() { return () => {}; } }; }
    };
    return q;
  };
  const doc = path => ({
    set: refused, update: refused, delete: refused,
    onSnapshot(cb) {
      if (path === 'share/latest') load('share').then(d => cb({ exists: !!d, data: () => d }));
      return () => {};
    }
  });
  const db = { collection, doc };
  window.claude = { use: async name => (name === 'db' ? db : null) };
})();

/* Local, on-device database for the Life in Progress app.
   Same small API the Quote Bank page uses (collection/doc/onSnapshot/orderBy),
   stored in IndexedDB on the phone. Nothing leaves the device. */
(function(){
  const DB_NAME = "lifeinprogress-demo", DB_VER = 1;
  let idb = null, cache = {}, listeners = {};

  function openIdb(){
    return new Promise((res, rej)=>{
      const r = indexedDB.open(DB_NAME, DB_VER);
      r.onupgradeneeded = () => {
        const d = r.result;
        if(!d.objectStoreNames.contains("docs")) d.createObjectStore("docs");   // key: "collection/id"
        if(!d.objectStoreNames.contains("texts")) d.createObjectStore("texts"); // key: book slug -> extracted text
        if(!d.objectStoreNames.contains("kv")) d.createObjectStore("kv");
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }
  function tx(store, mode){ return idb.transaction(store, mode).objectStore(store); }
  function reqP(r){ return new Promise((res, rej)=>{ r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }

  async function loadAll(){
    const store = tx("docs","readonly");
    const keys = await reqP(store.getAllKeys());
    const vals = await reqP(tx("docs","readonly").getAll());
    cache = {};
    keys.forEach((k,i)=>{ const p = String(k).split("/"); const c = p.slice(0,-1).join("/"), id = p[p.length-1]; (cache[c] = cache[c] || {})[id] = vals[i]; });
  }
  async function seedIfEmpty(){
    const done = await reqP(tx("kv","readonly").get("seeded"));
    if(done) return;
    let seed = {};
    try{ seed = window.LIP_SEED; }catch(e){ seed = {}; }
    const st = idb.transaction(["docs","kv"],"readwrite");
    for(const c of Object.keys(seed)) for(const id of Object.keys(seed[c])) st.objectStore("docs").put(seed[c][id], c + "/" + id);
    st.objectStore("kv").put(Date.now(), "seeded");
    await new Promise((res, rej)=>{ st.oncomplete = res; st.onerror = () => rej(st.error); });
  }

  function snapshotOf(c, order){
    let docs = Object.entries(cache[c] || {}).map(([id, data]) => ({ id, data: () => structuredClone(data), exists: true }));
    if(order){ const [f, dir] = order; docs.sort((a,b)=>{ const x = a.data()[f] ?? 0, y = b.data()[f] ?? 0; return (x < y ? -1 : x > y ? 1 : 0) * (dir === "desc" ? -1 : 1); }); }
    return { docs, size: docs.length, empty: !docs.length };
  }
  function notify(c){ (listeners[c] || []).forEach(l => { try{ l.cb(snapshotOf(c, l.order)); }catch(e){ console.error(e); } }); }

  async function write(c, id, data){
    (cache[c] = cache[c] || {})[id] = data;
    await reqP(tx("docs","readwrite").put(data, c + "/" + id));
    notify(c);
  }
  async function remove(c, id){
    if(cache[c]) delete cache[c][id];
    await reqP(tx("docs","readwrite").delete(c + "/" + id));
    notify(c);
  }

  function docRef(c, id){
    return {
      id,
      get: async () => { const d = (cache[c] || {})[id]; return { id, exists: d !== undefined, data: () => d === undefined ? undefined : structuredClone(d) }; },
      set: async (data) => write(c, id, structuredClone(data)),
      update: async (data) => { const cur = (cache[c] || {})[id]; if(cur === undefined) throw Object.assign(new Error("not found"), {code:"not_found"}); return write(c, id, {...cur, ...structuredClone(data)}); },
      delete: async () => remove(c, id)
    };
  }
  function query(c, order){
    return {
      orderBy: (f, dir) => query(c, [f, dir || "asc"]),
      limit: () => query(c, order),
      get: async () => snapshotOf(c, order),
      onSnapshot: (cb) => { const l = {cb, order}; (listeners[c] = listeners[c] || []).push(l); setTimeout(()=>cb(snapshotOf(c, order)), 0);
        return () => { listeners[c] = (listeners[c] || []).filter(x => x !== l); }; }
    };
  }
  const api = {
    collection: (c) => Object.assign(query(c, null), { doc: (id) => docRef(c, id) }),
    doc: (path) => { const p = path.split("/"); return docRef(p.slice(0,-1).join("/"), p[p.length-1]); },
    // extras used by the app shell
    _all: () => structuredClone(cache),
    _replaceAll: async (data) => {
      const st = idb.transaction("docs","readwrite"); st.objectStore("docs").clear();
      for(const c of Object.keys(data)) for(const id of Object.keys(data[c])) st.objectStore("docs").put(data[c][id], c + "/" + id);
      await new Promise((res, rej)=>{ st.oncomplete = res; st.onerror = () => rej(st.error); });
      await loadAll(); Object.keys(listeners).forEach(notify);
    },
    putText: (key, text) => reqP(tx("texts","readwrite").put(text, key)),
    getText: (key) => reqP(tx("texts","readonly").get(key)),
    kvGet: (k) => reqP(tx("kv","readonly").get(k)),
    kvSet: (k, v) => reqP(tx("kv","readwrite").put(v, k))
  };

  const ready = (async ()=>{
    idb = await openIdb();
    await seedIfEmpty(); await loadAll();
    return api;
  })();
  window.LIPDB = ready;
})();

/* Demo: no AI and no network. The sample plan is assembled in the browser from the invented notes. */
window.claude = { use: async name => name === "db" ? await window.LIPDB : name === "sample" ? async p => {
  const items = p.ids.map(id => state.items.find(i => i.id === id)).filter(Boolean).slice(0, p.dates.length);
  const text = "## Sample weekly plan\n\nBuilt from the shortlisted demo notes, without AI.\n\n" + items.map((it, k) => `### ${p.dates[k].day} ${p.dates[k].date}\n\n` + postMarkdown(it, k + 1)).join("\n\n");
  return { text, truncated: false };
} : null };
addEventListener("DOMContentLoaded", () => document.querySelector("#demo-reset").addEventListener("click", () => {
  const r = indexedDB.deleteDatabase("lifeinprogress-demo"); r.onsuccess = r.onblocked = r.onerror = () => location.reload();
}));

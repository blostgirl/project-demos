/* Static demo: nothing is sent anywhere. */
const PAGES = new Set(["/en","/ro","/en/login","/ro/autentificare","/en/register","/en/courses","/en/products","/en/free","/en/paths","/en/membership","/en/blog","/en/cart","/en/categories","/en/faq","/en/categories/hr-recrutare","/en/categories/supply-chain-achizitii","/en/categories/excel-power-bi-ai","/en/categories/afaceri-mici","/en/courses/hr-analytics-incepatori","/en/courses/bazele-stocului","/en/products/calculator-gestiune-stocuri","/en/products/calculator-pret-produs","/en/paths/primul-raport-hr","/en/paths/stocuri-fara-surprize","/en/products/mini-calculator-punct-comanda","/en/products/fisa-evaluare-interviu","/en/about","/ro/cursuri","/ro/produse","/ro/resurse-gratuite","/ro/trasee","/ro/abonamente","/ro/blog","/ro/cos","/ro/categorii","/ro/intrebari-frecvente","/ro/categorii/hr-recrutare","/ro/categorii/supply-chain-achizitii","/ro/categorii/excel-power-bi-ai","/ro/categorii/afaceri-mici","/ro/cursuri/hr-analytics-incepatori","/ro/cursuri/bazele-stocului","/ro/produse/calculator-gestiune-stocuri","/ro/produse/calculator-pret-produs","/ro/trasee/primul-raport-hr","/ro/trasee/stocuri-fara-surprize","/ro/produse/mini-calculator-punct-comanda","/ro/produse/fisa-evaluare-interviu","/ro/despre-noi","/ro/inregistrare","/en/blog/pret-produs-handmade","/en/blog/agentie-recrutare-ce-masori","/en/blog/punct-de-comanda-explicat","/en/learn/hr-analytics-incepatori/0b83649a-2d42-4c65-9ff3-a04a898dfc77","/en/learn/bazele-stocului/8c04eb35-95e3-4bf1-9647-0d40fa828831","/ro/blog/pret-produs-handmade","/ro/blog/agentie-recrutare-ce-masori","/ro/blog/punct-de-comanda-explicat","/ro/invata/hr-analytics-incepatori/0b83649a-2d42-4c65-9ff3-a04a898dfc77","/ro/invata/bazele-stocului/8c04eb35-95e3-4bf1-9647-0d40fa828831","/en/checkout","/ro/finalizare","/en/practice-payment","/en/order-complete","/en/learn/bazele-stocului/cb027421-c747-4627-9551-ce61e6aeb9ed","/en/learn/bazele-stocului/7d22bf89-5377-45a3-b370-eb9d1cc03c58","/en/account","/en/account/courses","/en/account/products","/en/account/orders","/en/account/downloads","/en/account/certificates","/en/account/wishlist","/en/account/membership","/en/account/profile","/admin","/admin/reports","/admin/orders","/admin/products","/admin/courses","/admin/users","/admin/discounts"]), SEG = {"courses":"cursuri","products":"produse","free":"resurse-gratuite","paths":"trasee","categories":"categorii","about":"despre-noi","faq":"intrebari-frecvente","login":"autentificare","register":"inregistrare","account":"cont","cart":"cos","checkout":"finalizare","privacy":"confidentialitate","terms":"termeni","withdraw":"retragere","membership":"abonamente","guide":"ghid","learn":"invata"}, QUIZ = {"06508533-5200-486c-a76d-efea54aa7ae0":[1,"10 × 5 + 20 = 70."],"fc8f118b-a8f4-412f-9be6-564148eae3f5":[0,"It costs little to keep and a lot to run out of."]};
const root = document.body.dataset.root, page = document.body.dataset.page, ro = page.startsWith("/ro");
const go = p => { location.href = root + p.slice(1) + "/index.html"; };
const toast = document.body.appendChild(Object.assign(document.createElement("div"), { id: "demo-toast" })); toast.setAttribute("role", "status"); let timer;
const say = m => { toast.textContent = m; clearTimeout(timer); timer = setTimeout(() => (toast.textContent = ""), 3500); };
const OFF = ro ? "Această parte nu este inclusă în demo." : "This part isn't included in the demo.";
function otherLanguage() {
  const s = page.split("/"); const back = Object.fromEntries(Object.entries(SEG).map(([a, b]) => [b, a]));
  if (s[2]) s[2] = ro ? back[s[2]] || s[2] : SEG[s[2]] || s[2]; s[1] = ro ? "en" : "ro"; const t = s.join("/"); go(PAGES.has(t) ? t : ro ? "/en" : "/ro");
}
document.addEventListener("click", e => {
  const a = e.target.closest("a"); if (a?.hasAttribute("data-off")) { e.preventDefault(); say(OFF); return; }
  if (a && /^https?:/.test(a.getAttribute("href") || "") && /share|sharer|wa\.me/.test(a.href)) { e.preventDefault(); say(OFF); return; }
  const m = e.target.closest('[aria-controls="mm"]'); if (m) { const x = document.getElementById("mm"); x.hidden = !x.hidden; m.setAttribute("aria-expanded", !x.hidden); return; }
  const b = e.target.closest("button"); if (b && !b.form) say(OFF);
});
document.addEventListener("submit", e => {
  e.preventDefault(); const f = e.target, b = e.submitter, v = b?.value, text = (b?.textContent || "").trim();
  if (f.querySelector('input[name="to"][value="en"],input[name="to"][value="ro"]')) return otherLanguage();
  if (page.endsWith("/practice-payment")) return v === "paid" ? go("/en/order-complete") : say("In the full version the customer sees that no money was taken and can try again.");
  if (/\/(checkout|finalizare)$/.test(page)) return f.querySelector('[name="terms"]') ? go("/en/practice-payment") : say(OFF);
  if (/add to cart|adaugă în coș/i.test(text)) return go(ro ? "/ro/cos" : "/en/cart");
  if (/\/(login|autentificare|register)$/.test(page) && f.querySelector('[name="password"]')) return go("/en/account");
  if (/start (for )?free|începe gratuit|enrol/i.test(text)) return go([...PAGES].find(p => p.startsWith("/en/learn/bazele-stocului/")));
  const names = [...new Set([...f.querySelectorAll("input[type=radio]")].map(i => i.name))];
  if (names.length && names.every(n => QUIZ[n])) { let ok = 0; f.querySelectorAll(".demo-answer").forEach(x => x.remove());
    for (const n of names) { const i = f.querySelector(`input[name="${n}"]:checked`), right = i && +i.value === QUIZ[n][0]; if (right) ok++; const r = document.createElement("p"); r.className = "demo-answer mt-3 " + (right ? "note-ok" : "note-bad"); r.textContent = (right ? "Correct. " : "Not quite. ") + QUIZ[n][1]; f.querySelector(`input[name="${n}"]`).closest("fieldset").append(r); }
    return say(`Score: ${Math.round(ok / names.length * 100)}%`); }
  if (/mark/i.test(text)) { const l = [...PAGES].filter(p => p.startsWith("/en/learn/bazele-stocului/")), i = l.indexOf(page); return go(l[i + 1] || "/en/account/certificates"); }
  say(OFF);
});
// stock calculator on the home page
const h = k => document.getElementById("h-" + k);
if (h("daily")) { const out = h("daily").closest("section"), [o1, o2] = out.querySelectorAll("output"), st = out.querySelector('[role="status"]'); const unit = o1.textContent.replace(/[\d\s]+/, ""), days = o2.textContent.replace(/[\d\s]+/, "");
  const T = ro ? ["Comandă acum", "Mai poți aștepta"] : ["Order now", "You can still wait"]; T[/bg-terra-btn/.test(st.className) ? 0 : 1] = st.textContent;
  const n = k => Math.max(0, Number(h(k).value.replace(",", ".")) || 0);
  out.addEventListener("input", () => { const pt = Math.ceil(n("daily") * (n("lead") + n("safety"))), now = n("stock") <= pt; o1.textContent = `${pt} ${unit}`; o2.textContent = n("daily") ? `${Math.floor(n("stock") / n("daily"))} ${days}` : "–"; st.textContent = T[now ? 0 : 1]; st.className = "px-4 py-3 text-center font-display text-lg font-bold " + (now ? "bg-terra-btn text-paper" : "bg-sage text-forest"); }); }

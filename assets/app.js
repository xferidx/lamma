/* Lamma — group-buying storefront (no framework, no build step).
   Hash routes: #/  #/c/:cat  #/s/:query  #/p/:id  #/b/:id  #/j/:kind/:id/:gid/:count/:end
                #/cats  #/groups  #/cart  #/checkout  #/me  #/about  #/merchant
   Everything the visitor does is kept in localStorage until a backend is added. */
(() => {
'use strict';
const D = window.LAMMA, $ = s => document.querySelector(s), app = $('#app');
const MIN = 60e3, HOUR = 60 * MIN;

/* ---------------- state ---------------- */
const KEY = 'lamma.v1';
const S = Object.assign({ lang: 'ar', cart: [], groups: [], orders: [], profile: {} }, safeJSON(localStorage.getItem(KEY)));
function safeJSON(t) { try { return JSON.parse(t) || {}; } catch (_) { return {}; } }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };

/* ---------------- text ---------------- */
const T = {
  ar: {
    brand: 'لمّة', searchPh: 'ابحث عن منتج…', navHome: 'الرئيسية', navCats: 'الأقسام', navGroups: 'مجموعاتي', navCart: 'السلة', navMe: 'حسابي',
    cur: 'د.ع', cod: 'الدفع عند الاستلام', returns: 'إرجاع مضمون', deliver: 'توصيل لكل المحافظات',
    freeDel: 'توصيل مجاني', endsIn: 'ينتهي خلال', firstOrder: 'خصم 10% على أول طلب', firstSub: 'لأول 3 طلبات',
    heroT: 'اشترِ مع الناس وادفع أقل', heroP: 'كلما زاد عدد المشترين نزل السعر — اجمع أهلك وأصدقاءك.', how: 'كيف تعمل لمّة؟',
    qFlash: 'عروض البرق', qGroup: 'شراء جماعي', qBasket: 'سلال العائلة', qFresh: 'خضار وفواكه', qSolar: 'طاقة شمسية', qMerchant: 'انضم كتاجر', qGift: 'هدية أول طلب', qTrack: 'طلباتي',
    flash: 'عروض البرق', baskets: 'سلال العائلة الأسبوعية والشهرية', popular: 'الأكثر طلباً جماعياً', more: 'المزيد',
    sold: 'بيعت', inGroup: 'بالمجموعة', people: 'أشخاص', person: 'شخص', off: 'خصم', merchants: 'تجار يتنافسون على هذا السعر',
    buyAlone: 'اشترِ وحدك', startGroup: 'ابدأ مجموعة', joinGroup: 'انضم', joinNow: 'انضم الآن',
    tiersT: 'السعر ينزل كلما زاد العدد', tierAlone: 'وحدك', tierN: n => `${n} ${n > 2 && n < 11 ? 'أشخاص' : 'شخص'}`,
    howTxt: 'ادفع سعر المجموعة الحالي؛ وإذا اكتملت المجموعة قبل انتهاء الوقت ينزل سعرك تلقائياً إلى أفضل سعر.',
    openGroups: n => `${n} مجموعات مفتوحة الآن — انضم وخذ السعر الأقل`, need: n => `ينقصهم <em>${n}</em> ${n === 1 ? 'شخص' : 'أشخاص'}`,
    joinedToday: n => `${n}+ شخص انضموا لمجموعات خلال 24 ساعة`, refund: 'استرجاع فوري إذا لم يُشحن الطلب', codLine: 'ادفع عند الاستلام — بدون دفع مسبق',
    addedAlone: 'أُضيف إلى السلة بسعر الشراء الفردي', groupStarted: 'بدأت مجموعتك!', groupJoined: 'انضممت إلى المجموعة!',
    shareTxt: 'شارك الرابط مع أهلك وأصدقائك — كل شخص ينضم ينزّل السعر للجميع.', shareWa: 'واتساب', copy: 'نسخ الرابط', copied: 'تم نسخ الرابط',
    nowPrice: 'سعرك الآن', bestPrice: 'السعر إذا اكتملت', toCart: 'الذهاب إلى السلة', keep: 'متابعة التسوق', close: 'إغلاق',
    waMsg: (name, price, link) => `انضم لمجموعتي على لمّة واشترِ "${name}" بسعر ${price} بدل السعر الكامل 👇\n${link}`,
    cartT: 'سلة المشتريات', cartEmpty: 'سلتك فارغة', shop: 'تسوّق الآن', modeAlone: 'شراء فردي', modeGroup: 'شراء جماعي',
    groupProg: (c, t) => `${c} من ${t} في المجموعة`, sub: 'المجموع', delivery: 'التوصيل', free: 'مجاني', total: 'الإجمالي', saved: 'وفّرت',
    checkout: 'إتمام الطلب', name: 'الاسم', phone: 'رقم الهاتف', gov: 'المحافظة', addr: 'العنوان بالتفصيل', note: 'ملاحظة (اختياري)',
    place: 'تأكيد الطلب — الدفع عند الاستلام', phoneBad: 'اكتب رقم هاتف عراقي صحيح (07xxxxxxxxx)', fill: 'أكمل الاسم والعنوان',
    orderOk: 'تم استلام طلبك!', orderOkP: 'سنتصل بك لتأكيد الطلب. التاجر الأفضل سعراً يجهّز طلبك وشركة التوصيل توصله لك.',
    groupsT: 'مجموعاتي', groupsEmpty: 'لم تنضم لأي مجموعة بعد', complete: 'اكتملت ✓', running: 'جارية', expired: 'انتهى الوقت',
    invite: 'ادعُ أصدقاءك', catsT: 'الأقسام', searchRes: q => `نتائج البحث عن "${q}"`, noRes: 'لا توجد نتائج',
    meT: 'حسابي', orders: 'طلباتي', noOrders: 'لا توجد طلبات بعد', lang: 'اللغة', about: 'عن لمّة', merchant: 'انضم كتاجر',
    order: 'طلب', status: 'قيد التأكيد', perWeek: 'أسبوعياً', perMonth: 'شهرياً', families: 'عائلة',
    shared: 'دعوة للانضمام إلى مجموعة', sharedP: 'صديقك بدأ مجموعة شراء على لمّة. انضم ليحصل الجميع على سعر أقل.',
    mName: 'اسم المحل / الشركة', mCity: 'المدينة', mWhat: 'ماذا تبيع؟', mSend: 'إرسال الطلب', mOk: 'وصل طلبك، سنتواصل معك قريباً.',
    vision: 'رؤية لمّة', aboutHtml: `
      <p>لمّة منصة تجارة جماعية تهدف إلى تغيير طريقة شراء المستهلكين وطريقة تنافس التجار في السوق العراقي.</p>
      <p>نجمع الطلبات الفردية ونحوّلها إلى قوة شرائية جماعية، من خلال عروض يطرحها التجار لفترة زمنية محددة أو بكمية محددة، فيتنافس التجار على جذب الطلبات ويستفيد المستهلك من أسعار أكثر تنافسية.</p>
      <p>لمّة ليست متجراً إلكترونياً تقليدياً: لا نملك مخازن ولا أسطول توصيل، بل منصة تقنية تربط التجار بالمستهلكين وتستفيد من البنية التجارية وشركات التوصيل الموجودة.</p>`,
    howSteps: ['اختر المنتج واضغط «ابدأ مجموعة» أو انضم لمجموعة مفتوحة.', 'شارك الرابط على واتساب — كل شخص ينضم ينزّل السعر للجميع.', 'عند اكتمال المجموعة يحصل الكل على أفضل سعر، والتاجر الأرخص يجهّز الطلب.', 'شركة التوصيل توصل طلبك، وتدفع عند الاستلام.'],
    goals: ['خفض الأسعار: منافسة حقيقية بين التجار على أفضل سعر للمستهلك.', 'تجميع الطلبات لزيادة القوة الشرائية.', 'تمكين التجار: قناة بيع جديدة توسّع قاعدة الزبائن.', 'سلال أسبوعية وشهرية للمواد الغذائية والاحتياجات المنزلية.', 'الانطلاق من العراق والتوسع إلى المنطقة.']
  },
  en: {
    brand: 'Lamma', searchPh: 'Search products…', navHome: 'Home', navCats: 'Categories', navGroups: 'My groups', navCart: 'Cart', navMe: 'You',
    cur: 'IQD', cod: 'Cash on delivery', returns: 'Easy returns', deliver: 'Delivery to all provinces',
    freeDel: 'Free delivery', endsIn: 'Ends in', firstOrder: '10% off your first order', firstSub: 'On first 3 orders',
    heroT: 'Buy together, pay less', heroP: 'The more people buy, the lower the price — bring family and friends.', how: 'How Lamma works',
    qFlash: 'Lightning deals', qGroup: 'Group buy', qBasket: 'Family baskets', qFresh: 'Fruit & veg', qSolar: 'Solar', qMerchant: 'Sell on Lamma', qGift: 'New user gift', qTrack: 'My orders',
    flash: 'Lightning deals', baskets: 'Weekly & monthly family baskets', popular: 'Most popular group buys', more: 'More',
    sold: 'sold', inGroup: 'in group', people: 'people', person: 'person', off: 'off', merchants: 'merchants competing for this price',
    buyAlone: 'Buy alone', startGroup: 'Start a group', joinGroup: 'Join', joinNow: 'Join now',
    tiersT: 'The price drops as more people join', tierAlone: 'Alone', tierN: n => `${n} people`,
    howTxt: 'You pay the current group price; if the group fills before time runs out, your price drops to the best price automatically.',
    openGroups: n => `${n} open groups — join and get the lower price`, need: n => `<em>${n}</em> more needed`,
    joinedToday: n => `${n}+ people joined groups in 24h`, refund: 'Instant refund if not shipped', codLine: 'Pay on delivery — nothing upfront',
    addedAlone: 'Added to cart at the single price', groupStarted: 'Your group has started!', groupJoined: 'You joined the group!',
    shareTxt: 'Share the link with family and friends — every person who joins lowers the price for everyone.', shareWa: 'WhatsApp', copy: 'Copy link', copied: 'Link copied',
    nowPrice: 'Your price now', bestPrice: 'Price when full', toCart: 'Go to cart', keep: 'Keep shopping', close: 'Close',
    waMsg: (name, price, link) => `Join my group on Lamma and get "${name}" for ${price} 👇\n${link}`,
    cartT: 'Cart', cartEmpty: 'Your cart is empty', shop: 'Shop now', modeAlone: 'Single purchase', modeGroup: 'Group purchase',
    groupProg: (c, t) => `${c} of ${t} in group`, sub: 'Subtotal', delivery: 'Delivery', free: 'Free', total: 'Total', saved: 'You save',
    checkout: 'Checkout', name: 'Name', phone: 'Phone number', gov: 'Province', addr: 'Full address', note: 'Note (optional)',
    place: 'Place order — cash on delivery', phoneBad: 'Enter a valid Iraqi phone number (07xxxxxxxxx)', fill: 'Please fill in name and address',
    orderOk: 'Order received!', orderOkP: 'We will call you to confirm. The best-priced merchant prepares your order and a delivery company brings it to you.',
    groupsT: 'My groups', groupsEmpty: 'You have not joined any group yet', complete: 'Complete ✓', running: 'Running', expired: 'Time is up',
    invite: 'Invite friends', catsT: 'Categories', searchRes: q => `Results for "${q}"`, noRes: 'No results',
    meT: 'You', orders: 'My orders', noOrders: 'No orders yet', lang: 'Language', about: 'About Lamma', merchant: 'Sell on Lamma',
    order: 'Order', status: 'Awaiting confirmation', perWeek: 'weekly', perMonth: 'monthly', families: 'families',
    shared: 'Invitation to join a group', sharedP: 'Your friend started a group buy on Lamma. Join so everyone gets a lower price.',
    mName: 'Shop / company name', mCity: 'City', mWhat: 'What do you sell?', mSend: 'Send request', mOk: 'Request received — we will contact you soon.',
    vision: 'Our vision', aboutHtml: `
      <p>Lamma is a group-commerce platform that changes how consumers buy and how merchants compete in the Iraqi market.</p>
      <p>We pool individual orders into collective buying power through offers merchants post for a set time or quantity, so merchants compete for orders and consumers get better prices.</p>
      <p>Lamma is not a traditional online store: no warehouses, no delivery fleet — a technology platform that connects merchants and consumers using the existing trade and delivery networks.</p>`,
    howSteps: ['Pick a product and tap “Start a group”, or join an open group.', 'Share the link on WhatsApp — each person who joins lowers the price for everyone.', 'When the group fills, everyone gets the best price and the cheapest merchant prepares the order.', 'A delivery company brings it to you; pay on delivery.'],
    goals: ['Lower prices through real competition between merchants.', 'Pool orders to increase buying power.', 'Empower merchants with a new sales channel.', 'Weekly and monthly baskets for groceries and household needs.', 'Start in Iraq and expand across the region.']
  }
};
const t = (k, ...a) => { const v = (T[S.lang] || T.ar)[k]; return typeof v === 'function' ? v(...a) : v ?? k; };
const GOVS = { ar: ['بغداد', 'البصرة', 'نينوى', 'أربيل', 'النجف', 'كربلاء', 'السليمانية', 'دهوك', 'الأنبار', 'بابل', 'ذي قار', 'ديالى', 'كركوك', 'صلاح الدين', 'واسط', 'القادسية', 'ميسان', 'المثنى'],
  en: ['Baghdad', 'Basra', 'Nineveh', 'Erbil', 'Najaf', 'Karbala', 'Sulaymaniyah', 'Duhok', 'Anbar', 'Babil', 'Dhi Qar', 'Diyala', 'Kirkuk', 'Salah al-Din', 'Wasit', 'Qadisiyah', 'Maysan', 'Muthanna'] };
const NAMES = { ar: ['علي', 'زهراء', 'حسين', 'مريم', 'مصطفى', 'نور', 'سجاد', 'فاطمة', 'حيدر', 'زينب', 'محمد', 'رقية', 'عباس', 'هدى', 'أحمد', 'سارة'],
  en: ['Ali', 'Zahraa', 'Hussein', 'Maryam', 'Mustafa', 'Noor', 'Sajjad', 'Fatima', 'Haider', 'Zainab', 'Mohammed', 'Ruqaya', 'Abbas', 'Huda', 'Ahmed', 'Sara'] };
const COLORS = ['#e11d2a', '#f97316', '#0ea5e9', '#8b5cf6', '#16a34a', '#db2777', '#0891b2', '#ca8a04'];

/* ---------------- helpers ---------------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = n => Math.round(n).toLocaleString('en-US');
const money = n => `<span class="num">${fmt(n)}</span> <small>${t('cur')}</small>`;
const moneyTxt = n => `${fmt(n)} ${t('cur')}`;
const kfmt = n => n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'K' : String(n);
const nm = x => x[S.lang] || x.ar;
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const mask = n => n.length <= 2 ? n + '***' : n[0] + '***' + n[n.length - 1];

const item = (kind, id) => kind === 'b' ? D.baskets.find(b => b.id === id) : D.products.find(p => p.id === +id);
const aloneP = it => it.tiers[0][1];
const bestP = it => it.tiers[it.tiers.length - 1][1];
const target = it => it.tiers[it.tiers.length - 1][0];
const priceAt = (it, n) => it.tiers.reduce((p, [c, v]) => n >= c ? v : p, aloneP(it));
const offPct = it => Math.round((1 - bestP(it) / aloneP(it)) * 100);
const link = (kind, it) => kind === 'b' ? `#/b/${it.id}` : `#/p/${it.id}`;

function pic(it, tag) {
  const inner = it.img ? `<img src="${esc(it.img)}" alt="" loading="lazy" decoding="async">` : `<span aria-hidden="true">${it.e}</span>`;
  return `<div class="pic" style="--c:${it.c}">${inner}${tag ? `<b class="tag">${tag}</b>` : ''}</div>`;
}
const clock = (end, red) => `<span class="clock${red ? ' red' : ''}" data-end="${end}"></span>`;
function avatars(names, empty) {
  return `<span class="av">${names.map((n, i) => `<i style="background:${COLORS[(n.charCodeAt(0) + i) % COLORS.length]}">${esc(n[0])}</i>`).join('')}${'<i class="empty">+</i>'.repeat(Math.min(empty, 2))}</span>`;
}

/* Open groups shown on product pages. Until a backend exists they are generated from a seed
   that changes every 6 hours, so they look the same on every reload within that window. */
function openGroups(kind, it) {
  const block = Math.floor(Date.now() / (6 * HOUR)), r = rng((kind === 'b' ? 900 : 0) + +String(it.id).replace(/\D/g, '') * 7919 + block * 31);
  const tg = target(it), n = 2 + Math.floor(r() * 3), out = [];
  for (let i = 0; i < n; i++) {
    const have = Math.max(1, Math.min(tg - 1, 1 + Math.floor(r() * (tg - 1))));
    const names = Array.from({ length: Math.min(have, 3) }, () => NAMES[S.lang][Math.floor(r() * 16)]);
    const city = GOVS[S.lang][Math.floor(r() * 8)];
    const end = (block + 1) * 6 * HOUR + Math.floor(r() * 180) * MIN;
    out.push({ gid: `${kind}${it.id}-${block}-${i}`, have, names, city, end });
  }
  return out.sort((a, b) => (tg - a.have) - (tg - b.have));
}
/* My groups grow over time (simulated friends joining) until the backend counts real members. */
function groupCount(g) {
  const it = item(g.kind, g.pid); if (!it) return g.base;
  const grown = Math.floor((Math.min(Date.now(), g.end) - g.created) / (12 * MIN));
  return Math.min(target(it), g.base + Math.max(0, grown));
}

/* ---------------- cart ---------------- */
function addToCart(kind, id, mode, gid) {
  const key = `${kind}:${id}:${mode}:${gid || ''}`, f = S.cart.find(c => c.key === key);
  f ? f.qty++ : S.cart.push({ key, kind, id, mode, gid: gid || null, qty: 1 });
  save(); badge();
}
function linePrice(c) {
  const it = item(c.kind, c.id); if (!it) return 0;
  if (c.mode === 'alone') return aloneP(it);
  const g = S.groups.find(x => x.gid === c.gid);
  return priceAt(it, g ? groupCount(g) : target(it));
}
function badge() {
  const n = S.cart.reduce((a, c) => a + c.qty, 0), b = $('#cartBadge');
  b.textContent = n; b.hidden = !n;
}

/* ---------------- UI primitives ---------------- */
let toastT;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 2200); }
function sheet(html) { $('#sheet').innerHTML = html; $('#sheet').hidden = $('#sheetBg').hidden = false; tick(); }
function closeSheet() { $('#sheet').hidden = $('#sheetBg').hidden = true; }
$('#sheetBg').onclick = closeSheet;

function tick() {
  const now = Date.now();
  document.querySelectorAll('.clock[data-end]').forEach(el => {
    let s = Math.max(0, Math.floor((+el.dataset.end - now) / 1000));
    const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; s %= 60;
    const html = [h, m, s].map(x => `<i>${String(x).padStart(2, '0')}</i>`).join(':');
    if (el.innerHTML !== html) el.innerHTML = html;
  });
}
setInterval(tick, 1000);

/* ---------------- shared pieces ---------------- */
function card(it, kind = 'p') {
  const off = offPct(it);
  return `<a class="card" href="${link(kind, it)}">${pic(it, off >= 10 ? `-${off}%` : '')}
    <div class="t">${esc(nm(it))}</div>
    <div class="meta"><div><span class="price">${money(bestP(it))}</span><span class="was num">${fmt(aloneP(it))}</span></div>
    <div class="sub"><span class="chip">👥 ${target(it)} ${t('inGroup')}</span>${it.sold ? `<span>${kfmt(it.sold)} ${t('sold')}</span>` : ''}</div></div></a>`;
}
const flashEnd = () => (Math.floor(Date.now() / (3 * HOUR)) + 1) * 3 * HOUR;
const dayEnd = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime(); };

function catTabs(active) {
  $('#catTabs').innerHTML = D.cats.map(c => `<a href="${c.id === 'all' ? '#/' : '#/c/' + c.id}" class="${c.id === active ? 'on' : ''}">${esc(nm(c))}</a>`).join('');
  const on = $('#catTabs .on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
}

/* ---------------- pages ---------------- */
function home() {
  catTabs('all');
  const flash = [...D.products].sort((a, b) => offPct(b) - offPct(a)).slice(0, 10);
  const popular = [...D.products].sort((a, b) => b.sold - a.sold);
  return `
  <div class="trust">✅ <span>${t('cod')}</span><span>${t('returns')}</span><span>${t('deliver')}</span></div>
  <div class="promo"><div><b>🚚 ${t('freeDel')}</b><small>${t('endsIn')}</small> ${clock(dayEnd())}</div>
    <div><b>🎟️ ${t('firstOrder')}</b><small>${t('firstSub')}</small></div></div>
  <section class="hero"><div class="ppl" aria-hidden="true">🛒</div><div><h1>${t('heroT')}</h1><p>${t('heroP')}</p>
    <a class="btn sm" href="#/about">${t('how')}</a></div></section>
  <section class="box quick">
    <a href="#/" data-scroll="flash"><span>⚡</span>${t('qFlash')}</a><a href="#/c/all"><span>👥</span>${t('qGroup')}</a>
    <a href="#/" data-scroll="baskets"><span>🧺</span>${t('qBasket')}</a><a href="#/c/fresh"><span>🍅</span>${t('qFresh')}</a>
    <a href="#/c/solar"><span>☀️</span>${t('qSolar')}</a><a href="#/merchant"><span>🏪</span>${t('qMerchant')}</a>
    <a href="#/c/grocery"><span>🎁</span>${t('qGift')}</a><a href="#/me"><span>📦</span>${t('qTrack')}</a></section>
  <section class="box" id="flash"><div class="h"><h2>⚡ ${t('flash')}</h2><span><small>${t('endsIn')}</small> ${clock(flashEnd(), true)}</span></div>
    <div class="row">${flash.map(p => {
      const pct = 35 + (p.sold * 7) % 60;
      return `<a class="card" href="#/p/${p.id}">${pic(p, `-${offPct(p)}%`)}<div class="meta" style="padding-top:8px">
        <span class="price">${money(bestP(p))}</span><div class="sub">${kfmt(p.sold)} ${t('sold')}</div><div class="bar"><b style="width:${pct}%"></b></div></div></a>`;
    }).join('')}</div></section>
  <section class="box" id="baskets"><div class="h"><h2>🧺 ${t('baskets')}</h2></div>
    ${D.baskets.map(b => `<a class="basket" href="#/b/${b.id}">${pic(b)}<div style="flex:1;min-width:0"><h3>${esc(nm(b))}</h3><p>${esc(S.lang === 'en' ? b.descEn : b.descAr)}</p>
      <span class="price">${money(bestP(b))}</span><span class="was num">${fmt(aloneP(b))}</span>
      <div class="sub"><span class="chip">👥 ${target(b)} ${t('families')}</span><span>${b.period === 'week' ? t('perWeek') : t('perMonth')}</span></div></div></a>`).join('')}</section>
  <div class="h" style="margin-top:14px"><h2>🔥 ${t('popular')}</h2></div>
  <div class="grid">${popular.map(p => card(p)).join('')}</div>`;
}

function listing(cat) {
  catTabs(cat);
  const ps = cat === 'all' ? D.products : D.products.filter(p => p.cat === cat);
  const c = D.cats.find(x => x.id === cat);
  return `<div class="h"><h2>${esc(c ? nm(c) : '')}</h2></div><div class="grid">${ps.map(p => card(p)).join('')}</div>`;
}

function search(q) {
  catTabs('');
  const k = q.trim().toLowerCase();
  const ps = D.products.filter(p => (p.ar + ' ' + p.en).toLowerCase().includes(k) || nm(D.cats.find(c => c.id === p.cat)).toLowerCase().includes(k));
  return `<div class="h"><h2>${esc(t('searchRes', q))}</h2></div>` +
    (ps.length ? `<div class="grid">${ps.map(p => card(p)).join('')}</div>` : `<div class="empty"><div>🔍</div>${t('noRes')}</div>`);
}

function product(kind, id, sharedGroup) {
  const it = item(kind, id); if (!it) return notFound();
  catTabs(kind === 'p' ? it.cat : '');
  const groups = openGroups(kind, it);
  if (sharedGroup) groups.unshift(sharedGroup);
  const tg = target(it), unit = kind === 'b' ? t('families') : t('people');
  const desc = kind === 'b' ? `<p class="how">${esc(S.lang === 'en' ? it.descEn : it.descAr)}</p>` : '';
  document.body.classList.add('has-buybar');
  return `<div class="pp"><div class="gal">${pic(it)}</div><div>
    <div class="strip">⚡ <span>${offPct(it)}% ${t('off')}</span><span class="price">${money(bestP(it))}</span>
      ${it.sold ? `<span class="sold">${fmt(it.sold)} ${t('sold')}</span>` : ''}</div>
    <div class="pbody">
      <div class="okline">✅ ${t('codLine')} · ${t('refund')}</div>
      <h1>${esc(nm(it))}</h1>${desc}
      <div class="sub">${it.rating ? `<span>⭐ ${it.rating}</span>` : ''}${it.merchants ? `<span class="chip o">🏪 ${it.merchants} ${t('merchants')}</span>` : ''}
        <span class="chip g">👥 ${t('joinedToday', 50 + (+String(it.id).replace(/\D/g, '') * 37) % 400)}</span></div>
    </div>
    <section class="box"><div class="h"><h2>📉 ${t('tiersT')}</h2></div>
      <div class="tiers">${it.tiers.map(([c, v], i) => `<div class="tier${i === it.tiers.length - 1 ? ' best' : ''}"><small>${i === 0 ? t('tierAlone') : (kind === 'b' ? `${c} ${unit}` : t('tierN', c))}</small><b class="num">${fmt(v)}</b><small>${t('cur')}</small></div>`).join('')}</div>
      <p class="how">${t('howTxt')}</p></section>
    <section class="box"><div class="h"><h2>👥 ${t('openGroups', groups.length)}</h2></div>
      ${groups.map(g => `<div class="grp">${avatars(g.names, tg - g.have)}<div class="who"><b>${esc(mask(g.names[0]))}</b> · ${esc(g.city)}
        <small>${t('need', tg - g.have)} · ${clock(g.end)}</small></div>
        <button class="btn sm" data-join="${g.gid}">${t('joinNow')}</button></div>`).join('')}
    </section></div></div>
  <div class="buybar"><div class="wrap">
    <button class="alone" data-alone><b class="num">${fmt(aloneP(it))}</b><small>${t('buyAlone')}</small></button>
    <button class="group" data-start><b class="num">${fmt(bestP(it))} ${t('cur')}</b><small>${t('startGroup')} · ${tg} ${unit}</small></button>
  </div></div>`;
}

function groupSheet(kind, it, g, started) {
  const n = groupCount(g), tg = target(it);
  const url = `${location.origin}${location.pathname}#/j/${kind}/${it.id}/${encodeURIComponent(g.gid)}/${n}/${g.end}`;
  const wa = 'https://wa.me/?text=' + encodeURIComponent(t('waMsg', nm(it), moneyTxt(bestP(it)), url));
  sheet(`<div class="big-emoji">${n >= tg ? '🎉' : '👥'}</div><h3 class="center">${started ? t('groupStarted') : t('groupJoined')}</h3>
    <p class="center sub" style="justify-content:center">${t('groupProg', n, tg)} · ${clock(g.end)}</p>
    <div class="bar" style="height:8px;margin:10px 0"><b style="width:${n / tg * 100}%"></b></div>
    <div class="tot"><span>${t('nowPrice')}</span><b class="price">${money(priceAt(it, n))}</b></div>
    <div class="tot"><span>${t('bestPrice')}</span><b>${money(bestP(it))}</b></div>
    <p class="how">${t('shareTxt')}</p>
    <div class="share"><a class="btn wa" href="${wa}" target="_blank" rel="noopener">💬 ${t('shareWa')}</a><button class="btn ghost" data-copy="${esc(url)}">🔗 ${t('copy')}</button></div>
    <div class="share"><a class="btn" href="#/cart">${t('toCart')}</a><button class="btn ghost" data-close>${t('keep')}</button></div>`);
}

function cart() {
  catTabs('');
  if (!S.cart.length) return `<div class="box empty"><div>🛒</div><p>${t('cartEmpty')}</p><br><a class="btn" href="#/">${t('shop')}</a></div>`;
  let sub = 0, full = 0;
  const rows = S.cart.map((c, i) => {
    const it = item(c.kind, c.id); if (!it) return '';
    const p = linePrice(c); sub += p * c.qty; full += aloneP(it) * c.qty;
    const g = c.gid && S.groups.find(x => x.gid === c.gid);
    return `<div><a href="${link(c.kind, it)}">${pic(it)}</a><div class="grow"><h3>${esc(nm(it))}</h3>
      <div class="sub">${c.mode === 'group' ? `<span class="chip">👥 ${t('modeGroup')}</span>${g ? `<span>${t('groupProg', groupCount(g), target(it))}</span>` : ''}` : `<span>${t('modeAlone')}</span>`}</div>
      <span class="price">${money(p)}</span></div>
      <div class="qty"><button data-q="${i}" data-d="-1">−</button><span>${c.qty}</span><button data-q="${i}" data-d="1">+</button></div></div>`;
  }).join('');
  return `<section class="box"><div class="h"><h2>${t('cartT')}</h2></div><div class="list">${rows}</div></section>
  <section class="box"><div class="tot"><span>${t('sub')}</span><b>${money(sub)}</b></div>
    <div class="tot"><span>${t('delivery')}</span><b style="color:var(--green)">${t('free')}</b></div>
    ${full > sub ? `<div class="tot" style="color:var(--green)"><span>${t('saved')}</span><b>${money(full - sub)}</b></div>` : ''}
    <div class="tot big"><span>${t('total')}</span><b>${money(sub)}</b></div><br>
    <a class="btn wide" href="#/checkout">${t('checkout')}</a></section>`;
}

function checkout() {
  catTabs('');
  if (!S.cart.length) return cart();
  const p = S.profile;
  return `<form class="box" id="coForm"><div class="h"><h2>${t('checkout')}</h2></div>
    <label>${t('name')}</label><input class="in" name="name" required value="${esc(p.name || '')}">
    <label>${t('phone')}</label><input class="in num" name="phone" type="tel" inputmode="tel" required placeholder="07xx xxx xxxx" value="${esc(p.phone || '')}" style="text-align:start">
    <label>${t('gov')}</label><select class="in" name="gov">${GOVS[S.lang].map((g, i) => `<option value="${i}"${+p.gov === i ? ' selected' : ''}>${g}</option>`).join('')}</select>
    <label>${t('addr')}</label><input class="in" name="addr" required value="${esc(p.addr || '')}">
    <label>${t('note')}</label><textarea class="in" name="note" rows="2"></textarea><br><br>
    <button class="btn wide" type="submit">${t('place')}</button></form>`;
}

function groupsPage() {
  catTabs('');
  if (!S.groups.length) return `<div class="box empty"><div>👥</div><p>${t('groupsEmpty')}</p><br><a class="btn" href="#/">${t('shop')}</a></div>`;
  return `<section class="box"><div class="h"><h2>${t('groupsT')}</h2></div><div class="list">${[...S.groups].reverse().map(g => {
    const it = item(g.kind, g.pid); if (!it) return '';
    const n = groupCount(g), tg = target(it), done = n >= tg, over = Date.now() > g.end;
    return `<div><a href="${link(g.kind, it)}">${pic(it)}</a><div class="grow"><h3>${esc(nm(it))}</h3>
      <div class="sub"><span class="chip${done ? ' g' : ''}">${done ? t('complete') : over ? t('expired') : t('running')}</span><span>${t('groupProg', n, tg)}</span>${!done && !over ? clock(g.end) : ''}</div>
      <div class="bar"><b style="width:${n / tg * 100}%"></b></div><span class="price">${money(priceAt(it, n))}</span></div>
      ${!done && !over ? `<button class="btn sm" data-invite="${esc(g.gid)}">${t('invite')}</button>` : ''}</div>`;
  }).join('')}</div></section>`;
}

function cats(sel = 'grocery') {
  catTabs('');
  return `<div class="side"><nav>${D.cats.filter(c => c.id !== 'all').map(c => `<a href="#/cats/${c.id}" class="${c.id === sel ? 'on' : ''}">${esc(nm(c))}</a>`).join('')}</nav>
    <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(140px,1fr))">${D.products.filter(p => p.cat === sel).map(p => card(p)).join('')}</div></div>`;
}

function me() {
  catTabs('');
  const orders = [...S.orders].reverse();
  return `<section class="box"><div class="h"><h2>${t('meT')}${S.profile.name ? ' — ' + esc(S.profile.name) : ''}</h2>
      <button class="btn ghost sm" data-lang>${t('lang')}: ${S.lang === 'ar' ? 'English' : 'العربية'}</button></div>
    <div class="quick"><a href="#/groups"><span>👥</span>${t('navGroups')}</a><a href="#/cart"><span>🛒</span>${t('navCart')}</a>
      <a href="#/about"><span>ℹ️</span>${t('about')}</a><a href="#/merchant"><span>🏪</span>${t('merchant')}</a></div></section>
  <section class="box"><div class="h"><h2>📦 ${t('orders')}</h2></div>${orders.length ? `<div class="list">${orders.map(o => `<div><div class="grow">
      <h3>${t('order')} #${o.no} · ${new Date(o.at).toLocaleDateString(S.lang === 'ar' ? 'ar-IQ' : 'en-GB')}</h3>
      <div class="sub"><span class="chip o">${t('status')}</span><span>${o.items.length} × </span></div></div><span class="price">${money(o.total)}</span></div>`).join('')}</div>`
    : `<p class="empty" style="padding:16px">${t('noOrders')}</p>`}</section>`;
}

function about() {
  catTabs('');
  return `<section class="hero"><div class="ppl">🤝</div><div><h1>${t('heroT')}</h1><p>${t('heroP')}</p></div></section>
  <section class="box vision"><div class="h"><h2>${t('how')}</h2></div><ol style="margin:0 18px">${t('howSteps').map(s => `<li style="margin:6px 0">${s}</li>`).join('')}</ol></section>
  <section class="box vision"><div class="h"><h2>${t('vision')}</h2></div>${t('aboutHtml')}<ul>${t('goals').map(g => `<li>${g}</li>`).join('')}</ul></section>`;
}

function merchant() {
  catTabs('');
  return `<form class="box" id="mForm"><div class="h"><h2>🏪 ${t('merchant')}</h2></div>
    <p class="how">${S.lang === 'ar' ? 'اعرض منتجاتك لآلاف العائلات، وتنافس على الطلبات الجماعية بدون مصاريف إعلانات.' : 'Reach thousands of families and compete for pooled orders without ad spend.'}</p>
    <label>${t('mName')}</label><input class="in" name="shop" required>
    <label>${t('phone')}</label><input class="in num" name="phone" type="tel" required style="text-align:start">
    <label>${t('mCity')}</label><select class="in" name="gov">${GOVS[S.lang].map((g, i) => `<option value="${i}">${g}</option>`).join('')}</select>
    <label>${t('mWhat')}</label><textarea class="in" name="what" rows="3"></textarea><br><br>
    <button class="btn wide">${t('mSend')}</button></form>`;
}

const notFound = () => `<div class="box empty"><div>🤷</div><a class="btn" href="#/">${t('navHome')}</a></div>`;

/* ---------------- router ---------------- */
let cur = {};
function route() {
  const h = decodeURIComponent(location.hash.slice(1) || '/');
  const [, a = '', b = '', c, d, e] = h.split('/');
  document.body.classList.remove('has-buybar'); $('#toast').hidden = true;
  closeSheet();
  cur = { a, b };
  let html, tab = a || 'home';
  switch (a) {
    case '': html = home(); break;
    case 'c': html = b && b !== 'all' ? listing(b) : listing('all'); tab = 'home'; break;
    case 's': html = search(b); tab = 'home'; break;
    case 'p': html = product('p', b); tab = 'home'; break;
    case 'b': html = product('b', b); tab = 'home'; break;
    case 'j': { // shared group link: /j/kind/id/gid/count/end
      const it = item(b, c);
      if (!it) { html = notFound(); break; }
      cur = { a: b, b: c };
      const sg = { gid: d, have: Math.min(target(it) - 1, Math.max(1, +e || 1)), names: [NAMES[S.lang][0]], city: '', end: +h.split('/')[6] || Date.now() + 6 * HOUR, shared: true };
      html = `<section class="box" style="background:var(--red-l)"><b>🎁 ${t('shared')}</b><p class="how">${t('sharedP')}</p></section>` + product(b, c, sg);
      cur.shared = sg; tab = 'home'; break;
    }
    case 'cats': html = cats(b || 'grocery'); break;
    case 'groups': html = groupsPage(); break;
    case 'cart': html = cart(); break;
    case 'checkout': html = checkout(); tab = 'cart'; break;
    case 'me': html = me(); break;
    case 'about': html = about(); tab = 'me'; break;
    case 'merchant': html = merchant(); tab = 'me'; break;
    default: html = notFound();
  }
  app.innerHTML = html;
  document.querySelectorAll('#bottomNav a').forEach(x => x.classList.toggle('on', x.dataset.r === tab));
  if (a !== 's') $('#q').value = '';
  scrollTo(0, 0); tick();
}

/* ---------------- actions ---------------- */
function curItem() { const kind = cur.a === 'b' ? 'b' : 'p'; return [kind, item(kind, cur.b)]; }
function startGroup(join) {
  const [kind, it] = curItem(); if (!it) return;
  let g;
  if (join) {
    g = S.groups.find(x => x.gid === join.gid);
    if (!g) { g = { gid: join.gid, kind, pid: it.id, base: join.have + 1, created: Date.now(), end: join.end }; S.groups.push(g); }
  } else {
    g = { gid: `${kind}${it.id}-${Date.now().toString(36)}`, kind, pid: it.id, base: 1, created: Date.now(), end: Date.now() + 24 * HOUR };
    S.groups.push(g);
  }
  addToCart(kind, it.id, 'group', g.gid);
  groupSheet(kind, it, g, !join);
}

document.addEventListener('click', e => {
  const sc = e.target.closest('[data-scroll]');
  if (sc) { e.preventDefault(); const go = () => document.getElementById(sc.dataset.scroll)?.scrollIntoView({ behavior: 'smooth' }); cur.a === '' ? go() : (location.hash = '#/', setTimeout(go, 50)); return; }
  const el = e.target.closest('[data-alone],[data-start],[data-join],[data-close],[data-copy],[data-q],[data-lang],[data-invite]');
  if (!el) return;
  const ds = el.dataset;
  if ('alone' in ds) { const [kind, it] = curItem(); addToCart(kind, it.id, 'alone'); toast(t('addedAlone')); }
  else if ('start' in ds) startGroup();
  else if ('join' in ds) {
    const [kind, it] = curItem();
    const g = (cur.shared && cur.shared.gid === ds.join) ? cur.shared : openGroups(kind, it).find(x => x.gid === ds.join);
    if (g) startGroup(g);
  }
  else if ('close' in ds) closeSheet();
  else if ('copy' in ds) { (navigator.clipboard ? navigator.clipboard.writeText(ds.copy) : Promise.reject()).then(() => toast(t('copied')), () => prompt('', ds.copy)); }
  else if ('q' in ds) {
    const c = S.cart[+ds.q]; c.qty += +ds.d;
    if (c.qty <= 0) S.cart.splice(+ds.q, 1);
    save(); badge(); route();
  }
  else if ('lang' in ds) setLang(S.lang === 'ar' ? 'en' : 'ar');
  else if ('invite' in ds) {
    const g = S.groups.find(x => x.gid === ds.invite), it = g && item(g.kind, g.pid);
    if (it) { cur = { a: g.kind, b: String(it.id) }; groupSheet(g.kind, it, g, true); }
  }
});

document.addEventListener('submit', e => {
  const f = e.target; e.preventDefault();
  const v = Object.fromEntries(new FormData(f));
  if (f.id === 'coForm') {
    const phone = v.phone.replace(/[\s-]/g, '').replace(/^\+?964/, '0');
    if (!/^07\d{9}$/.test(phone)) return toast(t('phoneBad'));
    if (!v.name.trim() || !v.addr.trim()) return toast(t('fill'));
    S.profile = { name: v.name.trim(), phone, gov: v.gov, addr: v.addr.trim() };
    const items = S.cart.map(c => ({ ...c, price: linePrice(c) }));
    const total = items.reduce((a, c) => a + c.price * c.qty, 0);
    // TODO backend: POST the order here (Firestore / API). Kept locally for now.
    S.orders.push({ no: 1000 + S.orders.length + 1, at: Date.now(), items, total, note: v.note || '' });
    S.cart = []; save(); badge();
    location.hash = '#/me';
    sheet(`<div class="big-emoji">✅</div><h3 class="center">${t('orderOk')}</h3><p class="how center">${t('orderOkP')}</p><br><button class="btn wide" data-close>${t('close')}</button>`);
  } else if (f.id === 'mForm') {
    // TODO backend: send merchant sign-up request.
    f.reset(); toast(t('mOk'));
  }
});

$('#searchForm').addEventListener('submit', e => {
  e.preventDefault();
  const q = $('#q').value.trim(); if (q) location.hash = '#/s/' + encodeURIComponent(q);
  $('#q').blur();
});

function setLang(l) {
  S.lang = l; save();
  document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  document.title = l === 'ar' ? 'لمّة — الشراء الجماعي في العراق' : 'Lamma — group buying in Iraq';
  document.querySelectorAll('[data-t]').forEach(el => el.textContent = t(el.dataset.t));
  document.querySelectorAll('[data-ph]').forEach(el => el.placeholder = t(el.dataset.ph));
  $('#langBtn').textContent = l === 'ar' ? 'EN' : 'ع';
  route();
}
$('#langBtn').onclick = () => setLang(S.lang === 'ar' ? 'en' : 'ar');

addEventListener('hashchange', route);
badge();
setLang(S.lang);
})();

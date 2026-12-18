/* Lamma — wholesale volume deals for everyone (no framework, no build step).
   The model: a dealer posts an offer with price tiers by TOTAL units sold, e.g. 4,000 each at 50 sold,
   3,000 each at 100 sold. Anyone books any quantity; all bookings add up; when the offer closes everyone
   pays the price of the tier the total reached. Or skip the wait and buy now at the normal (retail) price.
   Hash routes: #/  #/c/:cat  #/s/:query  #/p/:id[/:offer]  #/b/:id[/:offer]
                #/cats[/:cat]  #/res  #/cart  #/checkout  #/me  #/about  #/merchant
   Until a backend exists, other buyers' bookings are simulated and the visitor's data stays in localStorage. */
(() => {
'use strict';
const D = window.LAMMA, $ = s => document.querySelector(s), app = $('#app');
const MIN = 60e3, HOUR = 60 * MIN, DAY = 24 * HOUR, PERIOD = 3 * DAY;

/* ---------------- state ---------------- */
const KEY = 'lamma.v2';
const S = Object.assign({ lang: 'ar', cart: [], orders: [], profile: {}, palm: null, user: null }, safeJSON(localStorage.getItem(KEY)));
/* Lamma palm (rewards): purchases earn water drops; watering grows the palm; ripe dates = a discount coupon. */
/* Sign-in. Paste a Google OAuth web client ID here to switch Google sign-in from demo to real
   (Google Cloud Console → APIs & Services → Credentials; authorised JavaScript origin: https://xferidx.github.io).
   WhatsApp codes need a server (WhatsApp Business Cloud API); until AUTH.otpApi is set, codes are shown in the page. */
const AUTH = { googleClientId: '', otpApi: '' };
const PALM = { perIQD: 1000, need: 100, sip: 5, daily: 5, welcome: 30, coupon: 5000, min: 25000 };
S.palm = Object.assign({ drops: PALM.welcome, grown: 0, harvests: 0, daily: '', coupons: [] }, S.palm || {});
function safeJSON(t) { try { return JSON.parse(t) || {}; } catch (_) { return {}; } }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };
try { localStorage.removeItem('lamma.v1'); } catch (_) {} // old group-buy demo data

/* ---------------- text ---------------- */
const T = {
  ar: {
    brand: 'لمّة', searchPh: 'ابحث عن منتج…', navHome: 'الرئيسية', navCats: 'الأقسام', navRes: 'حجوزاتي', navCart: 'السلة', navMe: 'حسابي',
    cur: 'د.ع', cod: 'الدفع عند الاستلام', returns: 'إرجاع مضمون', deliver: 'توصيل لكل المحافظات',
    freeDel: 'توصيل مجاني', endsIn: 'ينتهي خلال', firstOrder: 'خصم 10% على أول طلب', firstSub: 'لأول 3 طلبات',
    heroT: 'سعر الجملة… للجميع', heroP: 'التاجر يحدد السعر حسب الكمية المباعة: كلما زادت المبيعات نزل السعر للكل. احجز حصتك، أو اشترِ فوراً.', how: 'كيف تعمل لمّة؟',
    qDeals: 'عروض الجملة', qEnding: 'تنتهي قريباً', qBasket: 'سلال العائلة', qFresh: 'خضار وفواكه', qSolar: 'طاقة شمسية', qMerchant: 'انضم كتاجر', qRes: 'حجوزاتي', qTrack: 'طلباتي', qPalm: 'نخلة لمّة',
    ending: 'عروض قاربت على الاكتمال', baskets: 'سلال العائلة الأسبوعية والشهرية', popular: 'كل عروض الجملة', demo: 'نسخة تجريبية — المنتجات والأسعار والتجار والحجوزات أمثلة للعرض فقط.',
    sold: 'بيعت', off: 'أرخص من المفرد', dealersN: n => `${n} ${n > 2 ? 'تجار' : 'تاجر'} يتنافسون على السعر`,
    buyNow: 'اشترِ الآن', buyNowSub: 'سعر المفرد · توصيل فوري', reserve: 'احجز بسعر الجملة', reserveFrom: p => `احجز بالجملة · من ${p}`, book: 'احجز',
    nowBox: 'لا تريد الانتظار؟', nowBoxP: 'اشترِ الآن بسعر المفرد ويوصلك الطلب خلال 24–48 ساعة.',
    offersT: 'عروض الجملة من التجار', offersP: 'كل تاجر يحدد سعره حسب الكمية الكلية المباعة. احجز الكمية اللي تحتاجها — حجوزات الكل تنجمع، وكل ما زادت نزل السعر للجميع.',
    best: 'أفضل سعر', atQty: (q, u) => `عند ${q} ${u}`,
    booked: (n, top, u) => `تم حجز <b>${n}</b> من ${top} ${u}`, toNext: (n, u, p) => `ينقص ${n} ${u} ليصير السعر ${p}`, startsAt: (n, u) => `يتفعّل سعر الجملة عند ${n} ${u}`,
    full: p => `اكتمل العرض ✓ السعر النهائي ${p}`, active: p => `سعر الجملة مفعّل: ${p}`,
    rules: ['احجز الآن بدون أي دفع مسبق.', 'عند انتهاء الوقت تدفع سعر الشريحة اللي وصلتها الكمية الكلية.', 'إذا ما وصلت الكمية للحد الأدنى يُلغى الحجز مجاناً — أو اشترِ فوراً بسعر المفرد.'],
    qty: 'الكمية', priceNow: 'سعرك الآن', priceIf: (q, u) => `إذا وصلت ${q} ${u}`, notYet: 'لم يتفعّل بعد', estTotal: 'المجموع التقديري',
    addRes: 'أضف الحجز إلى السلة', addedNow: 'أُضيف إلى السلة بسعر المفرد', addedRes: 'أُضيف الحجز إلى السلة',
    share: 'شارك العرض حتى يكتمل أسرع', shareWa: 'واتساب', copy: 'نسخ الرابط', copied: 'تم نسخ الرابط',
    waMsg: (name, dealer, tiers, link) => `عرض جملة على لمّة: ${name} من ${dealer}\n${tiers}\nاحجز حصتك حتى ننزّل السعر سوية 👇\n${link}`,
    cartT: 'سلة المشتريات', cartEmpty: 'سلتك فارغة', shop: 'تسوّق الآن', typeNow: 'شراء فوري', typeRes: 'حجز جملة',
    estimate: 'سعر تقديري — يتحدد عند انتهاء العرض', sub: 'المجموع', delivery: 'التوصيل', free: 'مجاني', total: 'الإجمالي', saved: 'وفّرت مقارنة بالمفرد',
    checkout: 'إتمام الطلب', name: 'الاسم', phone: 'رقم الهاتف', gov: 'المحافظة', addr: 'العنوان بالتفصيل', note: 'ملاحظة (اختياري)',
    place: 'تأكيد الطلب — الدفع عند الاستلام', phoneBad: 'اكتب رقم هاتف عراقي صحيح (07xxxxxxxxx)', fill: 'أكمل الاسم والعنوان',
    loginT: 'سجّل دخولك', loginP: 'حتى تتابع حجوزاتك وطلباتك ونقاط نخلتك من أي جهاز.', loginNeed: 'سجّل دخولك حتى تكمل الطلب',
    google: 'المتابعة باستخدام Google', or: 'أو برقم الهاتف', phoneLbl: 'رقم الهاتف (واتساب)', sendWa: 'أرسل الرمز عبر واتساب',
    codeSent: p => `أرسلنا رمزاً من 6 أرقام إلى واتساب على الرقم ${p}`, codeLbl: 'رمز التحقق', verify: 'تأكيد الرمز', changeNum: 'تغيير الرقم',
    resendIn: s => `إعادة الإرسال بعد ${s} ثانية`, resend: 'أعد إرسال الرمز', badCode: 'الرمز غير صحيح', tooMany: 'محاولات كثيرة — اطلب رمزاً جديداً',
    sendLimit: 'وصلت الحد الأعلى للإرسال، حاول بعد قليل', welcome: n => `أهلاً ${n} 👋`, logout: 'تسجيل الخروج', loginBtn: 'تسجيل الدخول',
    via: m => m === 'google' ? 'عبر Google' : 'عبر واتساب', guest: 'زائر',
    waDemo: 'رسالة تجريبية — في النسخة الحقيقية تصلك على واتساب', waText: c => `رمز التحقق الخاص بك في لمّة هو ${c}. لا تشارك هذا الرمز مع أي أحد.`,
    gDemoT: 'Google (نسخة تجريبية)', gDemoP: 'في النسخة الحقيقية تفتح نافذة حسابات Google. هنا اكتب اسمك وبريدك للتجربة.', email: 'البريد الإلكتروني', cont: 'متابعة',
    terms: 'بتسجيل دخولك توافق على شروط الاستخدام وسياسة الخصوصية.',
    palmT: 'نخلة لمّة', palmP: 'كل 1,000 د.ع تشتري بيها = قطرة مي. اسقِ نخلتك، ولما يستوي التمر تحصد كوبون خصم.',
    drops: n => `${n} قطرة`, water: n => `اسقِ (${n} قطرات)`, harvest: 'احصد التمر 🌴', grownP: p => `نمو النخلة ${p}%`,
    toHarvest: n => `باقي ${n} قطرة وتحصد كوبون ${fmt(PALM.coupon)} د.ع`, ripe: 'التمر استوى! احصده واربح كوبون خصم',
    noDrops: 'ما عندك مي كافي — اشترِ أو خذ هدية اليوم', daily: 'هدية اليوم: +5 قطرات', dailyDone: 'أخذت هدية اليوم ✓ ارجع باچر',
    stages: ['فسيلة صغيرة', 'نخلة شابة', 'نخلة كبيرة', 'طلع التمر', 'التمر استوى'],
    won: 'مبروك! ربحت كوبون خصم', couponTxt: (a, m) => `خصم ${fmt(a)} د.ع على طلب بقيمة ${fmt(m)} د.ع أو أكثر`, myCoupons: 'كوبوناتي', used: 'مستخدم', ready: 'جاهز',
    earnT: 'كيف تجمع المي؟', earn: ['كل 1,000 د.ع من مشترياتك (فوري أو جملة) = قطرة.', 'هدية يومية: 5 قطرات كل يوم تفتح النخلة.', 'هدية ترحيب: 30 قطرة لأول مرة.'],
    couponLine: 'كوبون نخلة لمّة', earned: n => `ربحت ${n} قطرة مي لنخلتك 🌴`, palmBar: (p, d) => `🌴 نخلتك ${p}% · عندك ${d} قطرة — اسقِها`,
    close: 'إغلاق', orderOk: 'تم استلام طلبك!', orderOkP: 'المشتريات الفورية تُجهّز الآن. حجوزات الجملة تُجهّز عند انتهاء العرض بالسعر النهائي، وتتابعها من «حجوزاتي».',
    resT: 'حجوزاتي', resEmpty: 'ما عندك حجوزات جملة بعد', resP: 'تابع وصول الكمية الكلية — السعر ينزل كلما زادت الحجوزات.',
    stDone: 'اكتمل ✓', stActive: 'السعر مفعّل', stWait: 'بانتظار الكمية', stFailed: 'لم يكتمل — أُلغي بدون دفع', yourQty: (q, u) => `حجزك: ${q} ${u}`,
    catsT: 'الأقسام', searchRes: q => `نتائج البحث عن "${q}"`, noRes: 'لا توجد نتائج',
    meT: 'حسابي', orders: 'طلباتي', noOrders: 'لا توجد طلبات بعد', lang: 'اللغة', about: 'عن لمّة', merchant: 'انضم كتاجر',
    order: 'طلب', status: 'قيد التأكيد', perWeek: 'أسبوعياً', perMonth: 'شهرياً',
    mIntro: 'اعرض بضاعتك بسعر الجملة لآلاف الزبائن: حدد شرائح السعر حسب الكمية، ولمّة تجمع لك الطلبات.',
    mName: 'اسم المحل / الشركة', mCity: 'المدينة', mWhat: 'ماذا تبيع؟', mOffer: 'عرضك (اختياري)', mOfferPh: 'مثال: 4,000 للقطعة عند بيع 50 — 3,000 عند بيع 100', mSend: 'إرسال الطلب', mOk: 'وصل طلبك، سنتواصل معك قريباً.',
    vision: 'رؤية لمّة', aboutHtml: `
      <p>لمّة منصة تجارة جماعية تهدف إلى تغيير طريقة شراء المستهلكين وطريقة تنافس التجار في السوق العراقي.</p>
      <p>نجمع الطلبات الفردية ونحوّلها إلى قوة شرائية جماعية، من خلال عروض يطرحها التجار لفترة زمنية محددة أو بكمية محددة، فيتنافس التجار على جذب الطلبات ويستفيد المستهلك من أسعار أكثر تنافسية.</p>
      <p>لمّة ليست متجراً إلكترونياً تقليدياً: لا نملك مخازن ولا أسطول توصيل، بل منصة تقنية تربط التجار بالمستهلكين وتستفيد من البنية التجارية وشركات التوصيل الموجودة.</p>`,
    howSteps: ['التاجر يطرح عرض جملة: مثلاً 4,000 للقطعة عند بيع 50، و3,000 عند بيع 100، لمدة محددة.', 'تحجز الكمية اللي تحتاجها بدون دفع — حجوزات كل الزبائن تنجمع في عداد واحد.', 'عند انتهاء الوقت يدفع الكل سعر الشريحة اللي وصلتها الكمية الكلية.', 'التاجر يجهّز الطلبات وشركة التوصيل توصلها، وتدفع عند الاستلام. وإذا تحتاجه فوراً، اشترِ بسعر المفرد.'],
    goals: ['خفض الأسعار: منافسة حقيقية بين التجار على أفضل سعر للمستهلك.', 'تجميع الطلبات لزيادة القوة الشرائية.', 'تمكين التجار: قناة بيع جديدة توسّع قاعدة الزبائن.', 'سلال أسبوعية وشهرية للمواد الغذائية والاحتياجات المنزلية.', 'الانطلاق من العراق والتوسع إلى المنطقة.']
  },
  en: {
    brand: 'Lamma', searchPh: 'Search products…', navHome: 'Home', navCats: 'Categories', navRes: 'Bookings', navCart: 'Cart', navMe: 'You',
    cur: 'IQD', cod: 'Cash on delivery', returns: 'Easy returns', deliver: 'Delivery to all provinces',
    freeDel: 'Free delivery', endsIn: 'Ends in', firstOrder: '10% off your first order', firstSub: 'On first 3 orders',
    heroT: 'Wholesale prices for everyone', heroP: 'Dealers price by total units sold: the more everyone buys, the lower the price for all. Book your share, or buy now.', how: 'How Lamma works',
    qDeals: 'Wholesale deals', qEnding: 'Ending soon', qBasket: 'Family baskets', qFresh: 'Fruit & veg', qSolar: 'Solar', qMerchant: 'Sell on Lamma', qRes: 'Bookings', qTrack: 'My orders', qPalm: 'Lamma palm',
    ending: 'Deals close to the next price', baskets: 'Weekly & monthly family baskets', popular: 'All wholesale deals', demo: 'Demo version — products, prices, dealers and bookings are samples.',
    sold: 'sold', off: 'below retail', dealersN: n => `${n} dealers competing on price`,
    buyNow: 'Buy now', buyNowSub: 'Retail price · fast delivery', reserve: 'Book at wholesale price', reserveFrom: p => `Book wholesale · from ${p}`, book: 'Book',
    nowBox: 'Don’t want to wait?', nowBoxP: 'Buy now at the retail price, delivered in 24–48 hours.',
    offersT: 'Dealers’ wholesale offers', offersP: 'Each dealer prices by total units sold. Book the quantity you need — everyone’s bookings add up, and the price drops for all as the total grows.',
    best: 'Best price', atQty: (q, u) => `at ${q} ${u}`,
    booked: (n, top, u) => `<b>${n}</b> of ${top} ${u} booked`, toNext: (n, u, p) => `${n} ${u} more for ${p}`, startsAt: (n, u) => `Wholesale price starts at ${n} ${u}`,
    full: p => `Offer complete ✓ final price ${p}`, active: p => `Wholesale price active: ${p}`,
    rules: ['Book now, nothing to pay upfront.', 'When time is up you pay the price of the tier the total reached.', 'If the minimum is not reached the booking is cancelled free — or buy now at retail.'],
    qty: 'Quantity', priceNow: 'Your price now', priceIf: (q, u) => `If it reaches ${q} ${u}`, notYet: 'Not active yet', estTotal: 'Estimated total',
    addRes: 'Add booking to cart', addedNow: 'Added to cart at the retail price', addedRes: 'Booking added to cart',
    share: 'Share the offer so it fills faster', shareWa: 'WhatsApp', copy: 'Copy link', copied: 'Link copied',
    waMsg: (name, dealer, tiers, link) => `Wholesale deal on Lamma: ${name} from ${dealer}\n${tiers}\nBook your share so the price drops 👇\n${link}`,
    cartT: 'Cart', cartEmpty: 'Your cart is empty', shop: 'Shop now', typeNow: 'Buy now', typeRes: 'Wholesale booking',
    estimate: 'Estimated — final when the offer closes', sub: 'Subtotal', delivery: 'Delivery', free: 'Free', total: 'Total', saved: 'You save vs retail',
    checkout: 'Checkout', name: 'Name', phone: 'Phone number', gov: 'Province', addr: 'Full address', note: 'Note (optional)',
    place: 'Place order — cash on delivery', phoneBad: 'Enter a valid Iraqi phone number (07xxxxxxxxx)', fill: 'Please fill in name and address',
    loginT: 'Sign in', loginP: 'Follow your bookings, orders and palm points from any device.', loginNeed: 'Sign in to complete your order',
    google: 'Continue with Google', or: 'or with your phone', phoneLbl: 'Phone number (WhatsApp)', sendWa: 'Send code on WhatsApp',
    codeSent: p => `We sent a 6-digit code to WhatsApp on ${p}`, codeLbl: 'Verification code', verify: 'Verify code', changeNum: 'Change number',
    resendIn: s => `Resend in ${s} s`, resend: 'Resend code', badCode: 'Wrong code', tooMany: 'Too many tries — request a new code',
    sendLimit: 'Send limit reached, try again later', welcome: n => `Welcome ${n} 👋`, logout: 'Sign out', loginBtn: 'Sign in',
    via: m => m === 'google' ? 'with Google' : 'with WhatsApp', guest: 'Guest',
    waDemo: 'Demo message — in the real app it arrives on WhatsApp', waText: c => `Your Lamma verification code is ${c}. Do not share this code with anyone.`,
    gDemoT: 'Google (demo)', gDemoP: 'In the real app the Google account window opens. For the demo, type a name and email.', email: 'Email', cont: 'Continue',
    terms: 'By signing in you agree to the terms of use and privacy policy.',
    palmT: 'Lamma palm', palmP: 'Every 1,000 IQD you spend = one water drop. Water your palm; when the dates ripen, harvest a discount coupon.',
    drops: n => `${n} drops`, water: n => `Water (${n} drops)`, harvest: 'Harvest dates 🌴', grownP: p => `Palm growth ${p}%`,
    toHarvest: n => `${n} more drops to harvest a ${fmt(PALM.coupon)} IQD coupon`, ripe: 'The dates are ripe! Harvest them to win a coupon',
    noDrops: 'Not enough water — shop, or take today’s gift', daily: 'Today’s gift: +5 drops', dailyDone: 'Gift taken ✓ come back tomorrow',
    stages: ['Seedling', 'Young palm', 'Tall palm', 'Dates forming', 'Dates ripe'],
    won: 'Congratulations! You won a coupon', couponTxt: (a, m) => `${fmt(a)} IQD off orders of ${fmt(m)} IQD or more`, myCoupons: 'My coupons', used: 'Used', ready: 'Ready',
    earnT: 'How to get water', earn: ['Every 1,000 IQD you spend (buy-now or wholesale) = one drop.', 'Daily gift: 5 drops each day you open the palm.', 'Welcome gift: 30 drops the first time.'],
    couponLine: 'Lamma palm coupon', earned: n => `You earned ${n} water drops for your palm 🌴`, palmBar: (p, d) => `🌴 Your palm ${p}% · ${d} drops to use`,
    close: 'Close', orderOk: 'Order received!', orderOkP: 'Buy-now items are being prepared. Wholesale bookings are prepared when the offer closes, at the final price — follow them in “Bookings”.',
    resT: 'My bookings', resEmpty: 'No wholesale bookings yet', resP: 'Follow the total — the price drops as bookings grow.',
    stDone: 'Complete ✓', stActive: 'Price active', stWait: 'Waiting for quantity', stFailed: 'Not reached — cancelled, nothing to pay', yourQty: (q, u) => `Your booking: ${q} ${u}`,
    catsT: 'Categories', searchRes: q => `Results for "${q}"`, noRes: 'No results',
    meT: 'You', orders: 'My orders', noOrders: 'No orders yet', lang: 'Language', about: 'About Lamma', merchant: 'Sell on Lamma',
    order: 'Order', status: 'Awaiting confirmation', perWeek: 'weekly', perMonth: 'monthly',
    mIntro: 'Sell at wholesale to thousands of customers: set price tiers by quantity and Lamma pools the orders for you.',
    mName: 'Shop / company name', mCity: 'City', mWhat: 'What do you sell?', mOffer: 'Your offer (optional)', mOfferPh: 'e.g. 4,000 each at 50 sold — 3,000 at 100 sold', mSend: 'Send request', mOk: 'Request received — we will contact you soon.',
    vision: 'Our vision', aboutHtml: `
      <p>Lamma is a group-commerce platform that changes how consumers buy and how merchants compete in the Iraqi market.</p>
      <p>We pool individual orders into collective buying power through offers merchants post for a set time or quantity, so merchants compete for orders and consumers get better prices.</p>
      <p>Lamma is not a traditional online store: no warehouses, no delivery fleet — a technology platform that connects merchants and consumers using the existing trade and delivery networks.</p>`,
    howSteps: ['A dealer posts a wholesale offer: e.g. 4,000 each at 50 sold, 3,000 each at 100 sold, for a set time.', 'You book the quantity you need, paying nothing — everyone’s bookings add up in one counter.', 'When time is up, everyone pays the price of the tier the total reached.', 'The dealer prepares the orders and a delivery company brings them; pay on delivery. Need it now? Buy at retail.'],
    goals: ['Lower prices through real competition between merchants.', 'Pool orders to increase buying power.', 'Empower merchants with a new sales channel.', 'Weekly and monthly baskets for groceries and household needs.', 'Start in Iraq and expand across the region.']
  }
};
const t = (k, ...a) => { const v = (T[S.lang] || T.ar)[k]; return typeof v === 'function' ? v(...a) : v ?? k; };
const GOVS = { ar: ['بغداد', 'البصرة', 'نينوى', 'أربيل', 'النجف', 'كربلاء', 'السليمانية', 'دهوك', 'الأنبار', 'بابل', 'ذي قار', 'ديالى', 'كركوك', 'صلاح الدين', 'واسط', 'القادسية', 'ميسان', 'المثنى'],
  en: ['Baghdad', 'Basra', 'Nineveh', 'Erbil', 'Najaf', 'Karbala', 'Sulaymaniyah', 'Duhok', 'Anbar', 'Babil', 'Dhi Qar', 'Diyala', 'Kirkuk', 'Salah al-Din', 'Wasit', 'Qadisiyah', 'Maysan', 'Muthanna'] };

/* ---------------- helpers ---------------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = n => Math.round(n).toLocaleString('en-US');
const money = n => `<span class="num">${fmt(n)}</span> <small>${t('cur')}</small>`;
const moneyTxt = n => `${fmt(n)} ${t('cur')}`;
const kfmt = n => n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'K' : String(n);
const nm = x => x[S.lang] || x.ar;
const unit = it => nm(D.units[it.u] || D.units.pc);
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const r250 = p => p >= 100000 ? Math.round(p / 5000) * 5000 : Math.round(p / 250) * 250;

const item = (kind, id) => kind === 'b' ? D.baskets.find(b => b.id === id) : D.products.find(p => p.id === +id);
const link = (kind, it, key) => `#/${kind}/${it.id}${key ? '/' + key : ''}`;
const idNum = it => +String(it.id).replace(/\D/g, '') + (String(it.id)[0] === 'b' ? 500 : 0);

/* ---------------- wholesale offers ----------------
   Each dealer listed on an item has one offer per 3-day window. The lead dealer's tiers come from data.js;
   the others are generated near them. Other buyers' bookings are simulated: they grow steadily through
   the window. The visitor's own placed bookings are added on top. */
function offers(kind, it) {
  const now = Date.now(), win = Math.floor(now / PERIOD);
  return it.dealers.map((d, k) => {
    const r = rng(idNum(it) * 7919 + k * 104729 + win * 31);
    const tiers = k === 0 ? it.w : it.w.map(([q, p], i) => [Math.max(5, Math.round(q * (0.7 + r() * 0.7) / 5) * 5), r250(p * (0.96 + r() * 0.08) - i)]);
    tiers.sort((a, b) => a[0] - b[0]);
    for (let i = 1; i < tiers.length; i++) if (tiers[i][1] >= tiers[i - 1][1]) tiers[i][1] = r250(tiers[i - 1][1] * 0.94);
    const top = tiers[tiers.length - 1][0];
    const start = win * PERIOD, end = start + PERIOD - k * 5 * HOUR - Math.floor(r() * 10) * HOUR;
    const b0 = top * (0.08 + r() * 0.3), b1 = top * (0.7 + r() * 0.55);
    const f = Math.min(1, (now - start) / (end - start));
    const key = `${kind}${it.id}-${k}`;
    const sim = Math.floor(b0 + (b1 - b0) * f);
    return { key, k, kind, it, dealer: D.dealers[d], tiers, top, end: end > now ? end : end + PERIOD, units: sim + mine(key) };
  }).sort((a, b) => a.tiers[a.tiers.length - 1][1] - b.tiers[b.tiers.length - 1][1]);
}
const offerByKey = key => { const m = /^([pb])(.+)-(\d+)$/.exec(key || ''); if (!m) return null; const it = item(m[1], m[2]); return it && offers(m[1], it).find(o => o.key === key); };
const mine = key => S.orders.reduce((a, o) => a + o.items.filter(i => i.type === 'w' && i.ok === key).reduce((b, i) => b + i.qty, 0), 0);
const reached = (o, units = o.units) => o.tiers.filter(([q]) => units >= q).pop() || null;
const nextTier = (o, units = o.units) => o.tiers.find(([q]) => units < q) || null;
const bestW = it => Math.min(...offers('x', it).map(o => o.tiers[o.tiers.length - 1][1]));
const offPct = it => Math.round((1 - bestW(it) / it.retail) * 100);

function pic(it, tag) {
  const inner = it.img ? `<img src="${esc(it.img)}" alt="" loading="lazy" decoding="async">` : `<span aria-hidden="true">${it.e}</span>`;
  return `<div class="pic" style="--c:${it.c}">${inner}${tag ? `<b class="tag">${tag}</b>` : ''}</div>`;
}
const clock = (end, red) => `<span class="clock${red ? ' red' : ''}" data-end="${end}"></span>`;

/* progress bar with a mark at each tier */
function meter(o, units = o.units) {
  const max = o.top * 1.0;
  return `<div class="meter"><b style="width:${Math.min(100, units / max * 100)}%"></b>${o.tiers.map(([q]) =>
    `<i class="${units >= q ? 'hit' : ''}" style="inset-inline-start:${q / max * 100}%"></i>`).join('')}</div>`;
}
function statusLine(o, units = o.units) {
  const u = unit(o.it), r = reached(o, units), n = nextTier(o, units);
  if (!n) return `<span class="ok">${t('full', moneyTxt(r[1]))}</span>`;
  if (!r) return t('startsAt', n[0], u) + ' · ' + t('toNext', n[0] - units, u, moneyTxt(n[1]));
  return `<span class="ok">${t('active', moneyTxt(r[1]))}</span> · ${t('toNext', n[0] - units, u, moneyTxt(n[1]))}`;
}
function tierChips(o, units = o.units) {
  const u = unit(o.it);
  return `<div class="tiers">${o.tiers.map(([q, p]) => `<div class="tier${units >= q ? ' on' : ''}"><small>${t('atQty', q, u)}</small><b class="num">${fmt(p)}</b><small>${t('cur')}</small></div>`).join('')}</div>`;
}

/* ---------------- cart ---------------- */
function addToCart(line) {
  const key = line.type === 'now' ? `now:${line.kind}${line.id}` : `w:${line.ok}`, f = S.cart.find(c => c.key === key);
  f ? f.qty += line.qty : S.cart.push({ key, ...line });
  save(); badge();
}
function linePrice(c) {
  const it = item(c.kind, c.id); if (!it) return { p: 0 };
  if (c.type === 'now') return { p: it.retail };
  const o = offerByKey(c.ok); if (!o) return { p: it.retail, est: true };
  const units = o.units + c.qty, r = reached(o, units);
  return { p: r ? r[1] : o.tiers[0][1], est: true, o };
}
function badge() {
  const n = S.cart.reduce((a, c) => a + c.qty, 0), b = $('#cartBadge');
  b.textContent = n; b.hidden = !n;
}

/* ---------------- UI primitives ---------------- */
let toastT;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 2200); }
function sheet(html) { $('#sheet').innerHTML = html; $('#sheet').hidden = $('#sheetBg').hidden = false; tick(); }
function closeSheet() { $('#sheet').hidden = $('#sheetBg').hidden = true; sheetOffer = null; }
$('#sheetBg').onclick = closeSheet;

function tick() {
  const now = Date.now();
  document.querySelectorAll('.clock[data-end]').forEach(el => {
    let s = Math.max(0, Math.floor((+el.dataset.end - now) / 1000));
    const d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60; s %= 60;
    const parts = (d ? [d + (S.lang === 'ar' ? ' يوم' : 'd'), h, m] : [h, m, s]).map(x => `<i>${typeof x === 'number' ? String(x).padStart(2, '0') : x}</i>`).join(':');
    if (el.innerHTML !== parts) el.innerHTML = parts;
  });
}
setInterval(tick, 1000);

/* ---------------- shared pieces ---------------- */
function card(it, kind = 'p') {
  const o = offers(kind, it)[0], u = unit(it), off = offPct(it);
  return `<a class="card" href="${link(kind, it)}">${pic(it, off >= 5 ? `-${off}%` : '')}
    <div class="t">${esc(nm(it))}</div>
    <div class="meta"><div><span class="price">${money(o.tiers[o.tiers.length - 1][1])}</span><span class="was num">${fmt(it.retail)}</span></div>
    ${meter(o)}<div class="sub"><span>${o.units}/${o.top} ${u}</span><span>· ${it.dealers.length} 🏪</span></div></div></a>`;
}
const dayEnd = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime(); };

function catTabs(active) {
  $('#catTabs').innerHTML = D.cats.map(c => `<a href="${c.id === 'all' ? '#/' : '#/c/' + c.id}" class="${c.id === active ? 'on' : ''}">${esc(nm(c))}</a>`).join('');
  const on = $('#catTabs .on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
}

/* ---------------- pages ---------------- */
function home() {
  catTabs('all');
  // offers nearest to their next price tier
  const close = D.products.map(p => { const o = offers('p', p)[0], n = nextTier(o); return { p, o, gap: n ? (n[0] - o.units) / o.top : 9 }; })
    .sort((a, b) => a.gap - b.gap).slice(0, 10);
  return `
  <div class="trust">✅ <span>${t('cod')}</span><span>${t('returns')}</span><span>${t('deliver')}</span></div>
  <div class="promo"><div><b>🚚 ${t('freeDel')}</b><small>${t('endsIn')}</small> ${clock(dayEnd())}</div>
    <div><b>🎟️ ${t('firstOrder')}</b><small>${t('firstSub')}</small></div></div>
  <section class="hero"><div class="ppl" aria-hidden="true">📦</div><div><h1>${t('heroT')}</h1><p>${t('heroP')}</p>
    <a class="btn sm" href="#/about">${t('how')}</a></div></section>
  <section class="box quick">
    <a href="#/c/all"><span>📦</span>${t('qDeals')}</a><a href="#/" data-scroll="ending"><span>⏳</span>${t('qEnding')}</a>
    <a href="#/" data-scroll="baskets"><span>🧺</span>${t('qBasket')}</a><a href="#/c/fresh"><span>🍅</span>${t('qFresh')}</a>
    <a href="#/c/solar"><span>☀️</span>${t('qSolar')}</a><a href="#/merchant"><span>🏪</span>${t('qMerchant')}</a>
    <a href="#/res"><span>📋</span>${t('qRes')}</a><a href="#/palm"><span>🌴</span>${t('qPalm')}</a></section>
  <a class="palmbar" href="#/palm">${t('palmBar', S.palm.grown, S.palm.drops)}<b>›</b></a>
  <section class="box" id="ending"><div class="h"><h2>⏳ ${t('ending')}</h2></div>
    <div class="row">${close.map(({ p, o }) => {
      const n = nextTier(o), r = reached(o);
      return `<a class="card" href="#/p/${p.id}/${o.key}">${pic(p)}<div class="meta" style="padding-top:8px">
        <span class="price">${money((r || o.tiers[0])[1])}</span>${meter(o)}
        <div class="sub">${n ? t('toNext', n[0] - o.units, unit(p), fmt(n[1])) : '✓'}</div><div class="sub">${clock(o.end)}</div></div></a>`;
    }).join('')}</div></section>
  <section class="box" id="baskets"><div class="h"><h2>🧺 ${t('baskets')}</h2></div>
    ${D.baskets.map(b => { const o = offers('b', b)[0]; return `<a class="basket" href="#/b/${b.id}">${pic(b)}<div style="flex:1;min-width:0"><h3>${esc(nm(b))}</h3><p>${esc(S.lang === 'en' ? b.descEn : b.descAr)}</p>
      <span class="price">${money(o.tiers[o.tiers.length - 1][1])}</span><span class="was num">${fmt(b.retail)}</span>
      ${meter(o)}<div class="sub"><span>${o.units}/${o.top} ${unit(b)}</span><span>· ${b.period === 'week' ? t('perWeek') : t('perMonth')}</span></div></div></a>`; }).join('')}</section>
  <div class="h" style="margin-top:14px"><h2>📦 ${t('popular')}</h2></div>
  <div class="grid">${[...D.products].sort((a, b) => b.sold - a.sold).map(p => card(p)).join('')}</div>
  <p class="demo">${t('demo')}</p>`;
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

function product(kind, id, focus) {
  const it = item(kind, id); if (!it) return notFound();
  catTabs(kind === 'p' ? it.cat : '');
  const os = offers(kind, it), best = os[0].tiers[os[0].tiers.length - 1][1];
  const desc = kind === 'b' ? `<p class="how">${esc(S.lang === 'en' ? it.descEn : it.descAr)}</p>` : '';
  document.body.classList.add('has-buybar');
  return `<div class="pp"><div class="gal">${pic(it)}</div><div>
    <div class="strip">📦 <span class="price">${money(best)}</span><span>-${offPct(it)}% ${t('off')}</span>
      ${it.sold ? `<span class="sold">${fmt(it.sold)} ${t('sold')}</span>` : ''}</div>
    <div class="pbody">
      <div class="okline">✅ ${t('cod')} · ${t('deliver')}</div>
      <h1>${esc(nm(it))}</h1>${desc}
      <div class="sub">${it.rating ? `<span>⭐ ${it.rating}</span>` : ''}<span class="chip o">🏪 ${t('dealersN', os.length)}</span></div>
    </div>
    <section class="box"><div class="h"><h2>📦 ${t('offersT')}</h2></div><p class="how" style="margin:-4px 0 6px">${t('offersP')}</p>
      ${os.map((o, i) => `<div class="offer${o.key === focus ? ' focus' : ''}" id="o-${o.key}">
        <div class="oh"><b>🏪 ${esc(nm(o.dealer))}</b><span class="sub">${GOVS[S.lang][o.dealer.city]} · ⭐ ${o.dealer.rating}</span>${i === 0 ? `<span class="chip g">${t('best')}</span>` : ''}</div>
        ${tierChips(o)}${meter(o)}
        <div class="sub" style="margin-top:4px"><span>${t('booked', o.units, o.top, unit(it))}</span><span>· ${clock(o.end)}</span></div>
        <div class="oline">${statusLine(o)}</div>
        <button class="btn sm" data-book="${o.key}">${t('book')}</button></div>`).join('')}
      <ol class="rules">${t('rules').map(r => `<li>${r}</li>`).join('')}</ol></section>
    <section class="box"><div class="h"><h2>⚡ ${t('nowBox')}</h2><b class="price">${money(it.retail)}</b></div><p class="how" style="margin:0">${t('nowBoxP')}</p></section>
  </div></div>
  <div class="buybar"><div class="wrap">
    <button class="alone" data-now><b class="num">${fmt(it.retail)}</b><small>${t('buyNow')}</small></button>
    <button class="group" data-book="${os[0].key}"><b class="num">${fmt(best)} ${t('cur')}</b><small>${t('reserve')}</small></button>
  </div></div>`;
}

/* booking sheet: choose quantity for one dealer's offer */
let sheetOffer = null, sheetQty = 1;
function bookSheet() {
  const o = offerByKey(sheetOffer); if (!o) return closeSheet();
  const it = o.it, u = unit(it), units = o.units + sheetQty, r = reached(o, units), last = o.tiers[o.tiers.length - 1];
  const url = `${location.origin}${location.pathname}${link(o.kind, it, o.key)}`;
  const tiersTxt = o.tiers.map(([q, p]) => `${moneyTxt(p)} ${t('atQty', q, u)}`).join(' — ');
  const wa = 'https://wa.me/?text=' + encodeURIComponent(t('waMsg', nm(it), nm(o.dealer), tiersTxt, url));
  sheet(`<h3>🏪 ${esc(nm(o.dealer))}</h3><p class="sub" style="margin-bottom:8px">${esc(nm(it))}</p>
    ${tierChips(o, units)}${meter(o, units)}
    <p class="sub" style="margin:4px 0 10px">${t('booked', units, o.top, u)} · ${clock(o.end)}</p>
    <div class="tot"><span>${t('qty')}</span><div class="qty"><button data-sq="-1">−</button><input id="sq" class="num" inputmode="numeric" value="${sheetQty}" aria-label="${t('qty')}"><button data-sq="1">+</button></div></div>
    <div class="tot"><span>${t('priceNow')}</span><b>${r ? money(r[1]) : t('notYet')}</b></div>
    <div class="tot"><span>${t('priceIf', last[0], u)}</span><b class="price">${money(last[1])}</b></div>
    <div class="tot big"><span>${t('estTotal')}</span><b>${money((r || o.tiers[0])[1] * sheetQty)}</b></div>
    <p class="how">${statusLine(o, units)}</p><br>
    <button class="btn wide" data-addres>${t('addRes')}</button>
    <p class="how center" style="margin-top:12px">${t('share')}</p>
    <div class="share"><a class="btn wa" href="${wa}" target="_blank" rel="noopener">💬 ${t('shareWa')}</a><button class="btn ghost" data-copy="${esc(url)}">🔗 ${t('copy')}</button></div>`);
}

function cart() {
  catTabs('');
  if (!S.cart.length) return `<div class="box empty"><div>🛒</div><p>${t('cartEmpty')}</p><br><a class="btn" href="#/">${t('shop')}</a></div>`;
  let sub = 0, full = 0, anyEst = false, cp = null;
  const rows = S.cart.map((c, i) => {
    const it = item(c.kind, c.id); if (!it) return '';
    const { p, est, o } = linePrice(c); sub += p * c.qty; full += it.retail * c.qty; anyEst ||= !!est;
    return `<div><a href="${link(c.kind, it, c.ok)}">${pic(it)}</a><div class="grow"><h3>${esc(nm(it))}</h3>
      <div class="sub">${c.type === 'w' ? `<span class="chip">📦 ${t('typeRes')}</span>${o ? `<span>${esc(nm(o.dealer))}</span>` : ''}` : `<span class="chip o">⚡ ${t('typeNow')}</span>`}</div>
      <span class="price">${money(p)}</span>${est ? `<div class="sub">${t('estimate')}</div>` : ''}</div>
      <div class="qty"><button data-q="${i}" data-d="-1">−</button><span>${c.qty}</span><button data-q="${i}" data-d="1">+</button></div></div>`;
  }).join('');
  return `<section class="box"><div class="h"><h2>${t('cartT')}</h2></div><div class="list">${rows}</div></section>
  <section class="box"><div class="tot"><span>${t('sub')}</span><b>${money(sub)}</b></div>
    <div class="tot"><span>${t('delivery')}</span><b style="color:var(--green)">${t('free')}</b></div>
    ${full > sub ? `<div class="tot" style="color:var(--green)"><span>${t('saved')}</span><b>${money(full - sub)}</b></div>` : ''}
    ${(cp = bestCoupon(sub)) ? `<div class="tot" style="color:var(--green)"><span>🌴 ${t('couponLine')}</span><b>−${money(cp.amount)}</b></div>` : ''}
    <div class="tot big"><span>${t('total')}</span><b>${money(sub - (cp ? cp.amount : 0))}</b></div>${anyEst ? `<p class="how">${t('estimate')}</p>` : ''}<br>
    <a class="btn wide" href="#/checkout">${t('checkout')}</a></section>`;
}

function checkout() {
  catTabs('');
  if (!S.cart.length) return cart();
  if (!S.user) { loginNext = '#/checkout'; return login(true); }
  const p = { ...S.profile, name: S.profile.name || S.user.name || '', phone: S.profile.phone || (S.user.phone ? '0' + S.user.phone.slice(4) : '') };
  return `<form class="box" id="coForm"><div class="h"><h2>${t('checkout')}</h2></div>
    <label for="f-name">${t('name')}</label><input class="in" id="f-name" name="name" required value="${esc(p.name || '')}">
    <label for="f-phone">${t('phone')}</label><input class="in num" id="f-phone" name="phone" type="tel" inputmode="tel" required placeholder="07xx xxx xxxx" value="${esc(p.phone || '')}" style="text-align:start">
    <label for="f-gov">${t('gov')}</label><select class="in" id="f-gov" name="gov">${GOVS[S.lang].map((g, i) => `<option value="${i}"${+p.gov === i ? ' selected' : ''}>${g}</option>`).join('')}</select>
    <label for="f-addr">${t('addr')}</label><input class="in" id="f-addr" name="addr" required value="${esc(p.addr || '')}">
    <label for="f-note">${t('note')}</label><textarea class="in" id="f-note" name="note" rows="2"></textarea><br><br>
    <button class="btn wide" type="submit">${t('place')}</button></form>`;
}

function bookings() {
  catTabs('');
  const list = S.orders.flatMap(ord => ord.items.filter(i => i.type === 'w').map(i => ({ ...i, at: ord.at }))).reverse();
  if (!list.length) return `<div class="box empty"><div>📋</div><p>${t('resEmpty')}</p><br><a class="btn" href="#/">${t('shop')}</a></div>`;
  return `<section class="box"><div class="h"><h2>${t('resT')}</h2></div><p class="how" style="margin-top:-6px">${t('resP')}</p><div class="list">${list.map(b => {
    const it = item(b.kind, b.id), o = offerByKey(b.ok); if (!it) return '';
    if (!o) return `<div>${pic(it)}<div class="grow"><h3>${esc(nm(it))}</h3><div class="sub"><span class="chip">${t('stFailed')}</span></div></div></div>`;
    const r = reached(o), n = nextTier(o), over = Date.now() > o.end;
    const st = !n ? `<span class="chip g">${t('stDone')}</span>` : r ? `<span class="chip g">${t('stActive')}</span>` : over ? `<span class="chip">${t('stFailed')}</span>` : `<span class="chip o">${t('stWait')}</span>`;
    return `<div><a href="${link(b.kind, it, o.key)}">${pic(it)}</a><div class="grow"><h3>${esc(nm(it))}</h3>
      <div class="sub">${st}<span>${esc(nm(o.dealer))}</span></div>
      ${meter(o)}<div class="sub"><span>${t('yourQty', b.qty, unit(it))}</span><span>· ${t('booked', o.units, o.top, unit(it))}</span><span>· ${clock(o.end)}</span></div>
      <span class="price">${money((r || o.tiers[0])[1])}</span></div></div>`;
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
  const u = S.user;
  return `<section class="box"><div class="usr">${u && u.picture ? `<img src="${esc(u.picture)}" alt="" referrerpolicy="no-referrer">` : `<span>${u ? (u.method === 'phone' && !u.named ? '📱' : esc(u.name[0])) : '👤'}</span>`}
      <div class="grow"><b${u && !u.named && u.method === 'phone' ? ' class="num"' : ''}>${esc(u ? u.name : t('guest'))}</b><small>${u ? (u.email ? esc(u.email) : `<span class="num">${esc(prettyPhone(u.phone))}</span>`) + ' · ' + t('via', u.method) : ''}</small></div>
      ${u ? `<button class="btn ghost sm" data-logout>${t('logout')}</button>` : `<a class="btn sm" href="#/login">${t('loginBtn')}</a>`}</div>
    <div class="h" style="margin-top:12px"><h2>${t('meT')}</h2>
      <button class="btn ghost sm" data-lang>${t('lang')}: ${S.lang === 'ar' ? 'English' : 'العربية'}</button></div>
    <div class="quick"><a href="#/res"><span>📋</span>${t('navRes')}</a><a href="#/cart"><span>🛒</span>${t('navCart')}</a>
      <a href="#/palm"><span>🌴</span>${t('qPalm')}</a><a href="#/about"><span>ℹ️</span>${t('about')}</a><a href="#/merchant"><span>🏪</span>${t('merchant')}</a></div></section>
  <section class="box"><div class="h"><h2>🚚 ${t('orders')}</h2></div>${orders.length ? `<div class="list">${orders.map(o => `<div><div class="grow">
      <h3>${t('order')} #${o.no} · ${new Date(o.at).toLocaleDateString(S.lang === 'ar' ? 'ar-IQ' : 'en-GB')}</h3>
      <div class="sub"><span class="chip o">${t('status')}</span><span>${o.items.map(i => esc(nm(item(i.kind, i.id) || { ar: '?' })) + ' × ' + i.qty).join('، ')}</span></div></div><span class="price">${money(o.total)}</span></div>`).join('')}</div>`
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
    <p class="how">${t('mIntro')}</p>
    <label for="m-shop">${t('mName')}</label><input class="in" id="m-shop" name="shop" required>
    <label for="m-phone">${t('phone')}</label><input class="in num" id="m-phone" name="phone" type="tel" required style="text-align:start">
    <label for="m-gov">${t('mCity')}</label><select class="in" id="m-gov" name="gov">${GOVS[S.lang].map((g, i) => `<option value="${i}">${g}</option>`).join('')}</select>
    <label for="m-what">${t('mWhat')}</label><textarea class="in" id="m-what" name="what" rows="2"></textarea>
    <label for="m-offer">${t('mOffer')}</label><textarea class="in" id="m-offer" name="offer" rows="2" placeholder="${t('mOfferPh')}"></textarea><br><br>
    <button class="btn wide">${t('mSend')}</button></form>`;
}

const notFound = () => `<div class="box empty"><div>🤷</div><a class="btn" href="#/">${t('navHome')}</a></div>`;

/* ---------------- sign-in: Google + WhatsApp code ---------------- */
let loginNext = '#/me';
const L = { step: 'phone', phone: '', code: '', sentAt: 0, tries: 0, sends: 0 };
const GLOGO = '<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
const prettyPhone = p => p.replace(/^\+964(\d{3})(\d{3})(\d{4})$/, '+964 $1 $2 $3');
function normPhone(v) {
  const d = String(v).replace(/[^\d]/g, '').replace(/^00/, '').replace(/^964/, '').replace(/^0/, '');
  return /^7\d{9}$/.test(d) ? '+964' + d : null;
}
function login(fromCheckout) {
  catTabs('');
  const wait = Math.max(0, 60 - Math.floor((Date.now() - L.sentAt) / 1000));
  const phoneStep = `<form id="phoneForm"><label for="l-phone">${t('phoneLbl')}</label>
      <div class="phone-in"><span class="num">+964</span><input class="in num" id="l-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="7xx xxx xxxx" value="${esc(L.phone ? L.phone.slice(4) : '')}"></div>
      <button class="btn wide wa" type="submit">💬 ${t('sendWa')}</button></form>`;
  const codeStep = `<form id="codeForm"><p class="how">${t('codeSent', `<b class="num">${prettyPhone(L.phone)}</b>`)}</p>
      <label for="l-code">${t('codeLbl')}</label>
      <input class="in num otp" id="l-code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••">
      <button class="btn wide" type="submit">${t('verify')}</button>
      <div class="share" style="margin-top:8px"><button type="button" class="btn ghost sm" data-chnum>${t('changeNum')}</button>
      <button type="button" class="btn ghost sm" data-resend ${wait ? 'disabled' : ''}><span id="rs">${wait ? t('resendIn', wait) : t('resend')}</span></button></div></form>`;
  return `<section class="box login">
    <img src="img/logo.webp" width="72" height="72" alt="" class="login-logo">
    <h2>${t('loginT')}</h2><p class="how">${fromCheckout ? t('loginNeed') : t('loginP')}</p>
    ${AUTH.googleClientId ? '<div id="gbtn" class="gbtn-real"></div>' : `<button class="btn wide gbtn" data-google>${GLOGO}<span>${t('google')}</span></button>`}
    <div class="or"><span>${t('or')}</span></div>
    ${L.step === 'code' ? codeStep : phoneStep}
    <p class="how center" style="margin-top:12px">${t('terms')}</p></section>`;
}
function signedIn(u) {
  S.user = u; save();
  document.querySelectorAll('.wa-msg').forEach(x => x.remove());
  L.step = 'phone'; L.code = ''; L.tries = 0;
  toast(t('welcome', u.name));
  const go = loginNext; loginNext = '#/me';
  location.hash === go ? route() : (location.hash = go);
}
/* Send the code. Real version: POST to AUTH.otpApi, which calls the WhatsApp Business Cloud API with an
   "authentication" template; the server keeps the code and checks it. Demo: the code is made here. */
async function sendCode() {
  if (L.sends >= 5) return toast(t('sendLimit'));
  L.sends++; L.sentAt = Date.now(); L.tries = 0; L.step = 'code';
  if (AUTH.otpApi) {
    try { await fetch(AUTH.otpApi + '/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: L.phone }) }); } catch (_) {}
  } else {
    L.code = String(Math.floor(100000 + Math.random() * 900000));
    setTimeout(() => waDemo(L.code), 900);
  }
  route();
}
async function checkCode(code) {
  if (AUTH.otpApi) {
    try { const r = await fetch(AUTH.otpApi + '/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: L.phone, code }) }); return r.ok; } catch (_) { return false; }
  }
  return code === L.code;
}
function waDemo(code) {
  const el = document.createElement('div');
  el.className = 'wa-msg';
  el.innerHTML = `<div class="wa-h"><b>💬 WhatsApp · لمّة</b><small>${t('waDemo')}</small></div><p>${t('waText', `<b class="num">${code}</b>`)}</p>`;
  el.onclick = () => { const i = $('#l-code'); if (i) { i.value = code; i.focus(); } el.remove(); };
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 12000);
}
let gisLoading = false;
function mountGoogle() {
  const box = $('#gbtn'); if (!box || !AUTH.googleClientId) return;
  const draw = () => {
    google.accounts.id.initialize({ client_id: AUTH.googleClientId, callback: r => {
      try {
        const b = r.credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const j = JSON.parse(decodeURIComponent(escape(atob(b))));
        // TODO backend: send r.credential to the server and verify it there before trusting it.
        signedIn({ method: 'google', name: j.name || j.email, email: j.email, picture: j.picture || '', id: j.sub });
      } catch (_) {}
    } });
    google.accounts.id.renderButton(box, { theme: 'outline', size: 'large', text: 'continue_with', shape: 'pill', width: Math.min(box.clientWidth || 320, 400), locale: S.lang });
  };
  if (window.google && google.accounts) return draw();
  if (gisLoading) return;
  gisLoading = true;
  const sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.async = true;
  sc.onload = () => { gisLoading = false; mountGoogle(); }; document.head.appendChild(sc);
}
setInterval(() => {
  const rs = $('#rs'); if (!rs || L.step !== 'code') return;
  const wait = Math.max(0, 60 - Math.floor((Date.now() - L.sentAt) / 1000));
  rs.textContent = wait ? t('resendIn', wait) : t('resend'); rs.parentElement.disabled = !!wait;
}, 1000);

/* ---------------- Lamma palm (rewards) ---------------- */
const bestCoupon = sub => S.palm.coupons.filter(c => !c.used && sub >= c.min).sort((a, b) => b.amount - a.amount)[0] || null;
const stageOf = g => g >= 100 ? 4 : g >= 80 ? 3 : g >= 50 ? 2 : g >= 20 ? 1 : 0;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

/* An original date-palm drawing, sized by growth (0–100). */
function palmSVG(g) {
  const st = stageOf(g), cx = 160, base = 262, H = st === 0 ? 0 : 50 + g * 1.12, top = base - H, L = st === 0 ? 34 : 36 + g * 0.48;
  const frond = (a, len, w) => {
    const r = a * Math.PI / 180, tx = cx + Math.cos(r) * len, ty = top + Math.sin(r) * len + len * 0.28 * Math.abs(Math.cos(r));
    const mx = (cx + tx) / 2, my = (top + ty) / 2 - len * 0.18, nx = -Math.sin(r) * w, ny = Math.cos(r) * w;
    return `<path d="M${cx} ${top} Q${mx + nx} ${my + ny} ${tx} ${ty} Q${mx - nx} ${my - ny} ${cx} ${top}Z"/>`;
  };
  let trunk = '', crown = '', dates = '';
  if (st === 0) {
    crown = `<g fill="#3f9b4a">${[-120, -90, -60].map(a => frond(a, 40, 9)).join('')}</g>`;
  } else {
    trunk = `<path d="M${cx - 13} ${base} Q${cx - 4} ${(base + top) / 2} ${cx - 6} ${top} L${cx + 6} ${top} Q${cx + 4} ${(base + top) / 2} ${cx + 13} ${base}Z" fill="#9a6a3a"/>` +
      Array.from({ length: Math.floor(H / 14) }, (_, i) => `<path d="M${cx - 11 + i * 0.25} ${base - 8 - i * 14} q11 6 22 0" stroke="#6e4522" stroke-width="2.5" fill="none"/>`).join('');
    const angles = [-175, -150, -125, -100, -80, -55, -30, -5, 160, 20];
    crown = `<g fill="#2f8f3e">${angles.map((a, i) => frond(a, L * (i % 2 ? 0.9 : 1), 8 + g / 14)).join('')}</g>` +
      `<g fill="#4cb25a">${[-140, -90, -40].map(a => frond(a, L * 0.7, 6 + g / 20)).join('')}</g>`;
    if (st >= 3) {
      const col = st === 4 ? '#c0711f' : '#b6c94a', col2 = st === 4 ? '#8c4a12' : '#93a83a';
      dates = [-1, 1, 0].map((s, k) => {
        const x = cx + s * 20, y = top + 12 + (k === 2 ? 8 : 0);
        return `<path d="M${cx} ${top + 2} Q${x} ${y - 6} ${x} ${y}" stroke="#d8a040" stroke-width="2" fill="none"/>` +
          Array.from({ length: 9 }, (_, i) => `<ellipse cx="${x + (i % 3 - 1) * 6}" cy="${y + 5 + Math.floor(i / 3) * 7}" rx="3.6" ry="4.6" fill="${i % 2 ? col : col2}"/>`).join('');
      }).join('');
    }
  }
  return `<svg viewBox="0 0 320 300" role="img" aria-label="${esc(t('stages')[st])}">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb36b"/><stop offset=".55" stop-color="#ffd9a0"/><stop offset="1" stop-color="#fff1d6"/></linearGradient></defs>
    <rect width="320" height="300" fill="url(#sky)"/><circle cx="255" cy="70" r="26" fill="#fff4c2"/>
    <path d="M0 225 Q80 205 160 220 T320 215 V300 H0Z" fill="#e6c78f"/><path d="M0 250 Q160 238 320 252 V300 H0Z" fill="#cfa86b"/>
    <path d="M0 272 Q120 262 200 274 T320 270 V300 H0Z" fill="#5aa0c8" opacity=".75"/>
    <ellipse cx="${cx}" cy="${base + 2}" rx="44" ry="9" fill="#8a5a2b"/>
    <g class="palm-g">${trunk}${crown}${dates}</g></svg>`;
}

function palm() {
  catTabs('');
  const P = S.palm, st = stageOf(P.grown), need = Math.max(0, Math.ceil((PALM.need - P.grown) / PALM.sip) * PALM.sip);
  const sip = Math.min(PALM.sip, P.drops), gotDaily = P.daily === today();
  return `<section class="palm-hero"><div class="palm-art" id="palmArt">${palmSVG(P.grown)}<div class="rain" id="rain"></div>
      <span class="stage">${t('stages')[st]}</span><span class="dropbal">💧 ${t('drops', P.drops)}</span></div>
    <div class="palm-ctl"><div class="meter big"><b style="width:${P.grown}%"></b></div>
      <p class="how center">${st === 4 ? `<span class="ok">${t('ripe')}</span>` : `${t('grownP', P.grown)} · ${t('toHarvest', need)}`}</p>
      <div class="share">${st === 4 ? `<button class="btn wide" data-harvest style="grid-column:1/-1">${t('harvest')}</button>`
        : `<button class="btn" data-water ${P.drops ? '' : 'disabled'}>💧 ${t('water', sip || PALM.sip)}</button>`}
        ${st === 4 ? '' : `<button class="btn ghost" data-daily ${gotDaily ? 'disabled' : ''}>🎁 ${gotDaily ? t('dailyDone') : t('daily')}</button>`}</div></div></section>
  <section class="box"><div class="h"><h2>🌴 ${t('palmT')}</h2></div><p class="how" style="margin-top:-6px">${t('palmP')}</p>
    <h3 style="font-size:15px;margin-top:10px">${t('earnT')}</h3><ul class="rules">${t('earn').map(x => `<li>${x}</li>`).join('')}</ul></section>
  ${P.coupons.length ? `<section class="box"><div class="h"><h2>🎟️ ${t('myCoupons')}</h2></div><div class="list">${[...P.coupons].reverse().map(c =>
    `<div><div class="grow"><h3>${t('couponTxt', c.amount, c.min)}</h3></div><span class="chip${c.used ? '' : ' g'}">${c.used ? t('used') : t('ready')}</span></div>`).join('')}</div></section>` : ''}`;
}
function water() {
  const P = S.palm, sip = Math.min(PALM.sip, P.drops);
  if (!sip) return toast(t('noDrops'));
  P.drops -= sip; P.grown = Math.min(100, P.grown + Math.round(sip * 100 / PALM.need)); save();
  const rain = $('#rain');
  if (rain) rain.innerHTML = Array.from({ length: 8 }, (_, i) => `<i style="inset-inline-start:${30 + i * 5}%;animation-delay:${i * 60}ms">💧</i>`).join('');
  setTimeout(() => { route(); $('#palmArt')?.classList.add('grow'); }, 650);
}

/* ---------------- router ---------------- */
let cur = {};
function route() {
  const h = decodeURIComponent(location.hash.slice(1) || '/');
  const [, a = '', b = '', c = ''] = h.split('/');
  document.body.classList.remove('has-buybar'); $('#toast').hidden = true;
  closeSheet();
  cur = { a, b };
  let html, tab = a || 'home';
  switch (a) {
    case '': html = home(); break;
    case 'c': html = listing(b && b !== 'all' ? b : 'all'); tab = 'home'; break;
    case 's': html = search(b); tab = 'home'; break;
    case 'p': case 'b': html = product(a, b, c); tab = 'home'; break;
    case 'cats': html = cats(b || 'grocery'); break;
    case 'res': case 'groups': html = bookings(); tab = 'res'; break;
    case 'cart': html = cart(); break;
    case 'checkout': html = checkout(); tab = 'cart'; break;
    case 'me': html = me(); break;
    case 'about': html = about(); tab = 'me'; break;
    case 'merchant': html = merchant(); tab = 'me'; break;
    case 'palm': html = palm(); tab = 'me'; break;
    case 'login': html = S.user ? me() : login(false); tab = 'me'; break;
    default: html = home(); tab = 'home';
  }
  app.innerHTML = html;
  mountGoogle();
  document.querySelectorAll('#bottomNav a').forEach(x => x.classList.toggle('on', x.dataset.r === tab));
  if (a !== 's') $('#q').value = '';
  const f = c && document.getElementById('o-' + c);
  f ? f.scrollIntoView({ block: 'center' }) : scrollTo(0, 0);
  tick();
}

/* ---------------- actions ---------------- */
document.addEventListener('click', e => {
  const sc = e.target.closest('[data-scroll]');
  if (sc) { e.preventDefault(); const go = () => document.getElementById(sc.dataset.scroll)?.scrollIntoView({ behavior: 'smooth' }); cur.a === '' ? go() : (location.hash = '#/', setTimeout(go, 50)); return; }
  const el = e.target.closest('[data-now],[data-book],[data-sq],[data-addres],[data-close],[data-copy],[data-q],[data-lang],[data-water],[data-daily],[data-harvest],[data-google],[data-chnum],[data-resend],[data-logout]');
  if (!el) return;
  const ds = el.dataset;
  if ('now' in ds) { addToCart({ type: 'now', kind: cur.a, id: item(cur.a, cur.b).id, qty: 1 }); toast(t('addedNow')); }
  else if ('book' in ds) { sheetOffer = ds.book; sheetQty = 1; bookSheet(); }
  else if ('sq' in ds) { sheetQty = Math.max(1, sheetQty + +ds.sq); bookSheet(); }
  else if ('addres' in ds) {
    const o = offerByKey(sheetOffer); if (!o) return;
    addToCart({ type: 'w', kind: o.kind, id: o.it.id, ok: o.key, qty: sheetQty });
    closeSheet(); toast(t('addedRes'));
  }
  else if ('close' in ds) closeSheet();
  else if ('copy' in ds) { (navigator.clipboard ? navigator.clipboard.writeText(ds.copy) : Promise.reject()).then(() => toast(t('copied')), () => toast(ds.copy)); }
  else if ('q' in ds) {
    const c = S.cart[+ds.q]; c.qty += +ds.d;
    if (c.qty <= 0) S.cart.splice(+ds.q, 1);
    save(); badge(); route();
  }
  else if ('lang' in ds) setLang(S.lang === 'ar' ? 'en' : 'ar');
  else if ('google' in ds) sheet(`<h3>${GLOGO} ${t('gDemoT')}</h3><p class="how">${t('gDemoP')}</p><form id="gForm">
      <label for="g-name">${t('name')}</label><input class="in" id="g-name" name="name" required autocomplete="name">
      <label for="g-email">${t('email')}</label><input class="in" id="g-email" name="email" type="email" required autocomplete="email" style="direction:ltr"><br><br>
      <button class="btn wide">${t('cont')}</button></form>`);
  else if ('chnum' in ds) { L.step = 'phone'; route(); }
  else if ('resend' in ds) sendCode();
  else if ('logout' in ds) { S.user = null; save(); route(); }
  else if ('water' in ds) water();
  else if ('daily' in ds) { if (S.palm.daily !== today()) { S.palm.daily = today(); S.palm.drops += PALM.daily; save(); route(); toast(t('daily')); } }
  else if ('harvest' in ds) {
    S.palm.grown = 0; S.palm.harvests++; S.palm.coupons.push({ id: Date.now(), amount: PALM.coupon, min: PALM.min, used: 0 }); save(); route();
    sheet(`<div class="big-emoji">🎉</div><h3 class="center">${t('won')}</h3><p class="center how">${t('couponTxt', PALM.coupon, PALM.min)}</p><br><button class="btn wide" data-close>${t('close')}</button>`);
  }
});
document.addEventListener('change', e => {
  if (e.target.id === 'sq') { sheetQty = Math.max(1, Math.min(99999, parseInt(e.target.value.replace(/\D/g, ''), 10) || 1)); bookSheet(); }
});

document.addEventListener('submit', e => {
  const f = e.target; e.preventDefault();
  const v = Object.fromEntries(new FormData(f));
  if (f.id === 'phoneForm') {
    const ph = normPhone(v.phone); if (!ph) return toast(t('phoneBad'));
    L.phone = ph; return sendCode();
  }
  if (f.id === 'codeForm') {
    const code = String(v.code).replace(/\D/g, '');
    if (L.tries >= 5) return toast(t('tooMany'));
    L.tries++;
    checkCode(code).then(ok => ok ? signedIn({ method: 'phone', name: S.profile.name || prettyPhone(L.phone), named: !!S.profile.name, phone: L.phone })
      : (toast(t('badCode')), $('#l-code') && ($('#l-code').value = '')));
    return;
  }
  if (f.id === 'gForm') {
    if (!v.name.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) return toast(t('fill'));
    closeSheet(); return signedIn({ method: 'google', name: v.name.trim(), email: v.email.trim(), picture: '', demo: true });
  }
  if (f.id === 'coForm') {
    const phone = v.phone.replace(/[\s-]/g, '').replace(/^\+?964/, '0');
    if (!/^07\d{9}$/.test(phone)) return toast(t('phoneBad'));
    if (!v.name.trim() || !v.addr.trim()) return toast(t('fill'));
    S.profile = { name: v.name.trim(), phone, gov: v.gov, addr: v.addr.trim() };
    if (S.user && S.user.method === 'phone' && !S.user.named) { S.user.name = S.profile.name; S.user.named = true; }
    const items = S.cart.map(c => ({ ...c, price: linePrice(c).p }));
    const gross = items.reduce((a, c) => a + c.price * c.qty, 0), cp = bestCoupon(gross);
    if (cp) cp.used = Date.now();
    const total = gross - (cp ? cp.amount : 0), earned = Math.floor(total / PALM.perIQD);
    S.palm.drops += earned;
    // TODO backend: POST the order here. Kept locally for the demo.
    S.orders.push({ no: 1000 + S.orders.length + 1, at: Date.now(), items, total, note: v.note || '' });
    const hasW = items.some(i => i.type === 'w');
    S.cart = []; save(); badge();
    location.hash = hasW ? '#/res' : '#/me';
    setTimeout(() => sheet(`<div class="big-emoji">✅</div><h3 class="center">${t('orderOk')}</h3><p class="how center">${t('orderOkP')}</p><p class="center ok" style="margin-top:8px">${t('earned', earned)}</p><br><button class="btn wide" data-close>${t('close')}</button>`), 120);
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
  document.title = l === 'ar' ? 'لمّة — أسعار الجملة للجميع' : 'Lamma — wholesale prices for everyone';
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

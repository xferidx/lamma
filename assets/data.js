/* Lamma demo catalogue — wholesale volume deals. Prices in Iraqi dinar (IQD). SAMPLE DATA.
   retail  = "buy now" price (one buyer, delivered at once, no waiting).
   w       = the lead dealer's volume tiers: [[units sold in total, price per unit], ...]
             e.g. [[50, 4000], [100, 3000]] = 4,000 each once 50 are sold, 3,000 each once 100 are sold.
   dealers = indexes into `dealers`; the first posts `w`, the others post their own nearby offers (competition).
   u       = unit name (key of `units`).
   Replace this file with an API/JSON feed later; the app reads only window.LAMMA. */
window.LAMMA = {
  ver: '0.2',
  cats: [
    { id: 'all',     ar: 'الكل',            en: 'All' },
    { id: 'grocery', ar: 'مواد غذائية',      en: 'Grocery' },
    { id: 'fresh',   ar: 'خضار وفواكه',      en: 'Fruit & Veg' },
    { id: 'home',    ar: 'منظفات ومنزل',     en: 'Home & Cleaning' },
    { id: 'care',    ar: 'عناية شخصية',      en: 'Personal Care' },
    { id: 'baby',    ar: 'أطفال',            en: 'Baby' },
    { id: 'elec',    ar: 'إلكترونيات',       en: 'Electronics' },
    { id: 'solar',   ar: 'طاقة شمسية',       en: 'Solar' },
    { id: 'kitchen', ar: 'مطبخ',             en: 'Kitchen' }
  ],
  // Sample dealer names for the demo (city = index into the province list in app.js)
  dealers: [
    { ar: 'مخازن الرافدين للجملة', en: 'Rafidain Wholesale',   city: 0, rating: 4.8 },
    { ar: 'شركة دجلة التجارية',    en: 'Dijla Trading',        city: 0, rating: 4.7 },
    { ar: 'جملة الفرات',           en: 'Furat Wholesale',      city: 4, rating: 4.6 },
    { ar: 'مؤسسة الخليج للتوزيع',   en: 'Gulf Distribution',    city: 1, rating: 4.7 },
    { ar: 'أسواق الشمال المركزية',  en: 'North Central Market', city: 3, rating: 4.5 },
    { ar: 'مخازن بابل',            en: 'Babil Stores',         city: 9, rating: 4.6 }
  ],
  units: {
    pc:   { ar: 'قطعة',  en: 'pcs' },
    bag:  { ar: 'كيس',   en: 'bags' },
    box:  { ar: 'صندوق', en: 'boxes' },
    tray: { ar: 'طبقة',  en: 'trays' },
    pack: { ar: 'علبة',  en: 'packs' },
    bsk:  { ar: 'سلة',   en: 'baskets' }
  },
  // e = emoji used for the light product picture, c = picture background colour
  products: [
    { id: 1,  cat: 'grocery', e: '🍚', c: '#fff3e0', u: 'bag',  ar: 'رز بسمتي هندي فاخر 10 كغم', en: 'Premium Indian basmati rice 10 kg', retail: 32000, w: [[50, 27500], [100, 25000]], dealers: [0, 1, 3], sold: 4120, rating: 4.8 },
    { id: 2,  cat: 'grocery', e: '🫒', c: '#f1f8e9', u: 'pc',   ar: 'زيت زيتون بكر 1 لتر', en: 'Extra virgin olive oil 1 L', retail: 14000, w: [[50, 11500], [150, 9750]], dealers: [1, 2], sold: 1890, rating: 4.7 },
    { id: 3,  cat: 'grocery', e: '🍵', c: '#fbe9e7', u: 'pack', ar: 'شاي أسود سيلاني 500 غم', en: 'Ceylon black tea 500 g', retail: 6500, w: [[100, 5250], [250, 4500]], dealers: [0, 3, 5], sold: 6300, rating: 4.9 },
    { id: 4,  cat: 'grocery', e: '🧈', c: '#fffde7', u: 'pc',   ar: 'سمن نباتي 2 كغم', en: 'Vegetable ghee 2 kg', retail: 9000, w: [[50, 7750], [120, 7000]], dealers: [2, 0], sold: 2210, rating: 4.6 },
    { id: 5,  cat: 'grocery', e: '🥚', c: '#efebe9', u: 'tray', ar: 'بيض طازج طبقة 30 بيضة', en: 'Fresh eggs, tray of 30', retail: 6000, w: [[100, 5000], [300, 4500]], dealers: [5, 0, 2], sold: 9800, rating: 4.8 },
    { id: 6,  cat: 'fresh',   e: '🍊', c: '#fff3e0', u: 'box',  ar: 'برتقال محلي صندوق 5 كغم', en: 'Local oranges, 5 kg box', retail: 7500, w: [[50, 6000], [100, 5000]], dealers: [5, 2], sold: 3150, rating: 4.7 },
    { id: 7,  cat: 'fresh',   e: '🍅', c: '#ffebee', u: 'bag',  ar: 'طماطة طازجة 3 كغم', en: 'Fresh tomatoes 3 kg', retail: 3500, w: [[100, 2750], [300, 2250]], dealers: [2, 5, 0], sold: 12040, rating: 4.5 },
    { id: 8,  cat: 'fresh',   e: '🥔', c: '#efebe9', u: 'bag',  ar: 'بطاطا 5 كغم', en: 'Potatoes 5 kg', retail: 4000, w: [[100, 3250], [250, 2750]], dealers: [5, 2], sold: 8700, rating: 4.6 },
    { id: 9,  cat: 'fresh',   e: '🍌', c: '#fffde7', u: 'box',  ar: 'موز إكوادوري 2 كغم', en: 'Ecuador bananas 2 kg', retail: 4500, w: [[80, 3750], [200, 3250]], dealers: [3, 1], sold: 5400, rating: 4.7 },
    { id: 10, cat: 'home',    e: '🧴', c: '#e3f2fd', u: 'pc',   ar: 'صابون سائل لليدين مضاد للبكتيريا 500 مل', en: 'Antibacterial hand wash 500 ml', retail: 4000, w: [[50, 3000], [100, 2500]], dealers: [1, 0, 4], sold: 2020, rating: 4.8 },
    { id: 11, cat: 'home',    e: '🧺', c: '#e8eaf6', u: 'bag',  ar: 'مسحوق غسيل أوتوماتيك 6 كغم', en: 'Automatic washing powder 6 kg', retail: 15000, w: [[50, 12500], [120, 10750]], dealers: [1, 3], sold: 3300, rating: 4.7 },
    { id: 12, cat: 'home',    e: '🧻', c: '#fafafa', u: 'pack', ar: 'مناديل ورقية 10 علب', en: 'Facial tissues, 10 boxes', retail: 8000, w: [[60, 6500], [150, 5500]], dealers: [4, 1], sold: 7600, rating: 4.6 },
    { id: 13, cat: 'care',    e: '🪥', c: '#e0f7fa', u: 'pack', ar: 'معجون أسنان عائلي 3 قطع', en: 'Family toothpaste, pack of 3', retail: 6000, w: [[50, 4750], [120, 4000]], dealers: [3, 4], sold: 2900, rating: 4.7 },
    { id: 14, cat: 'care',    e: '🧼', c: '#fce4ec', u: 'pc',   ar: 'شامبو 1 لتر', en: 'Shampoo 1 L', retail: 7000, w: [[50, 5750], [100, 5000]], dealers: [4, 1], sold: 1750, rating: 4.5 },
    { id: 15, cat: 'baby',    e: '👶', c: '#f3e5f5', u: 'pack', ar: 'حفاضات أطفال مقاس 4 (60 قطعة)', en: 'Baby diapers size 4 (60 pcs)', retail: 18000, w: [[50, 15000], [120, 13000]], dealers: [3, 0, 1], sold: 4400, rating: 4.9 },
    { id: 16, cat: 'baby',    e: '🍼', c: '#e1f5fe', u: 'pack', ar: 'حليب أطفال 800 غم', en: 'Baby formula 800 g', retail: 22000, w: [[40, 19500], [100, 18000]], dealers: [3, 1], sold: 2600, rating: 4.8 },
    { id: 17, cat: 'elec',    e: '🔌', c: '#eceff1', u: 'pc',   ar: 'شاحن سريع 33 واط مع كيبل', en: '33 W fast charger with cable', retail: 15000, w: [[50, 11000], [100, 9000]], dealers: [4, 1, 0], sold: 3900, rating: 4.6 },
    { id: 18, cat: 'elec',    e: '🎧', c: '#ede7f6', u: 'pc',   ar: 'سماعات بلوتوث لاسلكية', en: 'Wireless Bluetooth earbuds', retail: 25000, w: [[30, 19000], [80, 16000]], dealers: [4, 3], sold: 2750, rating: 4.5 },
    { id: 19, cat: 'elec',    e: '💡', c: '#fffde7', u: 'pc',   ar: 'مصباح LED قابل للشحن', en: 'Rechargeable LED lamp', retail: 12000, w: [[50, 9000], [150, 7500]], dealers: [0, 4], sold: 6100, rating: 4.7 },
    { id: 20, cat: 'solar',   e: '☀️', c: '#fff8e1', u: 'pc',   ar: 'لوح شمسي 585 واط أصلي', en: 'Original 585 W solar panel', retail: 130000, w: [[50, 118000], [100, 110000]], dealers: [0, 3, 1], sold: 840, rating: 4.9 },
    { id: 21, cat: 'solar',   e: '🔋', c: '#e8f5e9', u: 'pc',   ar: 'بطارية ليثيوم 5 كيلوواط ساعة', en: 'Lithium battery 5 kWh', retail: 1350000, w: [[10, 1250000], [25, 1190000]], dealers: [0, 3], sold: 310, rating: 4.8 },
    { id: 22, cat: 'solar',   e: '⚡', c: '#fff3e0', u: 'pc',   ar: 'انفرتر هجين 6 كيلوواط', en: '6 kW hybrid inverter', retail: 1150000, w: [[10, 1060000], [25, 995000]], dealers: [3, 0], sold: 270, rating: 4.8 },
    { id: 23, cat: 'kitchen', e: '🍳', c: '#efebe9', u: 'pc',   ar: 'طقم طاوات غير لاصقة 5 قطع', en: 'Non-stick pan set, 5 pcs', retail: 35000, w: [[30, 28000], [80, 24000]], dealers: [1, 4], sold: 1320, rating: 4.6 },
    { id: 24, cat: 'kitchen', e: '🫖', c: '#e0f2f1', u: 'pc',   ar: 'سماور كهربائي 3 لتر', en: 'Electric samovar 3 L', retail: 30000, w: [[40, 24500], [100, 21000]], dealers: [4, 1], sold: 1980, rating: 4.7 }
  ],
  // Weekly / monthly family baskets: the dealer prices the basket by how many baskets are ordered in total
  baskets: [
    { id: 'b1', e: '🧺', c: '#ffebee', u: 'bsk', ar: 'سلة العائلة الأسبوعية', en: 'Weekly family basket', descAr: 'خضار وفواكه وبيض وخبز لعائلة من 5 أفراد', descEn: 'Fruit, veg, eggs and bread for a family of 5', retail: 45000, w: [[50, 38000], [150, 34000]], dealers: [5, 2], period: 'week' },
    { id: 'b2', e: '🛒', c: '#fff3e0', u: 'bsk', ar: 'سلة المواد الغذائية الشهرية', en: 'Monthly grocery basket', descAr: 'رز، زيت، سكر، شاي، طحين، معلبات', descEn: 'Rice, oil, sugar, tea, flour, canned food', retail: 120000, w: [[50, 104000], [150, 95000]], dealers: [0, 3], period: 'month' },
    { id: 'b3', e: '🧽', c: '#e3f2fd', u: 'bsk', ar: 'سلة المنظفات الشهرية', en: 'Monthly cleaning basket', descAr: 'مسحوق غسيل، صابون، معقم، مناديل', descEn: 'Washing powder, soap, sanitiser, tissues', retail: 55000, w: [[50, 47000], [150, 42500]], dealers: [1, 4], period: 'month' }
  ]
};

/* Lamma demo catalogue. Prices in Iraqi dinar (IQD).
   tiers: group price by number of people. tiers[0] is always 1 person = "buy alone".
   Replace this file with an API/JSON feed later; the app reads only window.LAMMA. */
window.LAMMA = {
  ver: '0.1',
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
  // e = emoji used for the light SVG product picture, c = picture background colour
  products: [
    { id: 1,  cat: 'grocery', e: '🍚', c: '#fff3e0', ar: 'رز بسمتي هندي فاخر 10 كغم', en: 'Premium Indian basmati rice 10 kg', tiers: [[1, 32000], [3, 27500], [5, 25000]], sold: 4120, merchants: 4, rating: 4.8 },
    { id: 2,  cat: 'grocery', e: '🫒', c: '#f1f8e9', ar: 'زيت زيتون بكر 1 لتر', en: 'Extra virgin olive oil 1 L', tiers: [[1, 14000], [3, 11500], [6, 9750]], sold: 1890, merchants: 3, rating: 4.7 },
    { id: 3,  cat: 'grocery', e: '🍵', c: '#fbe9e7', ar: 'شاي أسود سيلاني 500 غم', en: 'Ceylon black tea 500 g', tiers: [[1, 6500], [4, 5250], [8, 4500]], sold: 6300, merchants: 5, rating: 4.9 },
    { id: 4,  cat: 'grocery', e: '🧈', c: '#fffde7', ar: 'سمن نباتي 2 كغم', en: 'Vegetable ghee 2 kg', tiers: [[1, 9000], [3, 7750], [5, 7000]], sold: 2210, merchants: 3, rating: 4.6 },
    { id: 5,  cat: 'grocery', e: '🥚', c: '#efebe9', ar: 'بيض طازج طبقة 30 بيضة', en: 'Fresh eggs, tray of 30', tiers: [[1, 6000], [5, 5000], [10, 4500]], sold: 9800, merchants: 6, rating: 4.8 },
    { id: 6,  cat: 'fresh',   e: '🍊', c: '#fff3e0', ar: 'برتقال محلي صندوق 5 كغم', en: 'Local oranges, 5 kg box', tiers: [[1, 7500], [4, 6000], [8, 5000]], sold: 3150, merchants: 4, rating: 4.7 },
    { id: 7,  cat: 'fresh',   e: '🍅', c: '#ffebee', ar: 'طماطة طازجة 3 كغم', en: 'Fresh tomatoes 3 kg', tiers: [[1, 3500], [5, 2750], [10, 2250]], sold: 12040, merchants: 7, rating: 4.5 },
    { id: 8,  cat: 'fresh',   e: '🥔', c: '#efebe9', ar: 'بطاطا 5 كغم', en: 'Potatoes 5 kg', tiers: [[1, 4000], [5, 3250], [10, 2750]], sold: 8700, merchants: 6, rating: 4.6 },
    { id: 9,  cat: 'fresh',   e: '🍌', c: '#fffde7', ar: 'موز إكوادوري 2 كغم', en: 'Ecuador bananas 2 kg', tiers: [[1, 4500], [4, 3750], [8, 3250]], sold: 5400, merchants: 4, rating: 4.7 },
    { id: 10, cat: 'home',    e: '🧴', c: '#e3f2fd', ar: 'صابون سائل لليدين مضاد للبكتيريا 500 مل', en: 'Antibacterial hand wash 500 ml', tiers: [[1, 4000], [3, 2750], [6, 2150]], sold: 2020, merchants: 3, rating: 4.8 },
    { id: 11, cat: 'home',    e: '🧺', c: '#e8eaf6', ar: 'مسحوق غسيل أوتوماتيك 6 كغم', en: 'Automatic washing powder 6 kg', tiers: [[1, 15000], [3, 12500], [6, 10750]], sold: 3300, merchants: 4, rating: 4.7 },
    { id: 12, cat: 'home',    e: '🧻', c: '#fafafa', ar: 'مناديل ورقية 10 علب', en: 'Facial tissues, 10 boxes', tiers: [[1, 8000], [4, 6500], [8, 5500]], sold: 7600, merchants: 5, rating: 4.6 },
    { id: 13, cat: 'care',    e: '🪥', c: '#e0f7fa', ar: 'معجون أسنان عائلي 3 قطع', en: 'Family toothpaste, pack of 3', tiers: [[1, 6000], [3, 4750], [6, 4000]], sold: 2900, merchants: 3, rating: 4.7 },
    { id: 14, cat: 'care',    e: '🧼', c: '#fce4ec', ar: 'شامبو 1 لتر', en: 'Shampoo 1 L', tiers: [[1, 7000], [3, 5750], [5, 5000]], sold: 1750, merchants: 3, rating: 4.5 },
    { id: 15, cat: 'baby',    e: '👶', c: '#f3e5f5', ar: 'حفاضات أطفال مقاس 4 (60 قطعة)', en: 'Baby diapers size 4 (60 pcs)', tiers: [[1, 18000], [3, 15000], [6, 13000]], sold: 4400, merchants: 4, rating: 4.9 },
    { id: 16, cat: 'baby',    e: '🍼', c: '#e1f5fe', ar: 'حليب أطفال 800 غم', en: 'Baby formula 800 g', tiers: [[1, 22000], [3, 19500], [5, 18000]], sold: 2600, merchants: 3, rating: 4.8 },
    { id: 17, cat: 'elec',    e: '🔌', c: '#eceff1', ar: 'شاحن سريع 33 واط مع كيبل', en: '33 W fast charger with cable', tiers: [[1, 15000], [3, 11000], [6, 9000]], sold: 3900, merchants: 5, rating: 4.6 },
    { id: 18, cat: 'elec',    e: '🎧', c: '#ede7f6', ar: 'سماعات بلوتوث لاسلكية', en: 'Wireless Bluetooth earbuds', tiers: [[1, 25000], [3, 19000], [5, 16000]], sold: 2750, merchants: 4, rating: 4.5 },
    { id: 19, cat: 'elec',    e: '💡', c: '#fffde7', ar: 'مصباح LED قابل للشحن', en: 'Rechargeable LED lamp', tiers: [[1, 12000], [4, 9000], [8, 7500]], sold: 6100, merchants: 4, rating: 4.7 },
    { id: 20, cat: 'solar',   e: '☀️', c: '#fff8e1', ar: 'لوح شمسي 585 واط أصلي', en: 'Original 585 W solar panel', tiers: [[1, 130000], [5, 118000], [10, 110000]], sold: 840, merchants: 6, rating: 4.9 },
    { id: 21, cat: 'solar',   e: '🔋', c: '#e8f5e9', ar: 'بطارية ليثيوم 5 كيلوواط ساعة', en: 'Lithium battery 5 kWh', tiers: [[1, 1350000], [3, 1250000], [5, 1190000]], sold: 310, merchants: 5, rating: 4.8 },
    { id: 22, cat: 'solar',   e: '⚡', c: '#fff3e0', ar: 'انفرتر هجين 6 كيلوواط', en: '6 kW hybrid inverter', tiers: [[1, 1150000], [3, 1060000], [5, 995000]], sold: 270, merchants: 4, rating: 4.8 },
    { id: 23, cat: 'kitchen', e: '🍳', c: '#efebe9', ar: 'طقم طاوات غير لاصقة 5 قطع', en: 'Non-stick pan set, 5 pcs', tiers: [[1, 35000], [3, 28000], [5, 24000]], sold: 1320, merchants: 3, rating: 4.6 },
    { id: 24, cat: 'kitchen', e: '🫖', c: '#e0f2f1', ar: 'سماور كهربائي 3 لتر', en: 'Electric samovar 3 L', tiers: [[1, 30000], [3, 24500], [5, 21000]], sold: 1980, merchants: 4, rating: 4.7 }
  ],
  // Weekly / monthly family baskets (aggregated orders across families)
  baskets: [
    { id: 'b1', e: '🧺', c: '#ffebee', ar: 'سلة العائلة الأسبوعية', en: 'Weekly family basket', descAr: 'خضار وفواكه وبيض وخبز لعائلة من 5 أفراد', descEn: 'Fruit, veg, eggs and bread for a family of 5', tiers: [[1, 45000], [10, 38000], [25, 34000]], period: 'week' },
    { id: 'b2', e: '🛒', c: '#fff3e0', ar: 'سلة المواد الغذائية الشهرية', en: 'Monthly grocery basket', descAr: 'رز، زيت، سكر، شاي، طحين، معلبات', descEn: 'Rice, oil, sugar, tea, flour, canned food', tiers: [[1, 120000], [10, 104000], [25, 95000]], period: 'month' },
    { id: 'b3', e: '🧽', c: '#e3f2fd', ar: 'سلة المنظفات الشهرية', en: 'Monthly cleaning basket', descAr: 'مسحوق غسيل، صابون، معقم، مناديل', descEn: 'Washing powder, soap, sanitiser, tissues', tiers: [[1, 55000], [10, 47000], [25, 42500]], period: 'month' }
  ]
};

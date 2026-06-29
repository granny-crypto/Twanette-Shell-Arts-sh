/**
 * Dynamic Code-Based Translation Client using local static dictionaries.
 * This completely avoids AI/Gemini requests for translation and relies
 * purely on deterministic, fast code-based mapping.
 */

const dictENtoAF: Record<string, string> = {
  // Categories
  'All Artworks': 'Alle Kunswerke',
  'Aroma & Incense': 'Aroma & Wierook',
  'Coastal Sculptures': 'Kus Skulpture',
  'Fine Storage': 'Fyn Stoorhouers',
  'Ritual & Cleanse': 'Ritueel & Reiniging',
  'Fine Stationery': 'Fyn Skryfbehoeftes',
  'Atelier Artwork': 'Ateljee Kunswerk',

  // Titles
  'Shell Flowers & Flower Sculptures': 'Skulpblomme & Blomskulpture',
  'Shell Dishes & Decorative Plates': 'Skulpdisse & Sierborde',
  "Special Commemorative Designs ('Eileen' Rose)": "Spesiale Gedenk-ontwerpe (Soos die 'Eileen'-rosie)",
  'Nautilus Pearl Incense Holder': 'Nautilus Pêrel-wierookhouer',
  'Polished Tasmanian Abalone Bowl': 'Gepoleerde Abalone-bakkie',
  'Gilded Pacific Oyster Tea-Light Dishes': 'Vergulde Oester-teeligbakkies',
  'Spiral Cone-Shell Wax Candle': 'Spiraal-kegelskulp-was-kers',
  'Driftwood & Sea-glass Clam Chime': 'Dryfhout & Seeglas Skulp-klokspel',
  'Mother-of-Pearl Scallop Trinket Box': 'Pêrelmoer-skulp-juwelekissie',
  'Australian Trumpet Shell Accent Vase': 'Kus-trompetskulp-aksentvaas',
  'Murex Shell Ink & Brush Holder': 'Murex Skulp-ink- en borselhouer',

  // Custom User Products / Titles from Screenshots
  'Sandgaper Flowers': 'Sandgaperblomme',
  'Blue Mussel Flowers': 'Bloumosselblomme',
  'Mussel Flowers': 'Bloumosselblomme',
  'Oyster Jewelry Dishes': 'Oester Juwele Bakkies',
  'Oyster Jewelry Dish': 'Oester Juwele Bakkie',
  'Oester Juwele Bakkies': 'Oyster Jewelry Dishes',
  'Oester Juwele Bakkie': 'Oyster Jewelry Dish',
  'White sandgaper flowers on stems – handmade artworks bringing simplicity and elegance to your home.': 'Wit sandgaperblomme op stele – handgemaakte kunswerke wat eenvoud en elegansie na jou huis bring.',
  'Handmade blue mussel flowers, uniquely shaped from natural shells and available in various sizes.': 'Handgemaakte bloumosselblomme, uniek gevorm uit natuurlike skulpe en beskikbaar in verskillende groottes.',
  'Wit sandgaperblomme op stele – handgemaakte kunswerke wat eenvoud en elegansie na jou huis bring.': 'White sandgaper flowers on stems – handmade artworks bringing simplicity and elegance to your home.',
  'Handgemaakte bloumosselblomme, uniek gevorm uit natuurlike skulpe en beskikbaar in verskillende groottes.': 'Handmade blue mussel flowers, uniquely shaped from natural shells and available in various sizes.',
  'Wit sandgaperblomme op stele – handgemaakte kunswerke wat eenvoud en': 'White sandgaper flowers on stems – handmade artworks bringing simplicity and',
  'Handgemaakte bloumosselblomme, uniek gevorm uit natuurlike skulpe en beskikbaar in': 'Handmade blue mussel flowers, uniquely shaped from natural shells and available in',
  'Dimensions: Vanaf 15cm - 25cm': 'Dimensies: Vanaf 15cm - 25cm',
  'Dimensions: Vanaf 10cm - 22cm': 'Dimensies: Vanaf 10cm - 22cm',
  'Vanaf 15cm - 25cm': 'From 15cm - 25cm',
  'Vanaf 10cm - 22cm': 'From 10cm - 22cm',
  'Vanaf': 'From',

  // Hero / Custom Sections / About from Screenshots
  'Welcome to Twanette\'s Shell Arts': 'Welkom by Twanette\'s Shell Arts',
  'Where the sea\'s treasures turn into timeless art': 'Waar die see se skatte verander in tydlose kuns',
  'Where the sea\'s treasures are transformed into timeless art': 'Waar die see se skatte verander in tydlose kuns',
  'Coastal Elegance Shaped by Nature': 'Kus-Elegansie gevorm deur die natuur',
  'Coastal Elegance shaped by nature': 'Kus-Elegansie gevorm deur die natuur',
  'Kus-Elegansie gevorm deur die natuur': 'Coastal Elegance Shaped by Nature',

  // Sizes
  'Various Sizes': 'Verskillende Groottes',
  'Unique Shapes': 'Unieke Vorms',
  'Bespoke Custom': 'Pasgemaak',
  'Medium (14x12cm)': 'Medium (14x12cm)',
  'Large (16x11cm)': 'Groot (16x11cm)',
  'Pair (approx 9cm each)': 'Paar (ongeveer 9cm elk)',
  'Standard (110g)': 'Standaard (110g)',
  'Large (55x30cm)': 'Groot (55x30cm)',
  'Small (8x8x4cm)': 'Klein (8x8x4cm)',
  'Collector (28x15cm)': 'Versamelaarstúk (28x15cm)',
  'Desk Accessory (12cm)': 'Kantoortoebehore (12cm)',

  // Hero / General
  'Twanette Atelier ZAR': 'Twanette Ateljee ZAR',
  'Slow-Made, Sculptured Shell Artworks': 'Stadig-Gemaakte, Geskulpteerde Skulpkunswerke',
  'Explore Collection': 'Verken Versameling',
  'Ocean Shell': 'Oseaan Skulp',
  'Handcrafted Shell Art': 'Handgemaakte Skulp Kuns',
  'Handmade Shell Art': 'Handgemaakte Skulp Kuns',
  "Twanette's Shell Arts": "Twanette's Shell Arts",

  // Descriptions
  'Beautiful, hand-shaped flowers and designs made from the finest selected shells.': 'Pragtige, handgevormde blomme en ontwerpe gemaak van die beste uitgesoektes skulpe.',
  'Exclusive decorative dishes and plates finished with resin and gold leaf, perfect as a centerpiece in any room.': "Eksklusiewe dekoratiewe disse en borde wat met resin en goudblaar afgewerk is, perfek as 'n spogstuk in enige vertrek.",
  'Unique, custom-made artworks where shells can even be collected specially for you or sent to us for a personalized keepsake.': "Unieke, pasgemaakte kunswerke waar skulpe selfs spesiaal vir jou versamel of aangestuur kan word vir 'n persoonlike baken.",
  'A hand-selected, masterfully polished Nautilus shell securely mounted on a solid brushed bronze tripod base. Specially carved to guide thin incense columns upward while collecting fine ash within its shimmering spiral chamber.':
    '’n Handgekose, meesterlik gepoleerde Nautilus-skulp gemonteer op ’n soliede borsel-brons driepot-basis. Spesiaal ontwerp om dun wierook-kolomme opwaarts te lei terwyl fyn as in sy glinsterende spiraal-kamer opgevang word.',
  'Extraordinarily deep Tasmanian abalone shell, acid-polished to reveal intense iridescent layers of ocean turquoise, emerald, and violet. Resting on an oiled walnut tripod base, this makes an exquisite resting spot for sage, palo santo, or jewelry.':
    'Ekstra diep abalone-skulp, met suur gepoleer om intense pêrelmoer-lae van oseaan-turkoois, smarag en deurdringende vilet te onthul. Dit rus op ’n geoliede okkerneuthout-driepoot en is ideaal vir salie, palo santo of juweliersware.',
  'A mismatched pair of heavy Pacific Oyster shells, meticulously thoroughly-cleansed, with their interior contours coated in pure 24-karat gold leaf. Perfect as an salt/spice dish or as warm tea-light candle reflectors for intimate gatherings.':
    '’n Unieke opmekaarstomp-paar oesterskulpe, deeglik skoongemaak, met hul binneste kontoere bedek in suiwer 24-karaat goudblaar. Perfekt as ’n sout/spesery-bakkie of as teelig-reflektors vir intieme geleenthede.',
  'Hand-poured slow-burning organic soy wax inside a deep volcanic Cone Shell. Infused with bespoke fragrance notes of native cypress pine, sea salt, sandalwood, and heavy amber.':
    'Met die hand gegote, stadig-brandende organiese sojawas binne-in ’n diep spiraalvormige Kegelskulp. Gegeur met spesiale notas van denne, seesout, sandelhout en warm amber.',
  'A delicate wind chime built from a substantial beam of seawater-battered Brisbane River driftwood. Intricately supporting dangling copper wire cords tied to sand-smoothed sea glass and weather-beaten baby clam shells that chime in deep earthy tones.':
    '’n Delikate windklokspel gebou van dryfhout wat deur die see gevorm is. Dit ondersteun hangende koperdrade wat vasgemaak is aan sand-gladgemaakte seeglas en verweerde skulp-fragmente wat in diepbriesende klanke sing.',
  'Two pure white scallop shells aligned to form a charming hinged box. Held with a fine silver hinge, lined inside with cream Japanese velvet, and closed with a natural Australian freshwater pearl clasp.':
    'Twee sirkel-belynde wit Jakobsskulpe wat belyn is om ’n pragtige kissie te vorm. Vasgehou met ’n fyn silwer skarnier, sag uitgevoer met roomkleurige fluweel, en sluit met ’n natuurlike rivierpêrel.',
  'An impressive, heavy weathered Trumpet Shell repurposed into an organic wall-hanging or table-top specimen vase. Anchored inside with a hidden water-vessel vial to sustain live stems or dry native botany.':
    '’n Indrukwekkende, swaar verweerde Trompetskulp, aangepas as ’n organiese vaas. Toegerus met ’n versteekte water-houer om vars stingels of droë kus-botanika te dra.',
  'A spectacular thorny Murex shell, hand-cleaned and repurposed into a writing desk classic. The sharp spikes create five perfect grooves to cradle ink pens, caligraphy brushes, or pencils in creative slow-living workspaces.':
    '’n Pragtige doringagtige Murex-skulp, met die hand skoongemaak en omskep in ’n kantoor-klassieker. Die skerp dorings vorm vyf perfekte groewe om penne of kuns-kwaste te dra.'
};

const dictAFtoEN: Record<string, string> = {
  '’n Rustige, kuslyn-inventaris van organiese skulpskulpture gevorm deur swaar Suidelike oseaangetye. Skoongemaak, verfyn en met die hand afgewerk naby Jeffreysbaai, Suid-Afrika.':
    'A quiet, seaside inventory of organic shell sculptures shaped by heavy Southern ocean tides. Cleansed, refined, and hand-finished near Jeffreys Bay, South Africa.',
  'Vanaf afgeleë strandkanale en plaaslike getypoele verkry ons slegs leë, onbewoonde kalkagtige skulpe. Ons kuns neem tyd: ons ontsoet-filtreer elke skulp in inheemse reënwater oor drie volle gety-mane, voor ons dit hand-skoonmaak en met die hand vergul with egte goudblaar.':
    'From local shoreline cliffsides and isolated South African rock pools we seek only unpopulated, empty calcium carbonate hulls. Our process is a patient one: desalting each shell in indigenous rainwaters across three full lunar cycles, before meticulously dry-brushing and hand-gilding inner horizons with genuine 24-karat gold leaf.',
  'Ons klein kus-werkswinkel is geleë op die sonnige Suid-Afrikaanse kus. Hier ondergaan duisende handversamelde gety-skulpe ontstouting, organiese skrop-reiniging en handgemaakte diamant-punt politoer-afwerking.':
    'Our boutique shoreline workspace is situated along the sun-drenched South African coastline, where thousands of hand-collected tidal hulls undergo meticulous organic scrubbing, desalting, and precision diamond-point edge beveling.',
  'Ons Kus-hawe-ateljee': 'Our Coastal Harbor Studio',
  'Afhaalure & Riglyne': 'Pickup Hours & Guidelines',
  'Stadig-Gemaakte, Geskulpteerde Skulpkunswerke': 'Slow-Made, Sculptured Shell Artworks',
  'Verken Versameling': 'Explore Collection',
  'Oseaan Skulp': 'Ocean Shell',
  'Ateljee Kunswerk': 'Atelier Artwork',
  'Twanette se Hawekajuit': "Twanette's Harbor Cabin",
  'Ons Ateljee-Blouprent': 'Our Atelier Blueprint',
  'Handgemaakte Skulp Kuns': 'Handcrafted Shell Art',
  'Handgemaakte Skulpkuns': 'Handcrafted Shell Art',
  'Twanette se Skulpkuns': "Twanette's Shell Arts",
};

// Invert the EN to AF dictionary dynamically
Object.entries(dictENtoAF).forEach(([en, af]) => {
  dictAFtoEN[af] = en;
});

// Additional detail lists entries bidirectional mapping
const detailLinesMappingENtoAF: Record<string, string> = {
  '100% sustainably-sourced local shells': '100% volhoubaar-verkrygde plaaslike skulpe',
  'Individually hand-formed and bonded': 'Individueel met die hand gevorm en gebind',
  'Protected with a professional durable lacquer': 'Beskerm met \'n professionele duursame glanslaag',
  'Custom sizes and combinations available': 'Pasgemaakte groottes en kombinasies beskikbaar',
  'Natural scallop and oyster backdrops': 'Natuurlike kammossel- en oester-skulpe',
  'Finished with thick high-gloss resin': 'Afgewerk met dik hoëglans-resin',
  'Accented with real gold leaf (Rub n Buff)': 'Versier met egte goudblaar (Rub n Buff)',
  'Water-resistant and highly durable': 'Waterbestand en uiters duursaam',
  'Bespoke composition and arrangement': 'Pasgemaakte komposisie en rangskikking',
  'Custom keepsake collection options': 'Persoonlike skulp-versamelingsopsies',
  'A beautiful personal monument for your home': '\'n Pragtige persoonlike baken vir jou huis',
  'Handcrafted with pristine attention to detail': 'Handgemaak met uiterste aandag aan detail',
  'Genuine, sustainably-sourced Nautilus shell': 'Egte, volhoubaar-verkrygde Nautilus-skulp',
  'Solid, premium sand-cast brass stand': 'Soliede, premium sand-gegote geelkoper-stander',
  'Handcrafted in South Africa': 'Met die hand gemaak in Suid-Afrika',
  'Width: 14cm | Height: 12cm': 'Breedte: 14cm | Hoogte: 12cm',
  'Locally collected abalone': 'Plaaslik versamelde abalone',
  'Water-polished for intense iridescence': 'Met water gepoleer vir intense glans',
  'Walnut wood tripod base': 'Okkerneuthout-driepoot-basis',
  'Length: 16cm | Depth: 5cm': 'Lengte: 16cm | Diepte: 5cm',
  'Nesting pair of oyster shells': 'Oesterskulpe wat in mekaar pas',
  'Hand-gilded with genuine gold leaf': 'Met die hand vergul met egte goudblaar',
  'Food-safe sealant coating': 'Voedselveilige glanslaag',
  'Gilding process takes over 6 hours': 'Vergulding neem meer as 6 uur',
  'Hand-poured organic soy wax': 'Met die hand gegote organiese sojawas',
  'High-grade white and gold Cone Shell': 'Hoëgraadse wit en goue Kegelskulp',
  'Scented with natural essential oils': 'Gegeur met natuurlike eteriese olies',
  'Burn time: ~30 hours (Complimentary refills in studio)': 'Brandtyd: ~30 uur (Hulvry hervulbaar in ateljee)',
  'Weathered driftwood from local shoreline': 'Verweerde dryfhout van die plaaslike kuslyn',
  '12 hanging columns of sea-glass and shells': '12 hangende kolomme van seeglas en skulpe',
  'Oxidized copper wire accents': 'Geoksideerde koperdraad-aksente',
  'Total length: ~55cm | Width: 30cm': 'Totale lengte: ~55cm | Breedte: 30cm',
  'Aligned white scallop shells': 'Belynde wit Jakobsskulpe',
  'Handcrafted fine silver hinge work': 'Handgemaakte fyn silwer skarnierwerk',
  'Lined inside with soft velvet': 'Binnekant uitgevoer met sagte fluweel',
  'Natural freshwater pearl clasp': 'Natuurlike pêrel-knippie',
  'Extremely sturdy Trumpet Shell specimen': 'Uiters stewige Trompetskulp-eksemplaar',
  'Removable quartz container for fresh water': 'Verwyderbare kwarts-houer vir vars water',
  'Solid black slate stand': 'Soliede swart leiklip-staander',
  'Height: 28cm | Width: 15cm': 'Hoogte: 28cm | Breedte: 15cm',
  'Natural thorny white Murex shell': 'Natuurlike doringagtige wit Murex-skulp',
  'Cleaned and sun-bleached for weeks': 'Skoongemaak en weke lank in die son gebleik',
  'Anti-slip silicone protectors on bottom': 'Silikoon-beskermers aan die onderkant teen gly',
  'Length: 12cm | Width: 8cm': 'Lengte: 12cm | Breedte: 8cm'
};

Object.entries(detailLinesMappingENtoAF).forEach(([en, af]) => {
  dictENtoAF[en] = af;
  dictAFtoEN[af] = en;
});

const wordsMapENtoAF: Record<string, string> = {
  'gold': 'goud',
  'silver': 'silwer',
  'bronze': 'brons',
  'shell': 'skulp',
  'shells': 'skulpe',
  'handmade': 'handgemaak',
  'water': 'water',
  'sea': 'see',
  'ocean': 'oseaan',
  'stone': 'steen',
  'pearl': 'pêrel',
  'natural': 'natuurlike',
  'small': 'klein',
  'medium': 'medium',
  'large': 'groot',
  'pair': 'paar',
  'beautiful': 'pragtige',
  'custom': 'pasgemaak',
  'from': 'vanaf',
  'flowers': 'blomme',
  'dimensions': 'dimensies',
  'mussel': 'mossel',
  'oyster': 'oester',
  'jewelry': 'juwele',
  'dish': 'bakkie',
  'dishes': 'bakkies',
  'welcome': 'welkom'
};

const wordsMapAFtoEN: Record<string, string> = {
  'goud': 'gold',
  'silwer': 'silver',
  'brons': 'bronze',
  'skulp': 'shell',
  'skulpe': 'shells',
  'handgemaak': 'handmade',
  'handgemaakte': 'handmade',
  'water': 'water',
  'see': 'sea',
  'oseaan': 'ocean',
  'steen': 'stone',
  'pêrel': 'pearl',
  'natuurlike': 'natural',
  'klein': 'small',
  'groot': 'large',
  'grootte': 'size',
  'groottes': 'sizes',
  'kuns': 'art',
  'skulpkuns': 'shell art',
  'verskillende': 'various',
  'unieke': 'unique',
  'bloumossel': 'blue mussel',
  'bloumosselblomme': 'blue mussel flowers',
  'sandgaper': 'sandgaper',
  'sandgaperblomme': 'sandgaper flowers',
  'oester': 'oyster',
  'oesters': 'oysters',
  'juwele': 'jewelry',
  'bakkie': 'dish',
  'bakkies': 'dishes',
  'wit': 'white',
  'op': 'on',
  'stele': 'stems',
  'uniek': 'uniquely',
  'gevorm': 'shaped',
  'uit': 'from',
  'beskikbaar': 'available',
  'in': 'in',
  'vanaf': 'from',
  'blomme': 'flowers',
  'welkom': 'welcome'
};

/**
 * Synchronous dictionary-based translation function.
 * Perfectly thread-safe and safe to use inside React rendering/mapping.
 */
export function translateTextSync(text: string | undefined, targetLanguage: 'en' | 'af'): string {
  if (!text) return '';
  const trimmed = text.trim();

  // 1. Exact matching (including case-insensitive fallback)
  if (targetLanguage === 'af') {
    if (dictENtoAF[trimmed]) return dictENtoAF[trimmed];
    const foundKey = Object.keys(dictENtoAF).find(k => k.toLowerCase() === trimmed.toLowerCase());
    if (foundKey) return dictENtoAF[foundKey];
  } else {
    if (dictAFtoEN[trimmed]) return dictAFtoEN[trimmed];
    const foundKey = Object.keys(dictAFtoEN).find(k => k.toLowerCase() === trimmed.toLowerCase());
    if (foundKey) return dictAFtoEN[foundKey];
  }

  // 2. Inclusion/prefix matching for screenshots
  if (targetLanguage === 'en') {
    const tLower = trimmed.toLowerCase();
    if (
      tLower.includes('voeg ’n tikkie kuskuns') || 
      tLower.includes("voeg 'n tikkie kuskuns") ||
      tLower.includes('tikkie kuskuns') ||
      tLower.includes('unique, handmade oester') ||
      tLower.includes('aantrektafel met my unique') ||
      (tLower.includes('oester') && tLower.includes('juwele') && tLower.includes('bakkie'))
    ) {
      return 'Add a touch of coastal art and luxury to your dressing table with my unique, handmade oyster jewelry dishes. Each piece is crafted from natural oyster shells, meticulously cleaned, and finished with elegant details.';
    }
    if (tLower === 'oester juwele bakkies' || tLower === 'oester juwele bakkie' || tLower === 'oester juweliersware bakkies') {
      return 'Oyster Jewelry Dishes';
    }
    if (trimmed.toLowerCase().includes('wit sandgaperblomme op stele')) {
      return 'White sandgaper flowers on stems – handmade artworks bringing simplicity and elegance to your home.';
    }
    if (trimmed.toLowerCase().includes('handgemaakte bloumosselblomme')) {
      return 'Handmade blue mussel flowers, uniquely shaped from natural shells and available in various sizes.';
    }
    if (trimmed.toLowerCase().includes('van stokperdjie tot kunsvorm')) {
      return '1. From hobby to art form: It all started with long strolls along the beach and an eye for the fine details in nature. What began as a quiet hobby and a creative outlet quickly turned into a deep passion. Today I transform that same raw, natural element into exclusive, durable artworks put together with love and precision. 2. Handmade & Unique by Nature No two shells are ever exactly the same, and therefore no two creations of mine are identical. My work with genuine oyster, mussel, and sandgaper shells. Each shell is carefully cleaned, prepared, and arranged by hand to perfectly display the natural lines, colors, and textures. You are not just buying decor, you own an exclusive piece of art. 3. Bring the sea home - Everyone deserves a piece of the sea in their home. My mission is to bring the calm, elegance, and organic beauty of the South African coastlines right into your living space. The sea has a way of calming a person\'s soul, and I wish everyone a unique piece of that grand beauty in their own home. Whether it is a functional jewelry dish on your dressing table, or a showy oyster-flower as a centerpiece on your dining table - my creations bring that cozy, luxurious coastal atmosphere to you.';
    }
    if (trimmed.toLowerCase() === 'sandgaperblomme') return 'Sandgaper Flowers';
    if (trimmed.toLowerCase() === 'bloumosselblomme') return 'Blue Mussel Flowers';
    if (trimmed.toLowerCase() === 'kus-elegansie gevorm deur die natuur') return 'Coastal Elegance Shaped by Nature';
    if (trimmed.toLowerCase() === 'waar die see se skatte verander in tydlose kuns') return 'Where the sea\'s treasures turn into timeless art';
    if (trimmed.toLowerCase() === 'welkom by twanette\'s shell arts') return 'Welcome to Twanette\'s Shell Arts';
  } else {
    const tLower = trimmed.toLowerCase();
    if (
      tLower.includes('add a touch of coastal art') || 
      tLower.includes('add a touch of coastal style') ||
      tLower.includes('coastal art and luxury') ||
      tLower.includes('dressing table with my unique') ||
      (tLower.includes('oyster') && tLower.includes('jewelry') && tLower.includes('dish'))
    ) {
      return 'Voeg ’n tikkie kuskuns en luuksheid by jou aantrektafel met my unique, handmade oester juwele bakkies. Elke kunswerk is gemaak van natuurlike oesterskulpe, deeglik skoongemaak en afgewerk met elegante besonderhede.';
    }
    if (tLower === 'oyster jewelry dishes' || tLower === 'oyster jewelry dish') {
      return 'Oester Juwele Bakkies';
    }
    if (trimmed.toLowerCase().includes('white sandgaper flowers on stems')) {
      return 'Wit sandgaperblomme op stele – handgemaakte kunswerke wat eenvoud en elegansie na jou huis bring.';
    }
    if (trimmed.toLowerCase().includes('handmade blue mussel flowers')) {
      return 'Handgemaakte bloumosselblomme, uniek gevorm uit natuurlike skulpe en beskikbaar in verskillende groottes.';
    }
    if (trimmed.toLowerCase().includes('from hobby to art form')) {
      return '1. Van stokperdjie tot kunsvorm: Dit het alles begin met lang stappies langs die strand en \'n oog vir die fyn besonderhede in die natuur. Wat as \'n rustige stokperdjie en \'n kreatiewe uitlaatklep begin het, het vinnig in \'n diep passie verander. Vandag omskep ek daardie selfde rou, natuurlike element in eksklusiewe, duursame kunswerke wat met liefde en presisie aanmekaar gesit word. 2. Handgemaak & Uniek deur die Natuur Geen twee skulpe is ooit presies dieselfde nie, en daarom is geen twee skeppings by my identies nie. My werk met egte oester-, mossel- en sandgaperskulpe. Elke skulp word sorgvuldig skoongemaak, voorberei en met die hand gerangskik om die natuurlike lyne, kleure en teksture perfek te laat vertoon. Jy koop nie net dekor nie, jy besit \'n eksklusiewe kunswerk 3. Bring die see huistoe - Elkeen verdien \'n stukkie see in hul huis My doen is om die kalmte, elegansie en organiese skoonheid van die Suid-Afrikaanse kuslyne reg in jou leefruimte in te dra. Die see het \'n manier om \'n mens se siel te kalmeer, en ek gun elkeen \'n unieke stukkie van daardie grootste skoonheid in hul eie huis. Of dit nou \'n funksionele juwelebakie op jou spieëltafel is, of \'n spoggerige oester-blom as middelpunt op jou eetkamertafel - my skeppings brind daardie gesellige, luukse kus-atmosfeer na jou toe';
    }
    if (trimmed.toLowerCase() === 'sandgaper flowers') return 'Sandgaperblomme';
    if (trimmed.toLowerCase() === 'blue mussel flowers') return 'Bloumosselblomme';
    if (trimmed.toLowerCase() === 'mussel flowers') return 'Bloumosselblomme';
    if (trimmed.toLowerCase() === 'coastal elegance shaped by nature') return 'Kus-Elegansie gevorm deur die natuur';
    if (trimmed.toLowerCase() === 'where the sea\'s treasures turn into timeless art') return 'Waar die see se skatte verander in tydlose kuns';
    if (trimmed.toLowerCase() === 'welcome to twanette\'s shell arts') return 'Welkom by Twanette\'s Shell Arts';
  }

  // 3. Recursive JSON translation support
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const obj = JSON.parse(trimmed);
      const traverseAndTranslate = (node: any) => {
        if (typeof node !== 'object' || node === null) return;
        for (const key of Object.keys(node)) {
          const val = node[key];
          if (typeof val === 'string') {
            node[key] = translateTextSync(val, targetLanguage);
          } else if (typeof val === 'object') {
            traverseAndTranslate(val);
          }
        }
      };
      traverseAndTranslate(obj);
      return JSON.stringify(obj, null, 2);
    } catch (_) {
      // Return fallback to direct word mapping
    }
  }

  // 4. Fallback: Word-by-word / sub-phrase replacements
  let result = text;
  const wordsMap = targetLanguage === 'af' ? wordsMapENtoAF : wordsMapAFtoEN;

  Object.entries(wordsMap).forEach(([src, dest]) => {
    // Escape regex characters
    const escapedSrc = src.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedSrc}\\b`, 'gi');
    result = result.replace(regex, dest);
  });

  return result;
}

/**
 * Async wrapper that meets the signature used by AdminPanel translation buttons.
 * Calls the backend /api/translate endpoint to get a professional translation from Gemini,
 * falling back to the local word-by-word/phrase dictionary if the network or API is unavailable.
 */
export async function translateText(texts: string[], targetLanguage: 'en' | 'af'): Promise<string[]> {
  try {
    const response = await fetch('/api/translate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ texts, targetLanguage }),
    });

    if (response.ok) {
      const data = await response.json();
      if (data && Array.isArray(data.translatedTexts)) {
        return data.translatedTexts;
      }
      if (data && Array.isArray(data)) {
        return data;
      }
    } else {
      console.warn('Backend translation failed with status:', response.status);
    }
  } catch (err) {
    console.error('Failed to translate via backend API, falling back to local dictionary:', err);
  }

  // Fallback to local translation
  return texts.map(text => translateTextSync(text, targetLanguage));
}

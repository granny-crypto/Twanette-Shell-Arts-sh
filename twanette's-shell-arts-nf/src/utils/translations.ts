import { Product, Story, CustomSection, SiteConfig } from '../types';
import { translateTextSync } from './translationClient';

export type Language = 'af' | 'en';

export type TranslationKey =
  | 'sustainable_top_bar'
  | 'slow_made_ocean_art'
  | 'shop'
  | 'our_story'
  | 'ocean_journal'
  | 'log_in'
  | 'register'
  | 'my_account'
  | 'welcome'
  | 'explore_collection'
  | 'original'
  | 'add_to_bag'
  | 'all_artworks'
  | 'view_bag'
  | 'shopping_bag'
  | 'bag_empty'
  | 'total'
  | 'checkout_title'
  | 'proceed_whatsapp'
  | 'pickup_inst'
  | 'full_name'
  | 'phone_number'
  | 'delivery_address'
  | 'custom_notes'
  | 'shipping_option'
  | 'or_delivery'
  | 'atelier_pickup'
  | 'send_whatsapp'
  | 'guest_notice'
  | 'continue_guest'
  | 'please_login_first'
  | 'do_not_caution'
  | 'collector_portal'
  | 'create_account'
  | 'my_slowmade_acc'
  | 'orders'
  | 'wishlist'
  | 'profile_settings'
  | 'save_alterations'
  | 'size'
  | 'logout'
  | 'demo_credentials'
  | 'demo_text'
  | 'no_orders'
  | 'no_orders_sub'
  | 'wishlist_empty'
  | 'wishlist_empty_sub'
  | 'guest_warning_text'
  | 'original_title'
  | 'shell_arts'
  | 'cart_added_toast'
  | 'admin_panel_title';

export const TRANSLATIONS: Record<Language, Record<TranslationKey, string>> = {
  af: {
    sustainable_top_bar: '★ VOLHOUBAAR VERSAMELDE KUSLYN KUNS & SKULPTURE',
    slow_made_ocean_art: '★ STADIG-GEMAAKTE OSEAAN KUNS',
    shop: 'Winkel',
    our_story: 'Ons Storie',
    ocean_journal: 'Oseaan Joernaal',
    log_in: 'Meld Aan',
    register: 'Registreer',
    my_account: 'My Rekening',
    welcome: 'Welkom',
    explore_collection: 'Verken Versameling',
    original: 'Oorspronklik',
    add_to_bag: 'Voeg by Sak',
    all_artworks: 'Alle Kunswerke',
    view_bag: 'Inkopiesak',
    shopping_bag: 'Inkopiesak',
    bag_empty: 'Jou inkopiesak is tans leeg',
    total: 'Totaal',
    checkout_title: 'Atelier Bestelling',
    proceed_whatsapp: 'Gaan Voort na Veilige Whatsapp-Betaling',
    pickup_inst: 'Afhaal Instruksies & Riglyne',
    full_name: 'Volle Naam (Versamelaar)',
    phone_number: 'Selfoonnommer',
    delivery_address: 'Aflewerings- of Afhaaladres',
    custom_notes: 'Spesiale Notas vir Twanette',
    shipping_option: 'Kies Verskepingsopsie',
    or_delivery: 'Koerier binne Suid-Afrika',
    atelier_pickup: 'Afhaal by Jeffreysbaai-Atelier',
    send_whatsapp: 'Stuur Bestelling via Whatsapp-boodskap',
    guest_notice: 'Gas Sessie Kennisgewing',
    continue_guest: 'Gaan Voort as Gas',
    please_login_first: 'Meld Aan / Registreer Eers',
    do_not_caution: 'Moenie my weer waarsku gedurende hierdie sessie nie',
    collector_portal: 'Atelier Versamelaar-portaal',
    create_account: 'Skep Versamelaar-rekening',
    my_slowmade_acc: 'My Stadig-Gemaakte Rekening',
    orders: 'Bestellings',
    wishlist: 'Wenslys',
    profile_settings: 'Profiel Instellings',
    save_alterations: 'Stoor Profiel Wysigings',
    size: 'GROOTTE',
    logout: 'Teken Uit',
    demo_credentials: 'Demonstrasie Toegang:',
    demo_text: 'Sleutel e-pos "slowmade@atelier.com" en wagwoord "twanette" in vir \'n kuns-versamelaar demo.',
    no_orders: 'Geen Vorige Bestellings',
    no_orders_sub: 'Jou voltooide betellings sal hier verskyn vir maklike rekordhouding en koördinering.',
    wishlist_empty: 'Jou Wenslys is Leeg',
    wishlist_empty_sub: 'Klik op die klein goue hartjie by enige kunswerk om dit by te hou!',
    guest_warning_text: '⚠️ Gas-inkopie-items en wenslyste word nie permanent op ander toestelle of na die skoonmaak van die blaaier-geheue gestoor nie. Meld aan om jou seleksies permanent te bewaar.',
    original_title: 'Oorspronklike Skulpkunswerk',
    shell_arts: 'Skulpkuns',
    cart_added_toast: 'by inkopiesak gevoeg!',
    admin_panel_title: 'Atelier Administrasie Paneel'
  },
  en: {
    sustainable_top_bar: '★ SUSTAINABLY COLLECTED SHORELINE ART & SCULPTURES',
    slow_made_ocean_art: '★ SLOW-MADE OCEAN ART',
    shop: 'Shop',
    our_story: 'Our Story',
    ocean_journal: 'Ocean Journal',
    log_in: 'Log In',
    register: 'Register',
    my_account: 'My Account',
    welcome: 'Welcome',
    explore_collection: 'Explore Collection',
    original: 'Original',
    add_to_bag: 'Add to Bag',
    all_artworks: 'All Artworks',
    view_bag: 'View Bag',
    shopping_bag: 'Shopping Bag',
    bag_empty: 'Your shopping bag is currently empty',
    total: 'Total',
    checkout_title: 'Atelier Checkout',
    proceed_whatsapp: 'Proceed to Secure Whatsapp Checkout',
    pickup_inst: 'Pick-Up Hours & Guidelines',
    full_name: 'Full Name (Collector)',
    phone_number: 'Contact Phone Number',
    delivery_address: 'Collection or Delivery Address',
    custom_notes: 'Special Notes / Bespoke Requests',
    shipping_option: 'Select Shipping Option',
    or_delivery: 'Courier Delivery (South Africa)',
    atelier_pickup: 'Atelier Collection (Jeffreys Bay)',
    send_whatsapp: 'Send Request via Whatsapp-message',
    guest_notice: 'Guest Session Notice',
    continue_guest: 'Continue as Guest',
    please_login_first: 'Log In / Sign In First',
    do_not_caution: 'Do not caution me during this session',
    collector_portal: 'Atelier Collector Portal',
    create_account: 'Create Collector Account',
    my_slowmade_acc: 'My Slow-Made Account',
    orders: 'Orders',
    wishlist: 'Wishlist',
    profile_settings: 'Profile Settings',
    save_alterations: 'Save Profile Alterations',
    size: 'SIZE',
    logout: 'Log Out',
    demo_credentials: 'Demo Credentials:',
    demo_text: 'Enter email "slowmade@atelier.com" and password "twanette" for a premium collector demo.',
    no_orders: 'No Checkout Records',
    no_orders_sub: 'Your assembled checkout packages will reside here for personal log lookup.',
    wishlist_empty: 'Your Wishlist is Empty',
    wishlist_empty_sub: 'Save elegant shoreline artwork using the golden heart emblem to track availability!',
    guest_warning_text: '⚠️ Guest cart items, purchase records, and favored wishlists will not be saved across multiple devices or cleared browser cache. Log in to permanently persist your selections.',
    original_title: 'Original Shell Artwork',
    shell_arts: 'Shell Arts',
    cart_added_toast: 'added to bag!',
    admin_panel_title: 'Atelier Administration Panel'
  }
};

/**
 * Translates categories dynamically where appropriate.
 */
export function getTranslatedCategory(category: string, lang: Language): string {
  const mappingENtoAF: Record<string, string> = {
    'All Artworks': 'Alle Kunswerke',
    'Aroma & Incense': 'Aroma & Wierook',
    'Coastal Sculptures': 'Kus Skulpture',
    'Fine Storage': 'Fyn Stoorhouers',
    'Ritual & Cleanse': 'Ritueel & Reiniging',
    'Fine Stationery': 'Fyn Skryfbehoeftes',
    'Atelier Artwork': 'Ateljee Kunswerk'
  };

  const mappingAFtoEN: Record<string, string> = {
    'Alle Kunswerke': 'All Artworks',
    'Aroma & Wierook': 'Aroma & Incense',
    'Kus Skulpture': 'Coastal Sculptures',
    'Fyn Stoorhouers': 'Fine Storage',
    'Ritueel & Reiniging': 'Ritual & Cleanse',
    'Fyn Skryfbehoeftes': 'Fine Stationery',
    'Ateljee Kunswerk': 'Atelier Artwork'
  };

  let result = category;
  if (lang === 'af') {
    result = mappingENtoAF[category] || category;
  } else {
    result = mappingAFtoEN[category] || category;
  }

  if (result === category) {
    result = translateTextSync(category, lang);
  }
  return result;
}

/**
 * Translates a product dynamically if language is Afrikaans.
 */
export function getTranslatedProduct(product: Product, lang: Language): Product {
  const titleMapping: Record<string, string> = {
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
    'Murex Shell Ink & Brush Holder': 'Murex Skulp-ink- en borselhouer'
  };

  const descMapping: Record<string, string> = {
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

  const detailsMapping: Record<string, string[]> = {
    'shell-flowers': [
      '100% volhoubaar-verkrygde plaaslike skulpe',
      'Individueel met die hand gevorm en gebind',
      'Beskerm met \'n professionele duursame glanslaag',
      'Pasgemaakte groottes en kombinasies beskikbaar'
    ],
    'shell-dishes': [
      'Natuurlike kammossel- en oester-skulpe',
      'Afgewerk met dik hoëglans-resin',
      'Versier met egte goudblaar (Rub n Buff)',
      'Waterbestand en uiters duursaam'
    ],
    'commemorative-designs': [
      'Pasgemaakte komposisie en rangskikking',
      'Persoonlike skulp-versamelingsopsies',
      '\'n Pragtige persoonlike baken vir jou huis',
      'Handgemaak met uiterste aandag aan detail'
    ],
    'nautilus-pearl-holder': [
      'Egte, volhoubaar-verkrygde Nautilus-skulp',
      'Soliede, premium sand-gegote geelkoper-stander',
      'Met die hand gemaak in Suid-Afrika',
      'Breedte: 14cm | Hoogte: 12cm'
    ],
    'abalone-smudge-bowl': [
      'Plaaslik versamelde abalone',
      'Met water gepoleer vir intense glans',
      'Okkerneuthout-driepoot-basis',
      'Lengte: 16cm | Diepte: 5cm'
    ],
    'gilded-oyster-dishes': [
      'Oesterskulpe wat in mekaar pas',
      'Met die hand vergul met egte goudblaar',
      'Voedselveilige glanslaag',
      'Vergulding neem meer as 6 uur'
    ],
    'cone-shell-brass-candle': [
      'Met die hand gegote organiese sojawas',
      'Hoëgraadse wit en goue Kegelskulp',
      'Gegeur met natuurlike eteriese olies',
      'Brandtyd: ~30 uur (Hulvry hervulbaar in ateljee)'
    ],
    'driftwood-clam-chime': [
      'Verweerde dryfhout van die plaaslike kuslyn',
      '12 hangende kolomme van seeglas en skulpe',
      'Geoksideerde koperdraad-aksente',
      'Totale lengte: ~55cm | Breedte: 30cm'
    ],
    'scallop-pearl-box': [
      'Belynde wit Jakobsskulpe',
      'Handgemaakte fyn silwer skarnierwerk',
      'Binnekant uitgevoer met sagte fluweel',
      'Natuurlike pêrel-knippie'
    ],
    'trumpet-accent-vase': [
      'Uiters stewige Trompetskulp-eksemplaar',
      'Verwyderbare kwarts-houer vir vars water',
      'Soliede swart leiklip-staander',
      'Hoogte: 28cm | Breedte: 15cm'
    ],
    'brush-stand-spindle': [
      'Natuurlike doringagtige wit Murex-skulp',
      'Skoongemaak en weke lank in die son gebleik',
      'Silikoon-beskermers aan die onderkant teen gly',
      'Lengte: 12cm | Breedte: 8cm'
    ]
  };

  const detailsMappingEN: Record<string, string[]> = {
    'shell-flowers': [
      '100% sustainably-sourced local shells',
      'Individually hand-formed and bonded',
      'Protected with a professional durable lacquer',
      'Custom sizes and combinations available'
    ],
    'shell-dishes': [
      'Natural scallop and oyster backdrops',
      'Finished with thick high-gloss resin',
      'Accented with real gold leaf (Rub n Buff)',
      'Water-resistant and highly durable'
    ],
    'commemorative-designs': [
      'Bespoke composition and arrangement',
      'Custom keepsake collection options',
      'A beautiful personal monument for your home',
      'Handcrafted with pristine attention to detail'
    ],
    'nautilus-pearl-holder': [
      'Genuine, sustainably-sourced Nautilus shell',
      'Solid, premium sand-cast brass stand',
      'Handcrafted in South Africa',
      'Width: 14cm | Height: 12cm'
    ],
    'abalone-smudge-bowl': [
      'Locally collected abalone',
      'Water-polished for intense iridescence',
      'Walnut wood tripod base',
      'Length: 16cm | Depth: 5cm'
    ],
    'gilded-oyster-dishes': [
      'Nesting pair of oyster shells',
      'Hand-gilded with genuine gold leaf',
      'Food-safe sealant coating',
      'Gilding process takes over 6 hours'
    ],
    'cone-shell-brass-candle': [
      'Hand-poured organic soy wax',
      'High-grade white and gold Cone Shell',
      'Scented with natural essential oils',
      'Burn time: ~30 hours (Complimentary refills in studio)'
    ],
    'driftwood-clam-chime': [
      'Weathered driftwood from local shoreline',
      '12 hanging columns of sea-glass and shells',
      'Oxidized copper wire accents',
      'Total length: ~55cm | Width: 30cm'
    ],
    'scallop-pearl-box': [
      'Aligned white scallop shells',
      'Handcrafted fine silver hinge work',
      'Lined inside with soft velvet',
      'Natural freshwater pearl clasp'
    ],
    'trumpet-accent-vase': [
      'Extremely sturdy Trumpet Shell specimen',
      'Removable quartz container for fresh water',
      'Solid black slate stand',
      'Height: 28cm | Width: 15cm'
    ],
    'brush-stand-spindle': [
      'Natural thorny white Murex shell',
      'Cleaned and sun-bleached for weeks',
      'Anti-slip silicone protectors on bottom',
      'Length: 12cm | Width: 8cm'
    ]
  };

  const sizeMapping: Record<string, string> = {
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
    'Desk Accessory (12cm)': 'Kantoortoebehore (12cm)'
  };

  // Helper reverse maps
  const titleAfToEn: Record<string, string> = {};
  Object.entries(titleMapping).forEach(([en, af]) => { titleAfToEn[af] = en; });

  const descAfToEn: Record<string, string> = {};
  Object.entries(descMapping).forEach(([en, af]) => { descAfToEn[af] = en; });

  const sizeAfToEn: Record<string, string> = {};
  Object.entries(sizeMapping).forEach(([en, af]) => { sizeAfToEn[af] = en; });

  if (lang === 'en') {
    const title_en = (product.title_en && product.title_en !== product.title) ? product.title_en : '';
    const description_en = (product.description_en && product.description_en !== product.description) ? product.description_en : '';
    const size_en = (product.size_en && product.size_en !== product.size) ? product.size_en : '';

    return {
      ...product,
      title: title_en || titleAfToEn[product.title] || translateTextSync(product.title, lang) || product.title,
      category: getTranslatedCategory(product.category, lang),
      description: description_en || descAfToEn[product.description] || translateTextSync(product.description, lang) || product.description,
      details: product.details_en || detailsMappingEN[product.id] || (product.details?.map(d => translateTextSync(d, lang)) || []),
      size: size_en || sizeAfToEn[product.size] || translateTextSync(product.size, lang) || product.size
    };
  }

  return {
    ...product,
    title: titleMapping[product.title] || translateTextSync(product.title, lang) || product.title,
    category: getTranslatedCategory(product.category, lang),
    description: descMapping[product.description] || translateTextSync(product.description, lang) || product.description,
    details: detailsMapping[product.id] || (product.details?.map(d => translateTextSync(d, lang)) || []),
    size: sizeMapping[product.size] || translateTextSync(product.size, lang) || product.size
  };
}

/**
 * Translates an essay story if language is Afrikaans.
 */
export function getTranslatedStory(story: Story, lang: Language): Story {
  if (lang === 'en') {
    return {
      ...story,
      title: story.title_en || translateTextSync(story.title, lang) || story.title,
      summary: story.summary_en || translateTextSync(story.summary, lang) || story.summary,
      content: story.content_en || translateTextSync(story.content, lang) || story.content,
      tag: story.tag_en || translateTextSync(story.tag, lang) || story.tag,
      readTime: story.readTime_en || translateTextSync(story.readTime, lang) || story.readTime,
    };
  }

  const titleMapping: Record<string, string> = {
    'Whispering Depths: The Craft of Tasmanian Shell Polishing': 'Fluisterende Dieptes: Die Kuns van Skulpe Poleer',
    'Quiet Tide: Bringing Sea Aesthetics Into Minimalist Architecture': 'Stille Gety: Bring See-Estetika in Minimalistiese Argitektuur',
    'Warm Salt: Ocean-Scented Autumn Sourdough & Herbed Butter': 'Warm Sout: Oseaan-Gegeurde Suurdeeg & Kruie-botter'
  };

  const summaryMapping: Record<string, string> = {
    'A long journey down to the rocky channels of the D’Entrecasteaux Channel where our premium abalone are sought, following a fourth-generation slow-polishing methodology that reveals the rainbow soul of the calcium carbonate core.':
      '’n Reis na die kuskanaal-riwwe waar ons abalone versamel word, met ’n vierde-generasie hand-poleermetode wat die reënboog-siel van die skulp onthul.',
    'A long journey down to the rocky channels of the D’Entrecasteaux Channel where our premium abalone are sought, following a fourth-generation slow-polishing methodology that reveals the rainbow soul of the calcium carbonate carbonate core.':
      '’n Reis na die kuskanaal-riwwe waar ons abalone versamel word, met ’n vierde-generasie hand-poleermetode wat die reënboog-siel van die skulp onthul.',
    'How to structure home sanctuaries around negative space, utilizing tactile, high-texture ocean finds like bleached trumpet shells or gold-leafed oyster tea-lights to ground high-fidelity modern urban living.':
      'Ontdek hoe om huise te struktureer rondom rustigheid deur die gebruik van tasbare, tekstuurryke oseaan-vondste soos gebleikte skulpe of goudblad oesters om die moderne lewe te aard.',
    'An earthy recipe inspired by morning shore walks. Simple wood-fired dark rye sourdough with coarse sea-salt, fresh dill, wild sweet-fennel blossoms, and whipped cultured salted butter.':
      '’n Resep geïnspireer deur oggend-strandwandelings. Eenvoudige suurdeeg met growwe seesout, vars dille, wilde vinkel en handgeklopte gesoute botter.'
  };

  const tagMapping: Record<string, string> = {
    'Artisan Profile': 'Ambagsman Profiel',
    'Living Space': 'Kus-Argitektuur',
    'Recipe': 'Resep'
  };

  const readTimeMapping: Record<string, string> = {
    '6 min read': '6 min leestyd',
    '4 min read': '4 min leestyd',
    '5 min read': '5 min leestyd'
  };

  return {
    ...story,
    title: titleMapping[story.title] || translateTextSync(story.title, lang) || story.title,
    summary: summaryMapping[story.summary] || translateTextSync(story.summary, lang) || story.summary,
    tag: tagMapping[story.tag] || translateTextSync(story.tag, lang) || story.tag,
    readTime: readTimeMapping[story.readTime] || translateTextSync(story.readTime, lang) || story.readTime,
    content: translateTextSync(story.content, lang) || story.content
  };
}

/**
 * Translates a custom contact/info section if language is Afrikaans.
 */
export function getTranslatedCustomSection(section: CustomSection, lang: Language): CustomSection {
  const translatedTitle = translateTextSync(section.title, lang);
  const translatedSubtitle = translateTextSync(section.subtitle, lang);
  const translatedContentJson = translateTextSync(section.contentJson, lang);

  if (lang === 'en') {
    return {
      ...section,
      title: section.title_en || translatedTitle || section.title,
      subtitle: section.subtitle_en || translatedSubtitle || section.subtitle,
      contentJson: section.contentJson_en || translatedContentJson || section.contentJson,
    };
  }

  if (section.id === 'studio-location-hours') {
    try {
      const originalObj = JSON.parse(section.contentJson);
      const translatedObj = {
        ...originalObj,
        studioDescription: 'Ons Suid-Afrikaanse hawekajuit kyk uit oor die ryk kus-strandmere van Jeffreysbaai. Elke pragtige kunswerk word hier gedetailleer en met die hand gepoleer.',
        address: 'Beach Boulevard 15, Jeffreysbaai, 6330, Suid-Afrika',
        hours: [
          { days: 'Donderdag - Saterdag', time: '11:00 VM - 4:00 NM' },
          { days: 'Sondag', time: '12:00 NM - 3:00 NM' },
          { days: 'Maandag - Woensdag', time: 'Ateljee Gesluit vir Skulp-versameling' }
        ],
        coordinates: 'Strandmeer-uitsig, Oos-Kaap',
        whatsappInstructions: 'Klik op "Meld aan / Registreer" of "Gaan voort as gas" en voltooi jou bestellingsvorm. Jou gekose kunswerk sal veilig in ons hawekajuit verpak word vir afhaal of per koerier versend word.'
      };

      return {
        ...section,
        title: 'Ons Kus-hawe-ateljee',
        subtitle: 'Afhaalure & Riglyne',
        contentJson: JSON.stringify(translatedObj)
      };
    } catch (_) {
      // Return fallback
    }
  }

  return {
    ...section,
    title: translatedTitle || section.title,
    subtitle: translatedSubtitle || section.subtitle,
    contentJson: translatedContentJson || section.contentJson
  };
}

/**
 * Translates Hero configuration if language is Afrikaans.
 */
export function getTranslatedHero(hero: SiteConfig['hero'], lang: Language): SiteConfig['hero'] {
  const translatedTag = translateTextSync(hero.tag, lang);
  const translatedTitle = translateTextSync(hero.title, lang);
  const translatedSubtitle = translateTextSync(hero.subtitle, lang);
  const translatedCtaText = translateTextSync(hero.ctaText, lang);
  const translatedWatermarkText = translateTextSync(hero.watermarkText, lang);

  if (lang === 'en') {
    const tag = hero.tag_en || (hero.tag === 'Twanette Ateljee ZAR' ? 'Twanette Atelier ZAR' : (translatedTag || hero.tag));
    const title = hero.title_en || (hero.title === 'Stadig-Gemaakte, Geskulpteerde Skulpkunswerke' ? 'Slow-Made, Sculptured Shell Artworks' : (translatedTitle || hero.title));
    const subtitle = hero.subtitle_en || (hero.subtitle.startsWith('’n Rustige, kuslyn-inventaris') 
      ? 'A quiet, seaside inventory of organic shell sculptures shaped by heavy Southern ocean tides. Cleansed, refined, and hand-finished near Jeffreys Bay, South Africa.' 
      : (translatedSubtitle || hero.subtitle));
    const ctaText = hero.ctaText_en || (hero.ctaText === 'Verken Versameling' ? 'Explore Collection' : (translatedCtaText || hero.ctaText));
    const watermarkText = hero.watermarkText_en || (hero.watermarkText === 'Oseaan Skulp' ? 'Ocean Shell' : (translatedWatermarkText || hero.watermarkText));

    return {
      ...hero,
      tag,
      title,
      subtitle,
      ctaText,
      watermarkText,
      tag_en: hero.tag_en,
      title_en: hero.title_en,
      subtitle_en: hero.subtitle_en,
      ctaText_en: hero.ctaText_en,
      watermarkText_en: hero.watermarkText_en
    };
  }

  return {
    ...hero,
    tag: hero.tag === 'Twanette Atelier ZAR' ? 'Twanette Ateljee ZAR' : (translatedTag || hero.tag),
    title: hero.title === 'Slow-Made, Sculptured Shell Artworks' ? 'Stadig-Gemaakte, Geskulpteerde Skulpkunswerke' : (translatedTitle || hero.title),
    subtitle: hero.subtitle.startsWith('A quiet, seaside inventory') 
      ? '’n Rustige, kuslyn-inventaris van organiese skulpskulpture gevorm deur swaar Suidelike oseaangetye. Skoongemaak, verfyn en met die hand afgewerk naby Jeffreysbaai, Suid-Afrika.'
      : (translatedSubtitle || hero.subtitle),
    ctaText: hero.ctaText === 'Explore Collection' ? 'Verken Versameling' : (translatedCtaText || hero.ctaText),
    watermarkText: hero.watermarkText === 'Ocean Shell' ? 'Oseaan Skulp' : (translatedWatermarkText || hero.watermarkText)
  };
}

/**
 * Translates About configuration if language is Afrikaans.
 */
export function getTranslatedAbout(about: SiteConfig['about'], lang: Language): SiteConfig['about'] {
  const cabinTag = about.cabinTag || 'Our Atelier Blueprint';
  const cabinTitle = about.cabinTitle || "Twanette's Harbor Cabin";
  const facebookUrl = about.facebookUrl || 'https://www.facebook.com/twanetteshellarts';

  const translatedTag = translateTextSync(about.tag, lang);
  const translatedTitle = translateTextSync(about.title, lang);
  const translatedSubtitle = translateTextSync(about.subtitle, lang);
  const translatedCoordinates = translateTextSync(about.coordinates, lang);
  const translatedAuthorQuote = translateTextSync(about.authorQuote, lang);
  const translatedCabinTag = translateTextSync(cabinTag, lang);
  const translatedCabinTitle = translateTextSync(cabinTitle, lang);

  if (lang === 'en') {
    const tag = about.tag_en || (about.tag === 'Met die hand vergul & son-gebleik' ? 'Hand-Gilded & Sun-Bleached' : (translatedTag || about.tag));
    const title = about.title_en || (about.title === '’n Fyn Verbond tussen Gety e Politoer' || about.title === '’n Fyn Verbond tussen Gety en Politoer' ? 'A Delicate Alliance of Tide and Polish' : (translatedTitle || about.title));
    const subtitle = about.subtitle_en || (about.subtitle.startsWith('Vantas afgeleë strandkanale') || about.subtitle.startsWith('Vanaf afgeleë strandkanale')
      ? 'From local shoreline cliffsides and isolated South African rock pools we seek only unpopulated, empty calcium carbonate hulls. Our process is a patient one: desalting each shell in indigenous rainwaters across three full lunar cycles, before meticulously dry-brushing and hand-gilding inner horizons with genuine 24-karat gold leaf.'
      : (translatedSubtitle || about.subtitle));
    const coordinates = about.coordinates_en || (translatedCoordinates || about.coordinates);
    const authorQuote = about.authorQuote_en || (about.authorQuote?.startsWith('Ons klein kus-werkswinkel')
      ? 'Our boutique shoreline workspace is situated along the sun-drenched South African coastline, where thousands of hand-collected tidal hulls undergo meticulous organic scrubbing, desalting, and precision diamond-point edge beveling.'
      : (translatedAuthorQuote || about.authorQuote));
    const cTag = about.cabinTag_en || (cabinTag === 'Ons Ateljee-Blouprent' ? 'Our Atelier Blueprint' : (translatedCabinTag || cabinTag));
    const cTitle = about.cabinTitle_en || (cabinTitle === 'Twanette se Hawekajuit' ? "Twanette's Harbor Cabin" : (translatedCabinTitle || cabinTitle));

    const pillars = about.pillars?.map(p => {
      let t = p.title_en || translateTextSync(p.title, 'en') || p.title;
      let d = p.desc_en || translateTextSync(p.desc, 'en') || p.desc;
      if (p.title === '100% Regeneratief') {
        t = '100% Regenerative';
        d = 'Only vacant, uninhabited single-valve hulls are selectively gathered from South African tide pools.';
      } else if (p.title === 'Stadig Gekalibreer') {
        t = 'Slow Calibrated';
        d = 'Each refined shell artifact demands upwards of six hours of meticulous, light-handed craftsmanship.';
      } else if (p.title === 'Ewigdurende Gebruik') {
        t = 'Everlasting Use';
        d = 'Engineered to endure as salt-cellars, elegant trinket catchalls, or heavy candle-light reflectors.';
      }
      return { title: t, desc: d };
    }) || [];

    return {
      ...about,
      tag,
      title,
      subtitle,
      coordinates,
      authorQuote,
      cabinTag: cTag,
      cabinTitle: cTitle,
      facebookUrl,
      pillars
    };
  }

  const translatedPillars = about.pillars?.map(p => {
    let title = translateTextSync(p.title, 'af') || p.title;
    let desc = translateTextSync(p.desc, 'af') || p.desc;
    if (p.title === '100% Regenerative') {
      title = '100% Regeneratief';
      desc = 'Slegs leë, hol skulpkleppe word uit Suid-Afrikaanse gety-poele versamel.';
    } else if (p.title === 'Slow Calibrated') {
      title = 'Stadig Gekalibreer';
      desc = 'Elke verfynde skulp-stúk vereis meer as ses uur se ligte handwerk.';
    } else if (p.title === 'Everlasting Use') {
      title = 'Ewigdurende Gebruik';
      desc = 'Gebou om hergebruik te word as sout-bakkies, juwelekissies of kershouers.';
    }
    return { title, desc };
  });

  return {
    ...about,
    tag: about.tag === 'Hand-Gilded & Sun-Bleached' ? 'Met die hand vergul & son-gebleik' : (translatedTag || about.tag),
    title: about.title === 'A Delicate Alliance of Tide and Polish' ? '’n Fyn Verbond tussen Gety en Politoer' : (translatedTitle || about.title),
    subtitle: about.subtitle.startsWith('From local shoreline cliffsides')
      ? 'Vanaf afgeleë strandkanale en plaaslike getypoele verkry ons slegs leë, onbewoonde kalkagtige skulpe. Ons kuns neem tyd: ons ontsoet-filtreer elke skulp in inheemse reënwater oor drie volle gety-mane, voor ons dit hand-skoonmaak en met die hand vergul with egte goudblaar.'
      : (translatedSubtitle || about.subtitle),
    pillars: translatedPillars || about.pillars,
    authorQuote: about.authorQuote?.startsWith('Our boutique shoreline workspace')
      ? 'Ons klein kus-werkswinkel is geleë op die sonnige Suid-Afrikaanse kus. Hier ondergaan duisende handversamelde gety-skulpe ontstouting, organiese skrop-reiniging en handgemaakte diamant-punt politoer-afwerking.'
      : (translatedAuthorQuote || about.authorQuote),
    cabinTag: cabinTag === 'Our Atelier Blueprint' ? 'Ons Ateljee-Blouprent' : (translatedCabinTag || cabinTag),
    cabinTitle: cabinTitle === "Twanette's Harbor Cabin" ? 'Twanette se Hawekajuit' : (translatedCabinTitle || cabinTitle),
    facebookUrl
  };
}

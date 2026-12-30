// scripts/config/sources.ts — §4.1 ve §5 RSS kaynak tablosu

export type FeedGroup = 'aviation' | 'accidents' | 'piloting' | 'ai' | 'energy';

export interface FeedSource {
  id: string;                 // "avherald"
  name: string;               // "The Aviation Herald"
  url: string;
  fallbackUrl?: string;       // url alınamazsa denenen, yayıncının kendi RSS adresi
  group: FeedGroup;           // kategori İPUCU (modeli kısıtlamaz)
  priority: 1 | 2 | 3;        // 1 = en yüksek (token bütçesi kısıtında önce alınır)
  maxItems: number;           // feed başına üst sınır
  filter?: {
    includeRegex?: string;      // başlık VEYA özet eşleşmeli
    excludeTitleRegex?: string; // başlık eşleşirse öğe atılır
    minPoints?: number;         // HN gibi gürültülü kaynaklar
  };
  enabled: boolean;
}

export const FEEDS: FeedSource[] = [
  {
    id: 'avherald',
    name: 'The Aviation Herald',
    url: 'https://avherald.com/h?subscribe=rss',
    group: 'accidents',
    priority: 1,
    maxItems: 25,
    enabled: false,
  },
  {
    id: 'aeroinside',
    name: 'AeroInside',
    url: 'https://www.aeroinside.com/rss',
    group: 'accidents',
    priority: 1,
    maxItems: 25,
    enabled: false,
  },
  {
    id: 'avherald_gnews',
    name: 'The Aviation Herald',
    url: 'https://news.google.com/rss/search?q=site:avherald.com+when:2d&hl=en-US&gl=US&ceid=US:en',
    group: 'accidents',
    priority: 1,
    maxItems: 20,
    enabled: true,
  },
  {
    id: 'asn_gnews',
    name: 'Aviation Safety Network',
    url: 'https://news.google.com/rss/search?q=site:aviation-safety.net+OR+"aircraft+incident"+OR+"runway+excursion"+when:1d&hl=en-US&gl=US&ceid=US:en',
    group: 'accidents',
    priority: 1,
    maxItems: 20,
    enabled: true,
  },
  {
    id: 'simpleflying',
    name: 'Simple Flying',
    url: 'https://simpleflying.com/feed/',
    group: 'aviation',
    priority: 2,
    maxItems: 25,
    enabled: true,
  },
  {
    id: 'flightglobal',
    name: 'FlightGlobal',
    url: 'https://news.google.com/rss/search?q=site:flightglobal.com+when:2d&hl=en-US&gl=US&ceid=US:en',
    fallbackUrl: 'https://www.flightglobal.com/rss',
    group: 'aviation',
    priority: 2,
    maxItems: 20,
    enabled: true,
  },
  {
    id: 'boeing_gnews',
    name: 'Boeing News (GNews)',
    url: 'https://news.google.com/rss/search?q=Boeing+when:2d&hl=en-US&gl=US&ceid=US:en',
    group: 'aviation',
    priority: 1,
    maxItems: 15,
    enabled: true,
  },
  {
    id: 'airbus_gnews',
    name: 'Airbus News (GNews)',
    url: 'https://news.google.com/rss/search?q=Airbus+when:2d&hl=en-US&gl=US&ceid=US:en',
    group: 'aviation',
    priority: 1,
    maxItems: 15,
    enabled: true,
  },
  {
    id: 'thy_gnews',
    name: 'Türk Hava Yolları / THY (GNews)',
    url: 'https://news.google.com/rss/search?q=(%22Turkish+Airlines%22+OR+%22T%C3%BCrk+Hava+Yollar%C4%B1%22+OR+THY)+when:2d&hl=tr&gl=TR&ceid=TR:tr',
    group: 'aviation',
    priority: 1,
    maxItems: 15,
    enabled: true,
  },
  {
    id: 'techcrunch_ai',
    name: 'TechCrunch AI',
    url: 'https://techcrunch.com/category/artificial-intelligence/feed/',
    group: 'ai',
    priority: 1,
    maxItems: 20,
    enabled: true,
  },
  {
    id: 'hn_ai',
    name: 'Hacker News (AI)',
    url: 'https://hnrss.org/newest?q=AI+OR+LLM+OR+GPT+OR+Claude+OR+Gemini&points=80',
    group: 'ai',
    priority: 2,
    maxItems: 15,
    filter: {
      minPoints: 80,
      includeRegex:
        '\\b(AI|LLMs?|GPT(?:-?\\d[\\w.]*)?|Claude|Gemini|Llama|Mistral|transformers?|agents?|RAG|diffusion|inference|fine-?tun\\w*)\\b',
    },
    enabled: true,
  },
  {
    id: 'openai_blog',
    name: 'OpenAI News',
    url: 'https://news.google.com/rss/search?q=site:openai.com+when:3d&hl=en-US&gl=US&ceid=US:en',
    fallbackUrl: 'https://openai.com/news/rss.xml',
    group: 'ai',
    priority: 1,
    maxItems: 10,
    enabled: true,
  },
  {
    id: 'google_ai_blog',
    name: 'Google AI / DeepMind',
    url: 'https://blog.google/technology/ai/rss/',
    group: 'ai',
    priority: 1,
    maxItems: 10,
    enabled: true,
  },
  {
    id: 'anthropic_news',
    name: 'Anthropic News',
    url: 'https://raw.githubusercontent.com/Olshansk/rss-feeds/main/feeds/feed_anthropic_news.xml',
    group: 'ai',
    priority: 1,
    maxItems: 10,
    enabled: true,
  },
  {
    id: 'easa_news',
    name: 'EASA Newsroom',
    url: 'https://www.easa.europa.eu/en/newsroom-and-events/news/rss.xml',
    group: 'piloting',
    priority: 2,
    maxItems: 10,
    enabled: true,
  },
  {
    // Yaklaşım, iniş, IFR ve sistem bilgisi. Quiz'ler yalnızca soru içerdiği için elenir.
    id: 'boldmethod',
    name: 'Boldmethod',
    url: 'https://www.boldmethod.com/rss/',
    group: 'piloting',
    priority: 2,
    maxItems: 10,
    filter: { excludeTitleRegex: '\\bquiz\\b' },
    enabled: true,
  },
  {
    id: 'aopa_news',
    name: 'AOPA',
    url: 'https://aopa.org/rss',
    group: 'piloting',
    priority: 2,
    maxItems: 10,
    enabled: true,
  },
  {
    // Genel havacılık haberleri de yayımladığı için pilotaj/regülasyon konularına daraltılır.
    id: 'avweb',
    name: 'AVweb',
    url: 'https://avweb.com/feed/',
    group: 'piloting',
    priority: 2,
    maxItems: 10,
    filter: {
      includeRegex:
        '\\b(pilots?|flight ?crews?|first officers?|captains?|airm[ae]n|checkrides?|flight training|visual separation|runway|airworthiness|inspection requirements|advisory circular|Aeronautical Information Manual|BasicMed|EASA|NTSB)\\b',
    },
    enabled: true,
  },
  {
    // CASA (Avustralya sivil havacılık otoritesi) emniyet dergisi: human factors, karar verme.
    id: 'flight_safety_australia',
    name: 'Flight Safety Australia',
    url: 'https://www.flightsafetyaustralia.com/feed/',
    group: 'piloting',
    priority: 2,
    maxItems: 10,
    enabled: true,
  },
  {
    // FAA'in kesinleşen kuralları (ABD Resmî Gazetesi). Hava sahası düzenlemeleri elenir.
    id: 'faa_rules',
    name: 'FAA (Federal Register)',
    url: 'https://www.federalregister.gov/api/v1/documents.rss?conditions[agencies][]=federal-aviation-administration&conditions[type][]=RULE',
    group: 'piloting',
    priority: 2,
    maxItems: 10,
    filter: {
      includeRegex:
        '\\b(airworthiness directives?|airm[ae]n|flight ?crew|pilot certificat\\w*|pilot training)\\b',
    },
    enabled: true,
  },
  {
    // Eski adres (/newsroom/rss) 404 veriyor; bu adres çalışıyor ama seyrek ve
    // çoğunlukla siyasi/idari bülten yayımlıyor. FAA kapsamı faa_rules ile sağlanır.
    id: 'faa_news',
    name: 'FAA News',
    url: 'https://www.faa.gov/newsroom/press_releases/rss',
    group: 'piloting',
    priority: 3,
    maxItems: 10,
    enabled: false,
  },
  {
    // Stadyum/maç haberleri sorguda, hisse ve hedef fiyat haberleri başlık filtresinde elenir.
    id: 'tupras_gnews',
    name: 'Tüpraş (GNews)',
    url: 'https://news.google.com/rss/search?q=(intitle:T%C3%BCpra%C5%9F+OR+%22Dita%C5%9F%22+OR+%22Entek+Elektrik%22+OR+%22%C4%B0zmir+Rafinerisi%22+OR+%22%C4%B0zmit+Rafinerisi%22+OR+%22Star+Rafineri%22)+-Be%C5%9Fikta%C5%9F+-stadyum+-stadyumu+-stad%C4%B1+-%22T%C3%BCpra%C5%9F+Park%22+-ma%C3%A7+-konser+when:2d&hl=tr&gl=TR&ceid=TR:tr',
    group: 'energy',
    priority: 1,
    maxItems: 10,
    filter: {
      excludeTitleRegex:
        'hisse|hedef fiyat|fiyat tahmin|TUPRS|B[Iİ]ST|borsa|BofA|Bank of America|\\blot\\b',
    },
    enabled: true,
  },
  {
    // Google News sonuçları tarihe göre sıralı gelmez; when:1d pencere dışını baştan eler.
    // oilprice.com doğrudan kendi RSS'inden alınır; energynow.com eski haberleri yeni tarihle yayımladığı için dışarıda bırakılır.
    id: 'refining_gnews',
    name: 'Rafinaj Haberleri (GNews)',
    url: 'https://news.google.com/rss/search?q=(intitle:refinery+OR+intitle:refineries+OR+intitle:refiners+OR+%22refining+margins%22)+-gold+-lithium+-site:energynow.com+-site:oilprice.com+-site:tradingview.com+-site:youtube.com+-site:reddit.com+-site:x.com+-site:opendataforafrica.org+when:1d&hl=en-US&gl=US&ceid=US:en',
    group: 'energy',
    priority: 2,
    maxItems: 20,
    enabled: true,
  },
  {
    id: 'oil_outlook_gnews',
    name: 'Petrol Arz-Talep (GNews)',
    url: 'https://news.google.com/rss/search?q=(OPEC+OR+IEA+OR+EIA)+(intitle:%22oil+demand%22+OR+intitle:%22oil+supply%22+OR+intitle:%22oil+market%22+OR+intitle:diesel+OR+intitle:crude)+-site:energynow.com+-site:oilprice.com+-site:tradingview.com+-site:youtube.com+-site:reddit.com+-site:x.com+-site:opendataforafrica.org+when:1d&hl=en-US&gl=US&ceid=US:en',
    group: 'energy',
    priority: 2,
    maxItems: 20,
    enabled: true,
  },
  {
    id: 'saf_gnews',
    name: 'SAF & Biyoyakıt (GNews)',
    url: 'https://news.google.com/rss/search?q=(intitle:%22aviation+fuel%22+OR+intitle:SAF+OR+ReFuelEU+OR+intitle:biofuel+OR+intitle:%22renewable+diesel%22)+(fuel+OR+refinery)+-site:energynow.com+-site:oilprice.com+-site:tradingview.com+-site:youtube.com+-site:reddit.com+-site:x.com+-site:opendataforafrica.org+when:1d&hl=en-US&gl=US&ceid=US:en',
    group: 'energy',
    priority: 2,
    maxItems: 15,
    enabled: true,
  },
  {
    // Türkiye enerji gündemi: EPDK düzenlemeleri, akaryakıt, petrol, hidrojen, karbon.
    id: 'enerji_gunlugu',
    name: 'Enerji Günlüğü',
    url: 'https://www.enerjigunlugu.net/rss',
    group: 'energy',
    priority: 2,
    maxItems: 10,
    filter: {
      includeRegex:
        'rafineri|petrol|akaryakıt|motorin|benzin|hidrojen|biyoyakıt|biyodizel|havacılık yakıt|karbon|emisyon|Tüpraş|Entek|EPDK',
      excludeTitleRegex: 'spot elektrik fiyatı',
    },
    enabled: true,
  },
  {
    id: 'oilprice',
    name: 'OilPrice.com',
    url: 'https://oilprice.com/rss/main',
    group: 'energy',
    priority: 2,
    maxItems: 8,
    filter: {
      includeRegex:
        '\\b(refin\\w+|crude|diesel|gasoline|jet fuel|OPEC\\+?|IEA|EIA|oil (?:demand|supply|prices?|inventories|output)|petroleum|hydrogen|biofuels?)\\b',
    },
    enabled: true,
  },
  {
    // ABD Enerji Enformasyon İdaresi: seyrek ama uzun vadeli arz-talep analizi.
    id: 'eia_today',
    name: 'EIA Today in Energy',
    url: 'https://www.eia.gov/rss/todayinenergy.xml',
    group: 'energy',
    priority: 2,
    maxItems: 5,
    enabled: true,
  },
];

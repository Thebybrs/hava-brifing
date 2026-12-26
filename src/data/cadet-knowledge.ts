// src/data/cadet-knowledge.ts — Pilot Akademi bilgi bankası (uçak tanıma, mülakat terimleri, teknik sorular)
//
// Sıralama bilinçli olarak karışıktır: günün kartı sırayla ilerlediği için aynı tür kartlar üst üste gelmesin.
// Her kartın bir kaynağı vardır; sayı değiştirirken kaynağı da kontrol et.

export type KnowledgeType = 'aircraft_spec' | 'aviation_term' | 'technical_qa';

export interface AircraftSpecDetails {
  engineModel: string;
  engineThrust: string;
  /** THY'deki koltuk düzeni */
  seatingCapacity: string;
  maxTakeoffWeight: string;
  cruiseSpeed: string;
  range: string;
  wingspan: string;
  thyFleetRole: string;
  interviewTip: string;
}

/** Kısa etiket + açıklama satırı */
export interface KeyPoint {
  label: string;
  text: string;
}

export interface AviationTermDetails {
  shortDefinition: string;
  keyPoints: KeyPoint[];
  /** Mülakatta söylenecek 2-3 cümlelik cevap */
  interviewAnswer: string;
  commonMistake: string;
}

export interface TechnicalQaDetails {
  category:
    | 'Aerodinamik'
    | 'Uçak Sistemleri'
    | 'Meteoroloji'
    | 'Uçuş Prensipleri'
    | 'Uçuş Operasyonu'
    | 'Ekip Yönetimi';
  question: string;
  hint: string;
  /** Mülakatta söylenecek 2-3 cümlelik cevap */
  shortAnswer: string;
  keyPoints: KeyPoint[];
  commonMistake: string;
}

/** Karttan sonra gelen ek soru; cevabı kullanıcı isteyince açılır */
export interface FollowUpQuestion {
  question: string;
  answer: string;
}

export interface KnowledgeSource {
  label: string;
  url: string;
}

/** Karta eşlik eden şema (KnowledgeDiagram) */
export type KnowledgeDiagramKey =
  | 'altimetry'
  | 'takeoff_speeds'
  | 'stabilized_approach'
  | 'swept_wing'
  | 'microburst'
  | 'crosswind'
  | 'wake_turbulence';

export interface CadetKnowledgeCard {
  id: string;
  type: KnowledgeType;
  title: string;
  subtitle: string;
  badgeText: string;
  badgeColor: 'cyan' | 'magenta' | 'amber' | 'green';
  aircraftSpec?: AircraftSpecDetails;
  aviationTerm?: AviationTermDetails;
  technicalQa?: TechnicalQaDetails;
  followUp: FollowUpQuestion;
  source: KnowledgeSource;
  diagram?: KnowledgeDiagramKey;
}

export const CADET_KNOWLEDGE_CARDS: CadetKnowledgeCard[] = [
  {
    id: 'spec_a350_900',
    type: 'aircraft_spec',
    title: 'Airbus A350-900',
    subtitle: 'Geniş gövde, uzun menzil',
    badgeText: 'THY FİLO // AIRBUS',
    badgeColor: 'cyan',
    aircraftSpec: {
      engineModel: 'Rolls-Royce Trent XWB-84',
      engineThrust: '≈84.000 lbf',
      seatingCapacity: '316 veya 329',
      maxTakeoffWeight: "283 t'a kadar",
      cruiseSpeed: 'Mach 0.85',
      range: '8.500 nm (15.750 km)',
      wingspan: '64,75 m',
      thyFleetRole:
        'THY filosunun uzun menzilli geniş gövde uçaklarındandır. Kıtalararası hatlarda çalışır.',
      interviewTip:
        "Uçak yapısının %53'ü kompozittir. Bu sayede kabin irtifası yaklaşık 6.000 ft'te tutulabilir; alüminyum gövdeli uçaklarda bu değer 8.000 ft'e kadar çıkar. Yolcu ve ekip daha az yorulur.",
    },
    followUp: {
      question: 'Kompozit gövde neden daha düşük kabin irtifasına izin verir?',
      answer:
        'Düşük kabin irtifası, gövdenin içiyle dışı arasında daha büyük basınç farkı demektir. Metal gövde her uçuşta şişip indikçe yorulur, bu yüzden fark sınırlı tutulur. Kompozit yorulmaya ve korozyona daha dayanıklıdır; daha yüksek basınç farkını ve nemli kabin havasını kaldırabilir.',
    },
    source: {
      label: 'Airbus: A350 Facts & Figures (Kasım 2025)',
      url: 'https://www.airbus.com/sites/g/files/jlcbta136/files/2025-11/Airbus-A350-Family-Facts-and-Figures%2520November%25202025.pdf',
    },
  },
  {
    id: 'qa_lift',
    type: 'technical_qa',
    title: 'Uçak Nasıl Havada Kalır?',
    subtitle: 'Taşıma kuvveti',
    badgeText: 'MÜLAKAT SORUSU // AERODİNAMİK',
    badgeColor: 'magenta',
    technicalQa: {
      category: 'Aerodinamik',
      question:
        'Kanat taşıma kuvvetini (lift) nasıl üretir? Bernoulli mi haklıdır, Newton mu?',
      hint: 'İkisi aynı olayı iki farklı açıdan anlatıyor olabilir mi?',
      shortAnswer:
        'İkisi de doğrudur. Kanat havayı aşağı doğru saptırır, hava da kanadı yukarı iter (Newton). Aynı anda kanadın üstünde basınç düşer, altında daha yüksek kalır (Bernoulli). Bunlar iki ayrı kuvvet değil, aynı kuvvetin iki anlatımıdır.',
      keyPoints: [
        {
          label: 'Formül',
          text: 'L = ½ · ρ · V² · S · CL. Yoğunluk, hızın karesi, kanat alanı ve taşıma katsayısı.',
        },
        {
          label: 'Pilotun elindeki',
          text: 'Hız, hücum açısı ve flaplar. Hücum açısı ve flap CL değerini, flapların bir kısmı kanat alanını da değiştirir.',
        },
      ],
      commonMistake:
        '"Üstten giden hava daha uzun yol aldığı için hızlanır ve alttakiyle aynı anda buluşur" demek. NASA bunu en yaygın yanlış açıklama olarak gösterir; üstteki hava arka kenara daha erken varır.',
    },
    followUp: {
      question: 'Hız iki katına çıkarsa ve diğer her şey aynı kalırsa taşıma ne olur?',
      answer:
        'Dört katına çıkar, çünkü taşıma hızın karesiyle artar. Düz uçuşta taşıma ağırlığa eşit kalmalıdır; bu yüzden hız arttıkça pilot hücum açısını azaltır.',
    },
    source: {
      label: 'NASA Glenn: Bernoulli and Newton',
      url: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/bernoulli-and-newton',
    },
  },
  {
    id: 'term_qnh_qfe_qne',
    diagram: 'altimetry',
    type: 'aviation_term',
    title: 'QNH, QFE ve QNE',
    subtitle: 'Altimetre basınç ayarları',
    badgeText: 'MÜLAKAT TERİMİ // ALTİMETRE',
    badgeColor: 'green',
    aviationTerm: {
      shortDefinition:
        'Altimetre aslında basınç ölçer. Hangi basıncı bağladığın, "yüksekliği nereden ölçtüğünü" belirler.',
      keyPoints: [
        { label: 'QNH', text: 'Deniz seviyesine göre irtifa. Pistte dururken meydan rakımını gösterir.' },
        { label: 'QFE', text: 'Meydana göre yükseklik. Pistte dururken 0 ft gösterir.' },
        {
          label: 'QNE',
          text: 'Standart ayar: 1013,25 hPa (29,92 inHg). Uçuş seviyeleri (FL) buna göre uçulur.',
        },
      ],
      interviewAnswer:
        "QNH irtifayı, QFE meydandan yüksekliği, 1013 ise uçuş seviyesini verir. Tırmanırken geçiş irtifasında 1013'e, alçalırken geçiş seviyesinde yerel QNH'ye geçerim. Böylece yüksekte herkes aynı referansı kullanır, yere yakınken de araziye göre doğru irtifayı görürüm.",
      commonMistake:
        "Geçiş irtifasını her yerde aynı sanmak. Türkiye AIP'sinde İstanbul (LTFM) için 12.000 ft, Esenboğa ve Adnan Menderes için 10.000 ft yazar.",
    },
    followUp: {
      question:
        'QNH 1003 iken altimetrede 1013 bağlı kaldı ve 3.000 ft okuyorsun. Gerçekte kaç fittesin?',
      answer:
        'Yaklaşık 2.700 ft. Alçak irtifada 1 hPa kabaca 27-30 ft eder; 10 hPa fark yaklaşık 300 ft demektir. Ayar gerçek basınçtan yüksekse altimetre fazla gösterir, yani sandığından alçaktasın. Bu yüzden en tehlikeli yön budur.',
    },
    source: {
      label: 'DHMİ AIP: LTFM AD 2',
      url: 'https://www.dhmi.gov.tr/AIPDocuments/LT_AD_2_LTFM_en.pdf',
    },
  },
  {
    id: 'qa_stall',
    type: 'technical_qa',
    title: 'Stall Nedir, Nasıl Kurtarılır?',
    subtitle: 'Hücum açısı ve kontrol kaybı',
    badgeText: 'MÜLAKAT SORUSU // AERODİNAMİK',
    badgeColor: 'magenta',
    technicalQa: {
      category: 'Uçuş Prensipleri',
      question: 'Uçak yüksek hızda da stall olabilir mi? Stall uyarısı alınca ilk ne yaparsın?',
      hint: 'Stall bir hız sorunu mu, yoksa bir açı sorunu mu?',
      shortAnswer:
        'Evet, olabilir. Stall, kanadın kritik hücum açısını aşması ve hava akışının kanattan ayrılmasıdır; her hızda yaşanabilir. İlk iş burnu aşağı vererek hücum açısını azaltmaktır. İrtifa kaybetmeyi kabul ederim.',
      keyPoints: [
        { label: '1', text: 'Otopilot ve otomatik gazı ayır.' },
        { label: '2', text: 'Stall belirtileri bitene kadar burnu aşağı ver.' },
        { label: '3', text: 'Kanatları düzle.' },
        { label: '4', text: 'Gerektiği kadar güç ver, hız frenlerini (speedbrake) kapat.' },
        { label: '5', text: 'Yumuşak hareketle istenen uçuş yoluna dön; sert çekiş ikinci bir stall yaratır.' },
      ],
      commonMistake:
        '"Önce tam gaz veririm" demek. Kanat altındaki motorlar gazla birlikte burnu yukarı kaldırabilir ve durumu kötüleştirebilir. Önce hücum açısı, sonra güç.',
    },
    followUp: {
      question: 'İrtifa koruyarak 60 derece yatışla dönerken stall hızı neden artar?',
      answer:
        'Bu dönüşte kanat, ağırlığın iki katını taşır (yük faktörü 2 g). Stall hızı yük faktörünün kareköküyle artar: √2 ≈ 1,41. Yani düz uçuşta 100 kt olan stall hızı yaklaşık 141 kt olur.',
    },
    source: {
      label: 'FAA AC 120-109A: Stall Prevention and Recovery',
      url: 'https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_120-109A_CHG_1.pdf',
    },
  },
  {
    id: 'spec_b787_9',
    type: 'aircraft_spec',
    title: 'Boeing 787-9 Dreamliner',
    subtitle: 'Geniş gövde, uzun menzil',
    badgeText: 'THY FİLO // BOEING',
    badgeColor: 'amber',
    aircraftSpec: {
      engineModel: 'General Electric GEnx-1B',
      engineThrust: '≈74.100 lbf',
      seatingCapacity: '300 (30 Business / 270 Economy)',
      maxTakeoffWeight: "≈254 t (2026'da onaylanan artışla ≈259 t)",
      cruiseSpeed: 'Mach 0.85',
      range: '≈7.565 nm (14.010 km)',
      wingspan: '60,12 m',
      thyFleetRole:
        "Uzun hatlarda, 777'ye göre daha az yolcuyla da verimli uçabilen geniş gövde uçağıdır.",
      interviewTip:
        '"More electric" mimarisi vardır: kabin havası motordan alınan sıcak havayla (bleed air) değil, elektrikli kompresörlerle sağlanır. Kanat buz önleme ve motor çalıştırma da elektriklidir.',
    },
    followUp: {
      question: '787 motorundan hiç bleed air alınmaz mı?',
      answer:
        'Tamamen sıfır değildir. Motor kaportasının (cowl) buz önlemesi gibi sınırlı işler için hâlâ kullanılır. Kabin ve kanat için hava çekilmediğinden motorun sıkıştırdığı hava boşa gitmez; bu da yakıt tasarrufu sağlar.',
    },
    source: {
      label: 'Boeing: Commercial Airplanes Reference Guide',
      url: 'https://www.boeing.com/productstory/Commercial_Airplanes_Reference_Guide.pdf',
    },
  },
  {
    id: 'qa_windshear',
    diagram: 'microburst',
    type: 'technical_qa',
    title: 'Microburst Neden Bu Kadar Tehlikeli?',
    subtitle: 'Alçak irtifada rüzgâr kesmesi (windshear)',
    badgeText: 'MÜLAKAT SORUSU // METEOROLOJİ',
    badgeColor: 'magenta',
    technicalQa: {
      category: 'Meteoroloji',
      question:
        'Yaklaşmada hız birden 15 kt artıyor. Gazı kısmak neden kötü bir fikir olabilir?',
      hint: 'Fırtına bulutunun altından geçen uçak önce hangi rüzgârla karşılaşır, sonra hangisiyle?',
      shortAnswer:
        'Bu, bir microburst girişinin ilk işareti olabilir. Önce karşı rüzgâr hızı artırır, ardından aşağı akım ve arka rüzgâr gelir; hız ve taşıma aniden düşer. Gazı kıstıysam en çok güce ihtiyaç duyduğum anda motorlar rölantide kalır.',
      keyPoints: [
        { label: 'Boyut', text: 'Çapı 4 km veya daha küçüktür; aşağı akım 6.000 ft/dk değerine ulaşabilir.' },
        { label: 'Kaçış', text: 'TOGA güç ver, flight director veya el kitabındaki burun açısını uygula, kanatları düz tut.' },
        { label: 'Dokunma', text: 'Rüzgâr kesmesinden çıkana kadar flap ve iniş takımının yerini değiştirme.' },
        { label: 'En iyisi', text: 'Hiç girmemek: fırtına meydanın üzerindeyse bekle ya da yedeğe git.' },
      ],
      commonMistake:
        'Pas geçer gibi hemen iniş takımını toplamak. Kapaklar açılırken sürükleme artabilir; önce kaçış, sonra konfigürasyon.',
    },
    followUp: {
      question: 'Predictive ve reactive windshear uyarısının farkı nedir?',
      answer:
        'Predictive sistem hava radarıyla ilerideki kesmeyi görür ve yaklaşık bir dakika önceden uyarır; amaç hiç girmemektir. Reactive sistem uçak kesmenin içindeyken uyarır; o anda kaçış manevrası uygulanır.',
    },
    source: {
      label: 'SKYbrary: Microburst',
      url: 'https://skybrary.aero/articles/microburst',
    },
  },
  {
    id: 'term_v_speeds',
    diagram: 'takeoff_speeds',
    type: 'aviation_term',
    title: 'V1, VR, V2 ve VREF',
    subtitle: 'Kalkış ve iniş hızları',
    badgeText: 'MÜLAKAT TERİMİ // PERFORMANS',
    badgeColor: 'green',
    aviationTerm: {
      shortDefinition:
        'Her kalkış ve iniş için ağırlığa, piste ve havaya göre yeniden hesaplanan referans hızlardır.',
      keyPoints: [
        {
          label: 'V1',
          text: "Kalkıştan vazgeçmek için son nokta. Durma kararı V1'den önce verilmiş, ilk hareket en geç V1'de başlamış olmalıdır.",
        },
        { label: 'VR', text: 'Burnun kaldırılmaya başlandığı rotasyon hızı.' },
        {
          label: 'V2',
          text: "Kalkış emniyet hızı. Motor arızasında en geç 35 ft'te ulaşılır ve gereken tırmanışı sağlar.",
        },
        {
          label: 'VREF',
          text: "İniş için referans hız. İniş konfigürasyonundaki referans stall hızının (VSR0) en az 1,23 katıdır.",
        },
      ],
      interviewAnswer:
        "V1'e kadar ciddi bir arızada durabilirim, V1'den sonra kalkışa devam ederim; çünkü kalan pist durmaya yetmeyebilir. VR'de burnu kaldırırım. Motor arızası varsa V2 ile tırmanırım. VREF ise kalkışta değil, inişte kullandığım referanstır.",
      commonMistake:
        '"V1 karar vermeye başladığım hızdır" demek. V1 geldiğinde karar çoktan verilmiş olmalıdır.',
    },
    followUp: {
      question: "V1'den hemen sonra motor yangını uyarısı geldi. Ne yaparsın?",
      answer:
        "Kalkışa devam ederim. Önce uçağı uçururum: yönü korurum, VR'de kaldırırım, V2 civarında tırmanırım. Yangın prosedürüne, uçak kontrol altındayken ve şirket prosedüründeki emniyetli yükseklikte ekipçe başlarız.",
    },
    source: {
      label: 'FAA 14 CFR 25.107: Takeoff speeds',
      url: 'https://www.ecfr.gov/current/title-14/chapter-I/subchapter-C/part-25/subpart-B/subject-group-ECFR14f0e2fcc647a42/section-25.107',
    },
  },
  {
    id: 'qa_crm_challenge',
    type: 'technical_qa',
    title: 'Kaptan Yanlış Yapıyor, Ne Dersin?',
    subtitle: 'Kokpitte açık konuşmak',
    badgeText: 'MÜLAKAT SORUSU // CRM',
    badgeColor: 'magenta',
    technicalQa: {
      category: 'Ekip Yönetimi',
      question:
        'İkinci pilotsun. 500 ft geçildi, yaklaşma stabil değil ama tecrübeli kaptan "sorun yok, indiririm" diyor. Ne yaparsın?',
      hint: 'Mesele kaptanla tartışmak değil; uçağı emniyetli tarafa almak.',
      shortAnswer:
        '"Stabil değil, go-around" derim. Pas geçme çağrısını iki pilot da yapabilir ve uçan pilotun buna hemen uyması beklenir. Cevap gelmezse çağrıyı daha net tekrarlarım; uçak tehlikeye giriyorsa şirket prosedürüne göre kontrolü alırım.',
      keyPoints: [
        { label: 'Sor', text: '"Hızımız yüksek, farkında mısınız?"' },
        { label: 'Uyar', text: '"Stabil değiliz, pas geçmeyi öneriyorum."' },
        { label: 'Net söyle', text: '"Go-around!"' },
        { label: 'Harekete geç', text: '"I have control." Yalnızca tehlike varsa ve prosedüre uygun olarak.' },
      ],
      commonMistake:
        'İki uç cevap: "Kaptana güvenirim, susarım" ya da "Hemen kontrolü alırım". 500 ft altında zaman azdır; aşamalar hızla geçilir ama sessiz kalınmaz.',
    },
    followUp: {
      question: 'Yerdesiniz. Kaptan, uyarına kızdı. Bu konuyu nasıl ele alırsın?',
      answer:
        'Sakin bir anda, suçlamadan ve olaydan söz ederek konuşurum: "500 ft\'te hızımız sınırın üstündeydi, bu yüzden çağırdım." Onun bakışını da dinlerim. Gerekirse emniyet raporu yazarım; amaç kişiyi şikâyet etmek değil, aynı durumun tekrarını önlemektir.',
    },
    source: {
      label: 'EASA SIB 2010-18: Go-around callout',
      url: 'https://ad.easa.europa.eu/blob/SIB_201018_GoAround_Callout_and_Immediate_Response.pdf/SIB_2010-18_1',
    },
  },
  {
    id: 'spec_a321neo',
    type: 'aircraft_spec',
    title: 'Airbus A321neo',
    subtitle: 'Dar gövde, kısa ve orta menzil',
    badgeText: 'THY FİLO // AIRBUS',
    badgeColor: 'cyan',
    aircraftSpec: {
      engineModel: 'Pratt & Whitney PW1100G-JM (GTF)',
      engineThrust: '≈33.000 lbf',
      seatingCapacity: '182 veya 190',
      maxTakeoffWeight: '93,5 t (LR sürümünde 97 t)',
      cruiseSpeed: 'Mach 0.78',
      range: '≈3.500 nm (LR sürümünde 4.000 nm)',
      wingspan: '35,80 m (Sharklet dahil)',
      thyFleetRole:
        'Dar gövde filosunun ana uçaklarındandır. İç hatlarda, Avrupa ve Orta Doğu uçuşlarında kullanılır.',
      interviewTip:
        'Yeni kapı düzeninin adı Airbus Cabin Flex (ACF): kanadın önündeki kapı çifti kalkmış, kanat üstüne acil çıkışlar eklenmiştir. Bu düzen kabine daha esnek koltuk yerleşimi sağlar.',
    },
    followUp: {
      question: 'Geared turbofan (GTF) motorundaki dişli kutusu ne işe yarar?',
      answer:
        'Fan ile onu çeviren türbinin farklı hızlarda dönmesini sağlar. Büyük fan yavaş dönünce daha verimli ve sessizdir; türbin ise hızlı dönünce verimlidir. Dişli kutusu ikisini de kendi iyi hızında çalıştırır.',
    },
    source: {
      label: 'Airbus: A321neo ACF duyurusu',
      url: 'https://www.airbus.com/en/newsroom/press-releases/2018-01-airbus-rolls-out-first-a321neo-acf',
    },
  },
  {
    id: 'qa_tas_vs_ias',
    type: 'technical_qa',
    title: "TAS Yüksekte Neden IAS'tan Büyüktür?",
    subtitle: 'Hava yoğunluğu ve hız göstergesi',
    badgeText: 'MÜLAKAT SORUSU // UÇUŞ PRENSİPLERİ',
    badgeColor: 'magenta',
    technicalQa: {
      category: 'Uçuş Prensipleri',
      question:
        "FL350'de göstergede 250 kt okuyorsun ama uçak havanın içinde yaklaşık 430 kt ile gidiyor. Bu fark nereden geliyor?",
      hint: 'Pitot tüpü hızı değil, dinamik basıncı ölçer: q = ½ · ρ · V².',
      shortAnswer:
        'Hız göstergesi aslında dinamik basıncı ölçer. Yükseldikçe hava seyrelir; aynı basıncı oluşturmak için uçağın daha hızlı gitmesi gerekir. Bu yüzden IAS aynı kalsa da TAS irtifayla artar.',
      keyPoints: [
        { label: 'IAS', text: 'Kanadın "hissettiği" hız. Stall ve flap sınırları için buna bakılır.' },
        { label: 'TAS', text: 'Uçağın havaya göre gerçek hızı. Seyrüsefer hesabında kullanılır.' },
        { label: 'GS', text: 'Yere göre hız: TAS artı veya eksi rüzgâr.' },
        { label: 'Pratik', text: "Alçak irtifalarda TAS, her 1.000 ft için IAS'tan kabaca %2 fazladır." },
      ],
      commonMistake:
        "%2 kuralını FL350'de de kesin saymak. Kural 425 kt verir; bu yaklaşık bir değerdir, yüksekte sıkıştırılabilirlik ve sıcaklık da hesaba girer.",
    },
    followUp: {
      question: "Jet uçakları tırmanırken neden bir noktada sabit IAS'tan sabit Mach'a geçer?",
      answer:
        "Sabit IAS ile tırmanırken TAS ve Mach sürekli artar. Devam edilirse uçak azami Mach sınırına (MMO) yaklaşır. Bu yüzden belirli bir irtifada (crossover altitude) sabit Mach'a geçilir; bundan sonra IAS yavaş yavaş düşer.",
    },
    source: {
      label: 'SKYbrary: True Airspeed',
      url: 'https://www.skybrary.aero/articles/true-airspeed',
    },
  },
  {
    id: 'term_tcas_ra',
    type: 'aviation_term',
    title: 'TCAS RA (Resolution Advisory)',
    subtitle: 'Havada çarpışma önleme emri',
    badgeText: 'MÜLAKAT TERİMİ // SİSTEMLER',
    badgeColor: 'green',
    aviationTerm: {
      shortDefinition:
        'TCAS II, yakındaki uçakların transponder sinyallerini izler. Çarpışma riski doğarsa pilota dikey bir kaçış emri (RA) verir.',
      keyPoints: [
        { label: 'TA', text: '"Traffic, traffic": trafiği ara, hazır ol. Henüz manevra yok.' },
        { label: 'RA', text: '"Climb" veya "Descend" gibi bir emir: hemen ve yumuşakça uygula.' },
        { label: 'Telsiz', text: '"TCAS RA". Kontrolör ters talimat verirse: "Unable, TCAS RA".' },
        { label: 'Bitince', text: '"Clear of conflict" uyarısından sonra kontrolörün verdiği seviyeye dön ve bildir.' },
        { label: 'Daha öncelikli', text: 'Stall, windshear ve yere yaklaşma (GPWS) uyarıları RA\'dan önce gelir.' },
      ],
      interviewAnswer:
        "RA geldiğinde, kontrolör tersini söylese bile RA'yı uygularım. İki uçağın TCAS'ı birbiriyle anlaşır ve zıt yönler verir. Ben tersini yaparsam bu koordinasyonu bozarım. Kontrolöre \"TCAS RA\" derim, tehlike geçince verilen seviyeye dönerim.",
      commonMistake:
        'Diğer uçağı gözle gördüğünü düşünüp RA\'yı uygulamamak. Gördüğün uçak, sistemin uyardığı uçak olmayabilir.',
    },
    followUp: {
      question: '2002 Überlingen kazası bu kuralı nasıl değiştirdi?',
      answer:
        "Bir Tu-154 ile bir Boeing 757 çarpıştı, 71 kişi öldü. Tu-154'e TCAS \"tırman\" dedi ama ekip, kontrolörün \"alçal\" talimatını izledi. 757 de kendi TCAS'ına uyup alçalıyordu. Kazadan sonra ICAO, RA'ya uyulması gerektiğini kurallarda çok daha net yazdı.",
    },
    source: {
      label: 'FAA Lessons Learned: Überlingen',
      url: 'https://www.faa.gov/lessons_learned/transport_airplane/accidents/RA-85816',
    },
  },
  {
    id: 'qa_metar',
    type: 'technical_qa',
    title: "Bu METAR'ı Okur musun?",
    subtitle: 'Meydan hava raporu',
    badgeText: 'MÜLAKAT SORUSU // METEOROLOJİ',
    badgeColor: 'magenta',
    technicalQa: {
      category: 'Meteoroloji',
      question:
        'Örnek rapor: LTFM 261250Z 02018G30KT 3000 TSRA BKN012CB 15/13 Q1004. Havayı kendi cümlelerinle anlat. İniş için seni en çok ne düşündürür?',
      hint: 'Sırayla git: saat, rüzgâr, görüş, hava olayı, bulut, sıcaklık, basınç.',
      shortAnswer:
        "Ayın 26'sı, 12:50 UTC. Rüzgâr 020 dereceden 18 kt, hamle 30 kt. Görüş 3.000 m, yağmurlu gök gürültülü fırtına var. 1.200 ft'te parçalı kümülonimbus bulutu, sıcaklık 15, çiy noktası 13 derece, QNH 1004. Beni en çok meydandaki fırtına ve olası windshear düşündürür.",
      keyPoints: [
        { label: 'BKN', text: "Gökyüzünün 8'de 5-7'si kapalı. Bulut yüksekliği meydandan ölçülür." },
        { label: 'CB', text: 'Kümülonimbus: türbülans, buzlanma, dolu, yıldırım ve windshear habercisi.' },
        { label: 'G30', text: 'Hamle, ortalama rüzgârdan en az 10 kt fazlaysa rapora yazılır.' },
        { label: '15/13', text: 'Sıcaklık ile çiy noktası yakın: hava doymaya yakın, görüş daha da düşebilir.' },
      ],
      commonMistake:
        "Raporu kelime kelime çevirip bırakmak. Mülakatta asıl beklenen, uçuşa etkisini söylemendir: bekleme, ek yakıt, yedek meydan, windshear hazırlığı.",
    },
    followUp: {
      question: 'Pist yönünü 360 derece kabul et. Hamlede yan rüzgâr kaç knot?',
      answer:
        'Rüzgârla pist arasındaki açı 20 derece. Yan rüzgâr = 30 × sin 20° ≈ 10 kt, sağdan. Akılda kalan pratik: 30 derecede yarısı, 45 derecede yaklaşık %70\'i, 60 derece ve üstünde neredeyse tamamı.',
    },
    source: {
      label: 'Met Office: How to decode a METAR',
      url: 'https://docs.mavis.metoffice.gov.uk/guidance/metar-decode/',
    },
  },
  {
    id: 'qa_swept_wing',
    diagram: 'swept_wing',
    type: 'technical_qa',
    title: 'Kanatlar Neden Geriye Doğru Açılı?',
    subtitle: 'Ok açılı (swept) kanat',
    badgeText: 'MÜLAKAT SORUSU // AERODİNAMİK',
    badgeColor: 'magenta',
    technicalQa: {
      category: 'Aerodinamik',
      question:
        'Yolcu uçaklarının kanatları neden gövdeye dik değil de geriye doğru açılıdır? Bunun bedeli nedir?',
      hint: 'Hücum kenarına dik gelen hava, uçağın gerçek hızından yavaş mıdır?',
      shortAnswer:
        'Kanat, havanın yalnızca hücum kenarına dik gelen bölümünü "hisseder" ve bu bölüm uçağın hızından küçüktür. Böylece şok dalgası daha geç oluşur, kritik Mach yükselir ve uçak Mach 0.78-0.85 aralığında daha az sürüklemeyle uçar. Bedeli, düşük hızda daha zayıf taşımadır.',
      keyPoints: [
        { label: 'Kazanç', text: 'Kritik Mach yükselir, dalga sürüklemesi (wave drag) gecikir.' },
        { label: 'Bedel', text: 'Düşük hızda taşıma azalır; bu yüzden slat ve büyük flaplar gerekir.' },
        { label: 'Bedel', text: 'Kanat ucu önce stall olabilir ve uçak burnunu yukarı kaldırma eğilimi gösterebilir.' },
      ],
      commonMistake:
        '"Daha havalı ve hızlı olsun diye" ya da yalnızca "sürüklemeyi azaltır" demek. Doğru anahtar kelimeler: kritik Mach ve dalga sürüklemesi.',
    },
    followUp: {
      question: 'Dutch roll nedir ve ok açılı kanatla ilgisi ne?',
      answer:
        'Uçağın burnunu sağa sola savururken aynı anda iki yana yatmasıdır. Uçak yana kayınca öne gelen ok açılı kanat daha çok taşıma üretir ve uçağı yatırır; bu yatış etkisi salınımı besler. Yolcu uçaklarında yaw damper sistemi istikamet dümeniyle bunu otomatik söndürür.',
    },
    source: {
      label: 'SKYbrary: Wing Sweep',
      url: 'https://skybrary.aero/articles/wing-sweep',
    },
  },
  {
    id: 'spec_b737_max8',
    type: 'aircraft_spec',
    title: 'Boeing 737 MAX 8',
    subtitle: 'Dar gövde, kısa ve orta menzil',
    badgeText: 'THY FİLO // BOEING',
    badgeColor: 'amber',
    aircraftSpec: {
      engineModel: 'CFM LEAP-1B',
      engineThrust: '≈28.700 lbf',
      seatingCapacity: '151 (16 Business / 135 Economy)',
      maxTakeoffWeight: '82,6 t',
      cruiseSpeed: 'Mach 0.79',
      range: '≈3.500 nm (6.500 km)',
      wingspan: '35,92 m',
      thyFleetRole: 'Kısa ve orta menzilli iç ve dış hatlarda kullanılan dar gövde uçağıdır.',
      interviewTip:
        'Çift uçlu kanatçığının adı Advanced Technology (AT) winglet. LEAP-1B motoru önceki 737 motorundan büyük olduğu için kanadın daha önüne ve yukarısına yerleştirilmiştir; bu, uçağın burun davranışını değiştirmiştir.',
    },
    followUp: {
      question: 'MCAS nedir ve 737 MAX kazalarından hangi ders çıktı?',
      answer:
        'MCAS, yüksek hücum açısında burnu aşağı trimleyen bir yazılımdır. 2018 ve 2019\'daki iki kazada (toplam 346 ölü) hatalı bir hücum açısı sensörü yüzünden gereksiz yere defalarca devreye girdi. Dersler: kritik bir sistem tek sensöre bağlı olmamalı ve pilotlar sistemden haberdar edilip eğitilmelidir.',
    },
    source: {
      label: 'Boeing: Commercial Airplanes Reference Guide',
      url: 'https://www.boeing.com/productstory/Commercial_Airplanes_Reference_Guide.pdf',
    },
  },
  {
    id: 'qa_reverse_thrust',
    type: 'technical_qa',
    title: 'Ters İtme Neden Hemen Açılır?',
    subtitle: 'İnişte yavaşlama',
    badgeText: 'MÜLAKAT SORUSU // SİSTEMLER',
    badgeColor: 'magenta',
    technicalQa: {
      category: 'Uçak Sistemleri',
      question:
        'Ters itme (reverse thrust) neden teker koyar koymaz açılır da uçak yavaşlayınca rölantiye alınır?',
      hint: 'Aynı kuvvet, uçak hızlıyken mi daha çok enerji alır, yavaşken mi?',
      shortAnswer:
        'Ters itme en çok yüksek hızda işe yarar; geciktirirsem en verimli saniyeleri kaybederim. Yavaşladıkça etkisi azalır, üstelik motor kendi egzozunu veya pistteki parçaları emebilir. Bu yüzden uçak tipinin belirlediği hızda rölantiye alırım.',
      keyPoints: [
        { label: 'Asıl işi yapan', text: 'Tekerlek frenleri ve spoiler. Spoiler taşımayı keser, ağırlığı tekerleklere bindirir.' },
        { label: 'Ters itme', text: 'Frenlerin yükünü ve ısınmasını azaltır. Islak veya kaygan pistte değeri artar.' },
        { label: 'Sıra', text: 'Teker koy, spoilerların açıldığını doğrula, ters itmeyi geciktirme.' },
      ],
      commonMistake:
        '"Uçağı asıl durduran ters itmedir" demek. Kuru pistte işin büyük kısmını frenler yapar.',
    },
    followUp: {
      question: 'Ters itmeyi açtın ve pistin yetmeyeceğini düşündün. Pas geçer misin?',
      answer:
        'Hayır. Birçok uçak tipinde ters itme açıldıktan sonra pas geçmek yasaktır, çünkü kapaklar tam kapanmayabilir ve kalkış gücü tek taraflı gelebilir. Pas geçme kararı ters itmeden önce verilir; sonrasında tam durulur.',
    },
    source: {
      label: 'SKYbrary: Thrust Reversers',
      url: 'https://skybrary.aero/articles/thrust-reversers-flight-crew-guidance',
    },
  },
  {
    id: 'term_transponder_codes',
    type: 'aviation_term',
    title: 'Acil Durum Transponder Kodları',
    subtitle: 'Squawk 7500, 7600, 7700',
    badgeText: 'MÜLAKAT TERİMİ // ATC',
    badgeColor: 'green',
    aviationTerm: {
      shortDefinition:
        'Transponder\'a girilen dört haneli kodlardır. Kontrolörün ekranında uçağı hemen öne çıkarır.',
      keyPoints: [
        { label: '7500', text: 'Kanun dışı müdahale (uçak kaçırma).' },
        { label: '7600', text: 'Telsiz haberleşmesi kayboldu.' },
        { label: '7700', text: 'Genel acil durum.' },
        {
          label: '7601',
          text: "AB'de Mayıs 2025'te geldi: telsizi arızalı IFR uçak görerek şartlarda en yakın uygun meydana iniyorsa kullanılır.",
        },
      ],
      interviewAnswer:
        '7500 kaçırma, 7600 telsiz kaybı, 7700 acil durumdur. Kod, telsiz konuşmasının yerine geçmez. Önce uçağı uçururum, sonra yolumu belirlerim, sonra haberleşirim: aviate, navigate, communicate.',
      commonMistake:
        '7500 kodunu denemek ya da kodları çevirirken yanlışlıkla bu değerlerden geçmek. Gerçek bir güvenlik alarmı başlatabilir.',
    },
    followUp: {
      question: 'Bulut içinde IFR uçarken telsiz tamamen kesildi. Ne yaparsın?',
      answer:
        "7600 bağlarım; önce diğer frekansları, ikinci telsizi ve kulaklığı denerim. Olmazsa yayımlanmış usulü izlerim. AB kurallarında 2025'ten beri son verilen hız ve seviye 20 dakika korunur, sonra uçuş planına göre devam edilir. Süre ülkeye göre değişebildiği için uçulan ülkenin AIP'si esastır.",
    },
    source: {
      label: 'OPSGROUP: Avrupa telsiz kaybı kuralları',
      url: 'https://ops.group/blog/europe-updates-lost-comms-and-emergency-descent-rules/',
    },
  },
  {
    id: 'qa_decompression',
    type: 'technical_qa',
    title: 'Kabin Basıncı Aniden Düşerse?',
    subtitle: 'Hipoksi ve acil alçalma',
    badgeText: 'MÜLAKAT SORUSU // SİSTEMLER',
    badgeColor: 'magenta',
    technicalQa: {
      category: 'Uçak Sistemleri',
      question:
        "FL350'de kabin basıncı aniden kayboldu. İlk hareketin ne olur ve neden saniyeler önemlidir?",
      hint: 'Bu irtifada oksijensiz ne kadar süre mantıklı düşünebilirsin?',
      shortAnswer:
        "İlk iş oksijen maskemi takmaktır. FL350'de faydalı bilinç süresi yaklaşık 30-60 saniyedir, ani basınç kaybında yarıya inebilir. Maskesiz pilot kimseye yardım edemez. Sonra ekiple haberleşir, acil alçalmayı başlatırız.",
      keyPoints: [
        { label: '1', text: 'Maske tak, ekip haberleşmesini kur.' },
        { label: '2', text: 'Acil alçalma: 10.000 ft veya arazi yüksekse emniyetli en alçak irtifa.' },
        { label: '3', text: 'Kontrolöre acil durum bildir, gerekirse 7700 bağla.' },
        { label: '4', text: 'Yolcu maskelerinin düştüğünü doğrula; kabin yaklaşık 14.000 ft\'i aşınca otomatik düşer.' },
      ],
      commonMistake:
        'Önce sorunun nedenini aramak ya da kontrolörle konuşmak. Hipokside insan kendini iyi hisseder ama karar veremez; bu yüzden maske her şeyden önce gelir.',
    },
    followUp: {
      question: 'Yavaş basınç kaybı, ani olandan neden daha sinsi olabilir?',
      answer:
        "Ani kayıpta gürültü, sis ve soğuk hemen uyarır. Yavaş kayıpta ise belirtiler fark edilmeyebilir: hafif neşe, yavaş düşünme, morarma. 2005'teki Helios 522 kazasında ekip basınç uyarısını yanlış yorumladı ve bilincini kaybetti. Kabin irtifası uyarısında önce maske takılır.",
    },
    source: {
      label: 'Wikipedia (FAA değerleri): Time of useful consciousness',
      url: 'https://en.wikipedia.org/wiki/Time_of_useful_consciousness',
    },
  },
  {
    id: 'term_etops',
    type: 'aviation_term',
    title: 'ETOPS / EDTO',
    subtitle: 'Yedek meydandan uzak uçuş izni',
    badgeText: 'MÜLAKAT TERİMİ // KURALLAR',
    badgeColor: 'green',
    aviationTerm: {
      shortDefinition:
        'Uçağın, uygun bir meydandan belirli bir süreden daha uzakta uçabilmesi için gereken özel izindir.',
      keyPoints: [
        { label: '60 dk', text: 'Temel sınır. İki motorlu uçak izinsiz bundan uzağa gidemez.' },
        { label: 'Hesap', text: 'Süre, tek motorla uçuş hızında ve rüzgârsız havaya göre hesaplanır.' },
        { label: 'ETOPS 180', text: 'Rota boyunca en fazla 180 dakika uzaklıkta uygun bir meydan bulunmalıdır.' },
        { label: 'EDTO', text: "ICAO'nun yeni adı. İkiden fazla motorlu uçakları da kapsar." },
      ],
      interviewAnswer:
        "ETOPS, bir motor durduğunda uçağın uygun bir meydana emniyetle ulaşabileceğini gösteren izindir. Yalnızca uçağı değil, havayolunu da kapsar: bakım, ekip eğitimi, yedek meydan ve yakıt planı gerekir. A350 bu alanda 370 dakikaya kadar onay almıştır.",
      commonMistake:
        '"ETOPS okyanus içindir" demek. Çöl, kutup veya seyrek meydanlı kara bölgelerinde de gerekebilir.',
    },
    followUp: {
      question: 'ETOPS 180 uçağın en fazla 3 saat uçabileceği anlamına mı gelir?',
      answer:
        'Hayır. Uçuş 12 saat sürebilir. Sınır, rotanın herhangi bir noktasından uygun bir meydana tek motorla en fazla 180 dakikada ulaşabilmektir.',
    },
    source: {
      label: 'SKYbrary: EDTO',
      url: 'https://skybrary.aero/articles/extended-diversion-time-operations-edto',
    },
  },
  {
    id: 'qa_wake_turbulence',
    diagram: 'wake_turbulence',
    type: 'technical_qa',
    title: "A350'nin Arkasından İnerken",
    subtitle: 'Kuyruk türbülansı (wake turbulence)',
    badgeText: 'MÜLAKAT SORUSU // OPERASYON',
    badgeColor: 'magenta',
    technicalQa: {
      category: 'Uçuş Operasyonu',
      question:
        'Büyük bir uçağın arkasından iniyorsun. Kuyruk türbülansı hangi uçakta en güçlüdür ve ondan nasıl kaçınırsın?',
      hint: 'Kanat ucu girdapları taşımanın yan ürünüdür. Uçak ne zaman en yüksek hücum açısıyla uçar?',
      shortAnswer:
        'En güçlü girdap ağır, temiz (flapsız) ve yavaş uçağın arkasında oluşur. Girdaplar aşağı doğru çöker. Bu yüzden öndeki uçağın süzülüş yolunda veya üstünde kalır, onun teker koyduğu noktanın ilerisine inerim ve ayırma mesafesine uyarım.',
      keyPoints: [
        { label: 'Hareket', text: 'Dakikada birkaç yüz ft çöker; yere yakınken 2-3 kt hızla yanlara yayılır.' },
        { label: 'Tuzak', text: '1-5 kt hafif yan rüzgâr, girdabı pistin üzerinde tutabilir.' },
        { label: 'Kalkışta', text: "Öndeki uçağın burnunu kaldırdığı noktadan önce havalan, yolunun üstünde kal." },
      ],
      commonMistake:
        '"Rüzgâr yoksa sorun da yoktur" demek. Sakin havada girdap daha uzun yaşar.',
    },
    followUp: {
      question: 'Uçağın kuyruk türbülansına girdi ve aniden yatmaya başladı. Ne yaparsın?',
      answer:
        'Kanatçıkla (aileron) yumuşakça düzeltirim, istikamet dümenine sert ve ters ters basmam. Yere yakınsam pas geçerim. Girdap dar bir alandadır; çoğu zaman uçak kısa sürede dışarı çıkar.',
    },
    source: {
      label: 'FAA AIM 7-4: Wake Turbulence',
      url: 'https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap7_section_4.html',
    },
  },
  {
    id: 'spec_b777_300er',
    type: 'aircraft_spec',
    title: 'Boeing 777-300ER',
    subtitle: 'Geniş gövde, yüksek kapasite',
    badgeText: 'THY FİLO // BOEING',
    badgeColor: 'amber',
    aircraftSpec: {
      engineModel: 'General Electric GE90-115B',
      engineThrust: '115.300 lbf (513 kN)',
      seatingCapacity: '349 veya 400',
      maxTakeoffWeight: '351,5 t',
      cruiseSpeed: 'Mach 0.84',
      range: '≈7.370 nm (13.650 km)',
      wingspan: '64,80 m',
      thyFleetRole:
        'Yolcunun ve kargonun yoğun olduğu uzun hatlarda, yüksek kapasitesiyle öne çıkar.',
      interviewTip:
        "GE90 testte 127.900 lbf ile itki rekoru kırdı; rekor daha sonra 777X'in motoru GE9X'e (134.300 lbf) geçti. Fan çapı yaklaşık 3,25 m'dir; 737'nin gövde genişliği ise 3,76 m'dir.",
    },
    followUp: {
      question: "777-300ER'de kalkışta kuyruk çarpması (tail strike) neden daha çok düşünülür?",
      answer:
        "Gövde yaklaşık 74 m uzunluğundadır; burun aynı açıyla kalktığında kuyruk yere daha çok yaklaşır. Rotasyon bu yüzden ölçülü ve doğru hızda yapılır. Yarı kollu (semi-levered) ana iniş takımı da uçağın arka tekerlekler üzerinde dönmesini sağlayıp kuyruk payını artırır.",
    },
    source: {
      label: 'GE Aerospace: GE90',
      url: 'https://www.geaerospace.com/propulsion/turbofan/ge90',
    },
  },
  {
    id: 'qa_top_of_descent',
    type: 'technical_qa',
    title: 'Alçalmaya Nerede Başlarsın?',
    subtitle: 'Kafadan hesap: 3 kuralı',
    badgeText: 'MÜLAKAT SORUSU // KAFADAN HESAP',
    badgeColor: 'magenta',
    technicalQa: {
      category: 'Uçuş Operasyonu',
      question:
        "FL350'desin ve meydana 3.000 ft'te varman gerekiyor. Kaç mil kala alçalmaya başlarsın? Hesabını sesli yap.",
      hint: 'Her 1.000 ft için 3 deniz mili.',
      shortAnswer:
        "35.000 eksi 3.000, yani 32.000 ft vereceğim. 32 çarpı 3, 96 mil eder. Yavaşlamak için yaklaşık 10 mil eklerim: 105 mil civarında başlarım. Arka rüzgâr varsa daha erken, karşı rüzgâr varsa daha geç.",
      keyPoints: [
        { label: 'Mesafe', text: 'Verilecek irtifa (bin ft) × 3 = deniz mili.' },
        { label: 'Alçalma hızı', text: 'Yer hızı × 5 ≈ 3 derecelik süzülüşte ft/dk. 140 kt için 700 ft/dk.' },
        { label: 'Kontrol', text: 'Yolda tekrar hesapla: 60 mil kala hedef irtifanın yaklaşık 20.000 ft üstünde olmalısın.' },
      ],
      commonMistake:
        'Sonucu sessizce hesaplayıp tek sayı söylemek. Mülakatta nasıl düşündüğün de değerlendirilir; adımları sesli anlat.',
    },
    followUp: {
      question: 'Yer hızın 480 kt. Bir dakikada kaç mil gidersin? 96 mil kaç dakika sürer?',
      answer:
        '480 bölü 60, dakikada 8 mil. 96 bölü 8, 12 dakika. Gerçekte alçalırken hız azaldığı için biraz daha uzun sürer.',
    },
    source: {
      label: 'Wikipedia: Rule of three (aeronautics)',
      url: 'https://en.wikipedia.org/wiki/Rule_of_three_(aeronautics)',
    },
  },
  {
    id: 'term_stabilized_approach',
    diagram: 'stabilized_approach',
    type: 'aviation_term',
    title: 'Stabilize Yaklaşma',
    subtitle: '1.000 ft ve 500 ft kapıları',
    badgeText: 'MÜLAKAT TERİMİ // PROSEDÜR',
    badgeColor: 'green',
    aviationTerm: {
      shortDefinition:
        'Uçağın belirli bir yükseklikte doğru yolda, doğru hızda ve inişe hazır olması kuralıdır. Hazır değilse pas geçilir.',
      keyPoints: [
        { label: 'Kapı', text: "Aletli havada (IMC) 1.000 ft, görerek havada (VMC) 500 ft; meydan üstünden." },
        { label: 'Yol', text: 'Doğru uçuş yolunda, yalnızca küçük düzeltmelerle.' },
        { label: 'Hız', text: 'VREF ile VREF + 20 kt arasında.' },
        { label: 'Alçalma', text: 'En fazla 1.000 ft/dk; fazlası gerekiyorsa önceden brifingi yapılmış olmalı.' },
        { label: 'Uçak', text: 'İniş takımı ve flaplar inişe hazır, güç uygun, kontrol listeleri bitmiş.' },
      ],
      interviewAnswer:
        'Kapıda bu şartlardan biri eksikse pas geçerim. Sonradan toparlamaya çalışmam. Pas geçmek başarısızlık değil, normal bir manevradır.',
      commonMistake:
        '"Biraz hızlıydım ama pist uzundu, indirdim" demek. Bu değerler Flight Safety Foundation önerisidir; şirketin sınırları daha dar olabilir ve onlar geçerlidir.',
    },
    followUp: {
      question: 'Son yaklaşmada %10 fazla hız, iniş mesafesini ne kadar uzatır?',
      answer:
        "Yaklaşık %20. Enerji hızın karesiyle artar. FAA'nın örneğinde VREF 120 kt iken eşik 132 kt ile geçilirse 3.000 ft'lik iniş mesafesi 3.600 ft olur. 10 kt arka rüzgâr da mesafeyi yaklaşık %21 uzatır.",
    },
    source: {
      label: 'SKYbrary: Stabilised Approach',
      url: 'https://skybrary.aero/tutorials/stabilised-approach',
    },
  },
  {
    id: 'qa_icing',
    type: 'technical_qa',
    title: 'Birkaç Milimetre Buz Neden Önemli?',
    subtitle: 'Uçuşta buzlanma',
    badgeText: 'MÜLAKAT SORUSU // METEOROLOJİ',
    badgeColor: 'magenta',
    technicalQa: {
      category: 'Meteoroloji',
      question: 'Kanatta ince bir buz tabakası uçağı nasıl etkiler? En çok nerede buzlanma beklersin?',
      hint: 'Asıl sorun buzun ağırlığı mı, yoksa kanadın bozulan şekli mi?',
      shortAnswer:
        "Asıl tehlike ağırlık değil, bozulan kanat şeklidir. Taşıma azalır, sürükleme artar ve uçak normalden düşük hücum açısında, bazen uyarı gelmeden stall olabilir. En çok 0 derecenin hemen altındaki bulutlarda, aşırı soğumuş su damlacıkları varken beklerim.",
      keyPoints: [
        { label: 'Aşırı soğumuş su', text: '0 derecenin altında hâlâ sıvı olan damlacık. Uçağa çarpınca donar.' },
        { label: 'En tehlikelisi', text: 'Donan yağmur ve iri damlacıklar: korunan bölgenin arkasında da buz yapabilir.' },
        { label: 'Korunma', text: 'Buz önlemeyi el kitabına göre kullan, gerekirse irtifa veya rota değiştirerek çık.' },
      ],
      commonMistake:
        '"Hava ne kadar soğuksa buzlanma o kadar kötüdür" demek. -40 derece civarında suyun neredeyse tamamı zaten buzdur ve uçağa daha az yapışır.',
    },
    followUp: {
      question: 'Yerde kanatta ince kırağı var, kalkışa gidilir mi?',
      answer:
        'Hayır. Temiz uçak ilkesi (clean aircraft concept) gereği kanat, kuyruk ve kumanda yüzeyleri temizlenmeden kalkılmaz. Uçak buzdan arındırılır; koruyucu sıvının etki süresi (holdover time) dolarsa yeniden kontrol edilir. Yalnızca el kitabının açıkça izin verdiği istisnalar geçerlidir.',
    },
    source: {
      label: 'SKYbrary: In-Flight Icing',
      url: 'https://skybrary.aero/articles/flight-icing',
    },
  },
  {
    id: 'qa_bypass_ratio',
    type: 'technical_qa',
    title: 'Motorların Fanı Neden Bu Kadar Büyük?',
    subtitle: 'Turbofan ve bypass oranı',
    badgeText: 'MÜLAKAT SORUSU // SİSTEMLER',
    badgeColor: 'magenta',
    technicalQa: {
      category: 'Uçak Sistemleri',
      question:
        'Bypass oranı nedir? Yeni motorlarda fan neden giderek büyüyor?',
      hint: 'Aynı itki için çok havayı az mı hızlandırmalı, az havayı çok mu?',
      shortAnswer:
        'Bypass oranı, çekirdeğin çevresinden geçen havanın çekirdekten geçen havaya oranıdır. Büyük fan çok miktarda havayı az hızlandırır; bu, az havayı çok hızlandırmaktan daha verimli ve daha sessizdir. Yolcu uçaklarında itkinin büyük kısmı fandan gelir.',
      keyPoints: [
        { label: 'Örnek', text: "787-9'daki GEnx-1B motorunda bypass oranı kalkışta yaklaşık 9:1'dir." },
        { label: 'Çalışma sırası', text: 'Fan, kompresör, yanma odası, türbin, egzoz. Türbin, fanı ve kompresörü çevirir.' },
        { label: 'Sınır', text: 'Fan büyüdükçe ağırlık, sürükleme ve kanat altındaki yer sorun olur.' },
      ],
      commonMistake:
        '"İtkiyi arkadan çıkan sıcak gaz sağlar" demek. Bu eski turbojetler için doğrudur; modern turbofanda asıl iş fanındır.',
    },
    followUp: {
      question: 'Tırmanırken motorun itkisi neden azalır?',
      answer:
        'Yükseldikçe hava seyrelir, motora giren hava kütlesi azalır ve itki düşer. Buna karşılık sürükleme de azalır ve soğuk hava motorun verimini artırır; bu yüzden jetler yüksekte daha ekonomik uçar.',
    },
    source: {
      label: 'NASA Glenn: Turbofan Engine',
      url: 'https://www.grc.nasa.gov/www/K-12/airplane/aturbf.html',
    },
  },
  {
    id: 'qa_crosswind',
    diagram: 'crosswind',
    type: 'technical_qa',
    title: 'Yan Rüzgârda Nasıl İnilir?',
    subtitle: 'Crab ve de-crab',
    badgeText: 'MÜLAKAT SORUSU // OPERASYON',
    badgeColor: 'magenta',
    technicalQa: {
      category: 'Uçuş Operasyonu',
      question:
        'Yan rüzgârlı yaklaşmada uçağın burnu neden pistin yanına bakar? Teker koymadan önce ne yaparsın?',
      hint: 'Uçak hava kütlesiyle birlikte sürüklenir. Yer izini pist ortasında tutmak için ne gerekir?',
      shortAnswer:
        'Burnu rüzgâra çevirerek sürüklenmeyi dengelerim; buna crab denir. Palyede istikamet dümeniyle burnu pist eksenine alır, oluşan yatışı kanatçıkla karşılarım ve kanatları düze yakın tutarak teker koyarım.',
      keyPoints: [
        { label: 'Crab', text: 'Kanatlar düz, burun rüzgâra dönük. Yolcu uçaklarında yaygın yaklaşma biçimi.' },
        { label: 'De-crab', text: 'Teker koymadan hemen önce burnu pist eksenine almak.' },
        { label: 'Yatış sınırı', text: 'Kanat altındaki motorlar yüzünden fazla yatış, motorun piste sürtmesine yol açabilir.' },
      ],
      commonMistake:
        'Teker koyunca kumandaları bırakmak. Rüzgâr hâlâ eser; uçak yavaşlayana kadar istikamet ve yatış kontrolü sürer.',
    },
    followUp: {
      question: 'Yan rüzgâr sınırın içinde ama pist ıslak ve kaygan. Kararın değişir mi?',
      answer:
        'Evet, sınır değişebilir. Kaygan pistte tekerleklerin yanal tutuşu azalır; bu yüzden şirket ve üretici daha düşük yan rüzgâr sınırları verir. Güncel pist durumuna göre bakar, aşılıyorsa başka pist, bekleme veya yedek meydan seçerim.',
    },
    source: {
      label: 'SKYbrary: Cross-wind Landings',
      url: 'https://skybrary.aero/articles/cross-wind-landings',
    },
  },
  {
    id: 'term_pace',
    type: 'aviation_term',
    title: 'THY Take-Off Cadet: PACE',
    subtitle: 'Aday pilot değerlendirme aşamaları',
    badgeText: 'MÜLAKAT TERİMİ // SÜREÇ',
    badgeColor: 'green',
    aviationTerm: {
      shortDefinition:
        "PACE, THY'nin aday pilot değerlendirmesindeki üç ana aşamanın adıdır. Belge kontrolü ve İngilizce testinden sonra başlar.",
      keyPoints: [
        { label: 'PACE-A', text: 'Aptitude: psikometrik testler.' },
        { label: 'PACE-B', text: 'Behaviour: mesleğin gerektirdiği temel yetkinliklerin değerlendirilmesi.' },
        { label: 'PACE-C', text: 'Committee: insan kaynakları ve uçuş biriminin birlikte yaptığı kapsamlı mülakat.' },
        { label: 'Sonra', text: 'Ön muayene, işe giriş muayenesi (Class 1 sağlık sertifikası) ve iş teklifi.' },
      ],
      interviewAnswer:
        'Bir ekip çalışması örneği anlatırken dört adım kullanırım: durum neydi, görevim neydi, ben ne yaptım, sonuç ne oldu ve ne öğrendim. Hatayı saklamam; ondan sonra neyi farklı yaptığımı söylerim.',
      commonMistake:
        'Yalnızca teknik soru ezberlemek. Süreçte davranış ve yetkinlik için ayrı bir aşama vardır. İlan şartları değişebilir; başvurmadan önce THY kariyer sayfasına bak.',
    },
    followUp: {
      question: '"Bize yaptığın bir hatayı anlat" derlerse nasıl cevap verirsin?',
      answer:
        'Gerçek ama ölçülü bir örnek seç. Hatayı kendin üstlen, nasıl fark ettiğini ve hemen ne yaptığını söyle, sonra tekrarını nasıl önlediğini anlat. "Hiç hata yapmam" ya da "fazla mükemmeliyetçiyim" cevapları inandırıcı gelmez.',
    },
    source: {
      label: 'THY Kariyer: Take-Off Cadet süreci',
      url: 'https://careers.turkishairlines.com/CMSFiles/Image/Content/639057266120150197.pdf',
    },
  },
  {
    id: 'qa_mach_tuck',
    type: 'technical_qa',
    title: 'Mach Tuck Nedir?',
    subtitle: 'Ses hızına yakın uçuş',
    badgeText: 'MÜLAKAT SORUSU // AERODİNAMİK',
    badgeColor: 'magenta',
    technicalQa: {
      category: 'Aerodinamik',
      question:
        'Uçak azami Mach sınırına yaklaşırken burnu neden kendiliğinden aşağı inmek ister? Uçak bunu nasıl telafi eder?',
      hint: 'Şok dalgası geriye kayınca taşımanın merkezi nereye gider?',
      shortAnswer:
        'Hız arttıkça kanat üstündeki şok dalgası güçlenip geriye kayar, basınç merkezi de onunla geriye gider. Kuyruğa gelen aşağı yönlü hava akımı da azalır. İkisi birlikte burnu aşağı iter. Mach trim sistemi kuyruğu otomatik ayarlayarak bunu dengeler.',
      keyPoints: [
        { label: 'Neden tehlikeli', text: 'Burun indikçe hız artar, hız arttıkça burun daha çok iner.' },
        { label: 'Koruma', text: 'MMO sınırı, aşırı hız uyarısı ve Mach trim ya da uçuş kontrol bilgisayarları.' },
        { label: 'Pilot', text: 'Gücü azaltır, gerekirse hız frenini açar ve burnu yumuşakça toparlar.' },
      ],
      commonMistake:
        'Mach tuck ile stall sonrası burun düşmesini karıştırmak. Birinin nedeni fazla Mach, diğerinin nedeni fazla hücum açısıdır.',
    },
    followUp: {
      question: '"Coffin corner" nedir?',
      answer:
        'Çok yüksekte düşük hız sınırı (stall) ile yüksek hız sınırı (Mach) birbirine yaklaşır ve arada dar bir hız aralığı kalır. Türbülans veya dik dönüş bu payı daha da azaltır. Bu yüzden ağır uçak, azami irtifasına kadar tırmanmak yerine yakıt azaldıkça kademeli yükselir.',
    },
    source: {
      label: 'SKYbrary: Mach Tuck',
      url: 'https://skybrary.aero/articles/mach-tuck',
    },
  },
  {
    id: 'qa_hydroplaning',
    type: 'technical_qa',
    title: 'Islak Pistte Lastik Neden Tutunamaz?',
    subtitle: 'Suda kızaklama (hydroplaning)',
    badgeText: 'MÜLAKAT SORUSU // OPERASYON',
    badgeColor: 'magenta',
    technicalQa: {
      category: 'Uçuş Operasyonu',
      question:
        'Hydroplaning nedir? Lastik basıncı 200 psi olan bir uçakta yaklaşık hangi hızda başlar?',
      hint: 'Kural: 9 × √basınç (psi).',
      shortAnswer:
        'Lastiğin suyun üzerine çıkıp pistle temasını kaybetmesidir; fren ve yön kontrolü zayıflar. Kurala göre 9 çarpı 200\'ün karekökü, yani yaklaşık 127 kt. Yolcu uçakları bu hızın üstünde teker koyabildiği için inişin başında risk gerçektir.',
      keyPoints: [
        { label: 'Dinamik', text: 'Birikmiş suda ve yüksek hızda: lastik suyun üstüne çıkar.' },
        { label: 'Viskoz', text: 'Çok ince su filminde, kauçuk kaplı pürüzsüz yüzeyde; daha düşük hızda da olur.' },
        { label: 'Kauçuk erimesi', text: 'Kilitlenen lastik ısınır, altındaki su buhara döner.' },
        { label: 'Önlem', text: 'Doğru hız, doğru noktaya kararlı teker koyuş, spoiler ve ters itmeyi geciktirmeme.' },
      ],
      commonMistake:
        'Islak pistte "yumuşacık" iniş yapmaya çalışmak. Uzun süzülmek pisti tüketir; kararlı bir teker koyuş lastiğin suyu yarıp piste ulaşmasına yardım eder.',
    },
    followUp: {
      question: 'Uçak kızaklamaya başladı, frene daha sert basmak işe yarar mı?',
      answer:
        'Hayır, lastik pistle temas etmiyorsa fren gücü artmaz. Anti-skid sisteminin çalışmasına izin veririm, ters itme ve spoilerlardan yararlanırım, yönü yumuşak kumandayla korurum. Uçak yavaşladıkça lastik yeniden tutunur.',
    },
    source: {
      label: 'Pilot Institute: Aircraft Hydroplaning',
      url: 'https://pilotinstitute.com/aircraft-hydroplaning/',
    },
  },
];

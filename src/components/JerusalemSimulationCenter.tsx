import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Clock,
  Footprints,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Moon,
  Pause,
  Play,
  RotateCw,
  Sun,
  Sunset,
} from 'lucide-react';

type SimTab = 'sim1' | 'sim2' | 'sim3' | 'sim4';
type MapTimeMode = 'day' | 'sunset' | 'night';
type IsraMode = 'isra' | 'qibla';

interface EraItem {
  year: string;
  short: string;
  title: string;
  desc: string;
  facts: string[];
  sky: [string, string];
  theme: string;
  dome: boolean;
  walls: string;
  banner: string;
}

interface LandmarkItem {
  id: string;
  name: string;
  cat: string;
  x: number;
  y: number;
  r: number;
  color: string;
  desc: string;
  facts: string[];
}

interface PalStage {
  year: string;
  title: string;
  desc: string;
  palPct: number;
  isrPct: number;
  facts: string[];
}

const ERAS: EraItem[] = [
  {
    year: "M.Ö. 1900'ler",
    short: 'Hz. İbrahim',
    title: 'Hz. İbrahim ve Peygamberler Diyarı',
    desc: "Hz. İbrahim (a.s.) Kenan diyarına ve Kudüs'ün güneyindeki El-Halil bölgesine gelerek tevhid inancını yerleştirdi. Kudüs, binlerce yıl boyunca peygamberlerin ayak izlerini taşıyan mübarek bir merkez oldu.",
    facts: [
      'Hz. İbrahim, Hz. İshak ve Hz. Yakup (a.s.) bu mübarek coğrafyada yaşadı.',
      "Kudüs adı 'kutsallık' ve 'bereket' anlamını taşır.",
    ],
    sky: ['#2A4A6B', '#D9A76A'],
    theme: 'ancient',
    dome: false,
    walls: 'early',
    banner: '#C4A02D',
  },
  {
    year: 'M.Ö. 1000',
    short: 'Hz. Davud & Süleyman',
    title: 'Hz. Davud ve Hz. Süleyman Dönemi',
    desc: "Talut'tan sonra başa geçen Hz. Davud (a.s.) Kudüs'ü başkent yaptı ve Mescid-i Aksa'nın temelini attı. Oğlu Hz. Süleyman (a.s.) kutsal mabedin inşasını tamamladı.",
    facts: [
      "Mescid-i Aksa, Mescid-i Haram'dan 40 yıl sonra temeli atılan ikinci mukaddes mescittir.",
      "Sion Tepesi'nde peygamberler mirası şekillendi.",
    ],
    sky: ['#1F4468', '#E2B86B'],
    theme: 'solomon',
    dome: false,
    walls: 'stone',
    banner: '#D4AF37',
  },
  {
    year: '621 – 624',
    short: 'İsra & Miraç',
    title: 'İsra, Miraç ve İlk Kıblemiz',
    desc: "Peygamber Efendimiz (s.a.s.) bir gece Mescid-i Haram'dan Mescid-i Aksa'ya yürütüldü, tüm peygamberlere imamlık yaptı ve göklere yükseldi. Müslümanlar hicretten sonra yaklaşık 17 ay Kudüs'e yönelerek namaz kıldı.",
    facts: [
      'İsra Suresi 1. ayet Kudüs ve çevresinin mübarek kılındığını bildirir.',
      "624 yılında Bakara 2/144 ayetiyle kıble Kâbe'ye çevrildi.",
    ],
    sky: ['#071327', '#0F4B4B'],
    theme: 'night_miraj',
    dome: false,
    walls: 'stone',
    banner: '#19C99B',
  },
  {
    year: '638',
    short: "Hz. Ömer'in Fethi",
    title: "Hz. Ömer'in Barışçıl Fethi ve Emanname",
    desc: "Kudüs, Hz. Ömer (r.a.) döneminde barış yoluyla fethedildi. Hz. Ömer halka can, mal ve ibadet özgürlüğünü güvence altına alan meşhur Emannamesi'ni verdi; Kıyame Kilisesi'nde namaz kılmayarak kilisenin korunmasını sağladı.",
    facts: [
      "Hz. Ömer, Kudüs'te adalet ve birlikte yaşama hukukunun temelini attı.",
      'Namaz kıldığı yere daha sonra Hz. Ömer Camii inşa edildi.',
    ],
    sky: ['#14455E', '#7AC6B4'],
    theme: 'umar',
    dome: false,
    walls: 'stone',
    banner: '#009B72',
  },
  {
    year: '691',
    short: "Kubbetü's-Sahra",
    title: "Emeviler ve Kubbetü's-Sahra'nın İnşası",
    desc: "Emevi Halifesi Abdülmelik b. Mervan, Peygamberimizin Miraç'a yükseldiği Muallak Kayası üzerine sekizgen planlı ve altın kubbeli Kubbetü's-Sahra'yı yaptırdı.",
    facts: [
      "Kubbetü's-Sahra, İslam dünyasının en eski özgün mimari şaheserlerindendir.",
      'Kıble Mescidi de Emeviler döneminde imar edildi.',
    ],
    sky: ['#163B59', '#E6B85C'],
    theme: 'umayyad',
    dome: true,
    walls: 'stone',
    banner: '#E8C553',
  },
  {
    year: '1099',
    short: 'Haçlı İşgali',
    title: 'Haçlı Seferi ve Karanlık Yıllar',
    desc: "1099'da Kudüs'ü işgal eden Haçlılar, Mescid-i Aksa'da 60 bin Müslümanı katletti. Kubbetü's-Sahra kiliseye çevrildi ve Mescid-i Aksa'nın alt bölümleri Tapınak Şövalyelerince ahır olarak kullanıldı.",
    facts: [
      'Kudüs 88 yıl boyunca Haçlı Latin Krallığı işgalinde kaldı.',
      "İslam dünyası Kudüs'ün kurtuluşu için büyük bir diriliş hazırlığına girdi.",
    ],
    sky: ['#2A1B24', '#6E3232'],
    theme: 'crusade',
    dome: true,
    walls: 'dark',
    banner: '#A93226',
  },
  {
    year: '1187',
    short: 'Selahaddin Eyyubi',
    title: "Hıttin Zaferi ve Selahaddin'in Vicdanı",
    desc: "Selahaddin Eyyubi, 1187 Hıttin Savaşı'nın ardından Kudüs'ü yeniden fethetti. Mescid-i Aksa'yı gül sularıyla yıkattı, Haçlı izlerini sildi ve Nureddin Zengi'nin çivisiz kündekâri minberini Mescid-i Aksa'ya yerleştirdi.",
    facts: [
      'Haçlıların aksine sivil halka merhametle davrandı ve eman verdi.',
      '3.000 parçalık kündekâri minber 1969 yangınına kadar ayakta kaldı.',
    ],
    sky: ['#0F3C4C', '#F2C14E'],
    theme: 'saladin',
    dome: true,
    walls: 'stone',
    banner: '#F0CB5A',
  },
  {
    year: '1516 – 1546',
    short: 'Osmanlı Çağı',
    title: 'Yavuz Sultan Selim ve Kanuni Sultan Süleyman',
    desc: "1516 Mercidabık Savaşı ile Kudüs Osmanlı himayesine girdi. Yavuz Sultan Selim şehre 'Kudüs-i Şerif' adını verdi. Kanuni Sultan Süleyman 1536–1540'ta bugünkü görkemli surları inşa ettirdi, 1545'te Kubbetü's-Sahra çinilerini yeniletti.",
    facts: [
      'Kudüs 400 yıl boyunca (1516–1917) Osmanlı adalet ve huzur ikliminde yaşadı.',
      'Su yolları, sebiller, hamamlar ve 7 tarihî kapı bu dönemde şekillendi.',
    ],
    sky: ['#0E3A4D', '#D8A24A'],
    theme: 'ottoman',
    dome: true,
    walls: 'kanuni',
    banner: '#00A87E',
  },
  {
    year: '1897 – 1901',
    short: 'II. Abdülhamid',
    title: "Sultan II. Abdülhamid'in Tarihi Duruşu",
    desc: "1897 Basel Kongresi sonrası Theodor Herzl'in borçları ödeme karşılığında Filistin'de toprak talebini Sultan II. Abdülhamid kesin bir dille reddetti: 'Ben vatan toprağını satmam!' Ayrıca 1892'de Yafa-Kudüs demiryolunu yaptırdı.",
    facts: [
      "Kubbetü's-Sahra'nın dış çinilerine Hattat Muhammed Şefik'e Yasin Suresi'ni yazdırdı.",
      'Yafa Saat Kulesi (1901) ve Kudüs imar vakıflarını güçlendirdi.',
    ],
    sky: ['#162C46', '#B8893D'],
    theme: 'abdulhamid',
    dome: true,
    walls: 'kanuni',
    banner: '#C4A02D',
  },
  {
    year: '1948 – Günümüz',
    short: 'İşgal ve Sorumluluk',
    title: "Nakba, 1967 İşgali ve Kudüs Ben'im Şuuru",
    desc: "1917 Balfour Deklarasyonu ve İngiliz mandası ardından 1948'de 700.000+ Filistinli sürgün edildi (Nakba). 1967 Altı Gün Savaşı ile Doğu Kudüs işgal edildi. Bugün Kudüs Ben'im bilinci, bu kutsal mirasa sahip çıkma sorumluluğudur.",
    facts: [
      "İsrail'in Kudüs'ü başkent ilanı uluslararası hukukça tanınmamaktadır.",
      'Kudüs: Bir Şehir, Bir Şuur, Bir Sorumluluk!',
    ],
    sky: ['#0D2133', '#166052'],
    theme: 'modern',
    dome: true,
    walls: 'kanuni',
    banner: '#26E0AE',
  },
];

const LANDMARKS: LandmarkItem[] = [
  {
    id: 'sahra',
    name: "Kubbetü's-Sahra",
    cat: 'HAREM-İ ŞERİF',
    x: 520,
    y: 235,
    r: 36,
    color: '#E8C553',
    desc: "Emevi Halifesi Abdülmelik b. Mervan tarafından 691'de Muallak Kayası üzerine inşa edilen altın kubbeli sekizgen mescittir.",
    facts: [
      "144 dönümlük Harem-i Şerif'in tam kalbinde yer alır.",
      "Kanuni Sultan Süleyman 1545'te dış çinilerini yeniletmiştir.",
      "II. Abdülhamid dış cepheye Yasin Suresi'ni yazdırmıştır.",
    ],
  },
  {
    id: 'kible',
    name: 'Kıble Mescidi (Mescid-i Aksa)',
    cat: 'HAREM-İ ŞERİF',
    x: 525,
    y: 365,
    r: 32,
    color: '#6D8B99',
    desc: 'Mescid-i Aksa alanının güneyindeki kurşun kubbeli ana camidir. Esasında Mescid-i Aksa 144 dönümlük tüm avlunun adıdır.',
    facts: [
      "Selahaddin Eyyubi 1187'de Nureddin Zengi'nin çivisiz minberini buraya koymuştur.",
      "1969 yangınında yanan minber, Türk-Ürdün-Endonezyalı ustalarca 2007'de yenilenmiştir.",
      'İlk kıblemiz, ikinci mescidimiz ve üçüncü haremimizdir.',
    ],
  },
  {
    id: 'mervan',
    name: 'Mervan Mescidi',
    cat: 'HAREM-İ ŞERİF',
    x: 615,
    y: 372,
    r: 20,
    color: '#36A888',
    desc: "Harem-i Şerif'in güneydoğu köşesinde yer altında bulunan, binlerce kişinin aynı anda ibadet edebildiği geniş tarihî mescittir.",
    facts: [
      'Emeviler döneminden itibaren kullanılan tonozlu devasa bir salondur.',
      'Haçlı işgali sırasında Tapınak Şövalyeleri burayı ahır olarak kullanmıştır.',
    ],
  },
  {
    id: 'burak',
    name: 'Burak Mescidi & Duvarı',
    cat: 'HAREM-İ ŞERİF',
    x: 432,
    y: 328,
    r: 20,
    color: '#C4A02D',
    desc: 'Peygamber Efendimizin (s.a.s.) Miraç gecesi Burak bineğini bağladığı batı duvarı ve mescittir. Yahudiler dış yüzünü Ağlama Duvarı olarak anar.',
    facts: [
      'Duvar yaklaşık 485 metre uzunluğunda ve 18 metre yüksekliğindedir.',
      'İslam tarihinde Burak Duvarı adıyla bilinir.',
    ],
  },
  {
    id: 'mirac',
    name: 'Miraç Kubbesi',
    cat: 'HAREM-İ ŞERİF',
    x: 468,
    y: 190,
    r: 16,
    color: '#47C6A5',
    desc: "Kubbetü's-Sahra'nın kuzeybatısında yer alan ve Miraç hadisesinin hatırasını yaşatan zarif sekizgen kubbedir.",
    facts: ['Eyyubiler döneminde bugünkü zarif formuna kavuşturulmuştur.'],
  },
  {
    id: 'omer',
    name: 'Hz. Ömer Camii & Kıyame Kilisesi',
    cat: 'ESKİ KUDÜS',
    x: 255,
    y: 245,
    r: 24,
    color: '#26E0AE',
    desc: "Hz. Ömer (r.a.), 638'de Kıyame Kilisesi'ni gezerken namaz vakti girince kiliseye dokunulmasın diye dışarıda namaz kılmıştır. O noktaya Hz. Ömer Camii yapılmıştır.",
    facts: [
      "Kıyame Kilisesi'nin anahtarı Hz. Ömer'den beri Müslüman bir ailenin emanetindedir.",
      "Kudüs'teki İslam hoşgörüsünün en güçlü tarihî belgesidir.",
    ],
  },
  {
    id: 'sam',
    name: "Şam Kapısı (Babü'l-Amud)",
    cat: '7 TARİHİ KAPI',
    x: 365,
    y: 75,
    r: 17,
    color: '#F0CB5A',
    desc: "Kanuni Sultan Süleyman'ın 1536–1540'ta yaptırdığı surların kuzeydeki en görkemli kapısıdır.",
    facts: [
      "Eski Kudüs'ün 7 açık tarihî kapısından en ihtişamlısıdır.",
      "Müslüman Mahallesi'nin ana girişlerinden biridir.",
    ],
  },
  {
    id: 'halil',
    name: 'El-Halil Kapısı (Yafa Kapısı)',
    cat: '7 TARİHİ KAPI',
    x: 145,
    y: 280,
    r: 17,
    color: '#F0CB5A',
    desc: 'Osmanlı döneminde gümrük kontrol, vergi ve pazar giriş kapısı olarak kullanılmıştır. İçeride Hz. Ömer Meydanı bulunur.',
    facts: ['Osmanlı mimarlarından Mühendis Muhammed Çelebi’nin kabri buradaki meydandadır.'],
  },
  {
    id: 'aslanli',
    name: 'Aslanlı Kapı',
    cat: '7 TARİHİ KAPI',
    x: 672,
    y: 168,
    r: 17,
    color: '#F0CB5A',
    desc: "Eski Kudüs'ün doğu surlarında yer alan, Zeytin Dağı'na ve Mescid-i Aksa'ya açılan tarihî kapıdır.",
    facts: ['Kanuni Sultan Süleyman tarafından yaptırılan kapıdaki kabartmalardan adını alır.'],
  },
  {
    id: 'zeytin',
    name: 'Zeytin Dağı',
    cat: 'ÇEVRE MEKÂNLAR',
    x: 775,
    y: 230,
    r: 24,
    color: '#55B87A',
    desc: "Eski Kudüs'ün ve Mescid-i Aksa'nın panoramik olarak izlendiği en güzel tepedir. Hz. Selman-ı Farisi makamı ve Hz. Rabiatü'l-Adeviyye kabri buradadır.",
    facts: ["DİB Kudüs Rehberi'ne göre Kudüs gezilerinin en önemli seyir noktasıdır."],
  },
];

const PAL_STAGES: PalStage[] = [
  {
    year: '1880 – 1917',
    title: 'Osmanlı Dönemi ve İlk Siyonist Girişimler',
    desc: "Filistin 400 yıldır Osmanlı barış iklimindeydi. 1880'lerde 1. Aliyah göçleri başladı; 1897 Basel Kongresi'nde Theodor Herzl Siyonist Dünya Örgütü'nü kurdu. Sultan II. Abdülhamid 1901'de toprak satış teklifini kesin olarak reddetti.",
    palPct: 94,
    isrPct: 6,
    facts: [
      '1897 Birinci Basel Kongresi modern Siyasal Siyonizmi kurumsallaştırdı.',
      "Sultan II. Abdülhamid: 'Ben vatan toprağını satmam!'",
    ],
  },
  {
    year: '1917 – 1946',
    title: 'Balfour Deklarasyonu ve İngiliz Mandası',
    desc: "1917'de İngiliz Dışişleri Bakanı Balfour, Filistin'de Yahudi ulusal yurdu kurulmasına destek ilan etti. İngiliz mandası altında göçler, toprak alımları ve Haganah/Irgun gibi silahlı Siyonist gruplar hız kazandı.",
    palPct: 86,
    isrPct: 14,
    facts: [
      '1936–1939 yıllarında kitlesel Filistin direnişi patlak verdi.',
      'İngiliz mandası Siyonist göç ve örgütlenmeyi kolaylaştırdı.',
    ],
  },
  {
    year: '1947',
    title: 'BM Taksim (Bölünme) Planı',
    desc: "BM Genel Kurulu, nüfusun azınlığını oluşturmasına rağmen Filistin topraklarının %55'inden fazlasını Yahudi devletine ayıran bölünme planını önerdi. Filistin halkı bu adaletsiz planı reddetti.",
    palPct: 45,
    isrPct: 55,
    facts: ['Yerli Filistin halkının rızası alınmadan toprakların bölünmesi öngörüldü.'],
  },
  {
    year: '14 Mayıs 1948',
    title: "İsrail'in İlanı ve Nakba (Büyük Felaket)",
    desc: "David Ben-Gurion Tel Aviv'de İsrail devletini ilan etti. 700.000'den fazla Filistinli evlerinden zorla sürüldü, 400'e yakın köy yıkıldı ve milyonlarca Filistinli mülteci konumuna düştü.",
    palPct: 22,
    isrPct: 78,
    facts: [
      "Nakba Arapçada 'Büyük Felaket' anlamına gelir.",
      'Batı Şeria Ürdün, Gazze ise Mısır idaresinde kaldı; Doğu Kudüs henüz işgal edilmemişti.',
    ],
  },
  {
    year: '1967',
    title: "Altı Gün Savaşı ve Doğu Kudüs'ün İşgali",
    desc: "1967 Altı Gün Savaşı'nda İsrail; Doğu Kudüs, Batı Şeria, Gazze, Sina ve Golan Tepeleri'ni işgal etti. Uluslararası hukuka aykırı şekilde Kudüs'ü 'başkent' ilan etti.",
    palPct: 15,
    isrPct: 85,
    facts: [
      '4. Cenevre Sözleşmesi işgal altındaki topraklara yerleşim kurmayı suç sayar.',
      "1975'te BM Genel Kurulu Siyonizmi ırkçılığın bir türü olarak tanımladı.",
    ],
  },
  {
    year: '2000 – Günümüz',
    title: 'Yerleşimler, Gazze Ablukası ve Küresel Uyanış',
    desc: "Batı Şeria'da yasa dışı yerleşimler ve ayrım duvarı ile Filistin toprakları parçalanırken Gazze 2007'den beri ağır abluka altındadır. Buna karşılık dünya genelinde BDS boykot hareketi ve insanlık vicdanı yükselmektedir.",
    palPct: 12,
    isrPct: 88,
    facts: [
      'Uluslararası Adalet Divanı ayrım duvarını ve yerleşimleri yasa dışı ilan etmiştir.',
      "Kudüs Ben'im projesi genç nesillerde tarih, hukuk ve vicdan şuuru inşa eder.",
    ],
  },
];

// Cross-browser safe rounded rect helper (prevents crashes on older mobile Safari WebViews)
function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function JerusalemSimulationCenter() {
  const [activeTab, setActiveTab] = useState<SimTab>('sim1');
  const [expanded, setExpanded] = useState(false);

  // Sim 1: Timeline
  const [tmIdx, setTmIdx] = useState(0);
  const [tmPlaying, setTmPlaying] = useState(false);

  // Sim 2: 144 Donum Map
  const [mapTime, setMapTime] = useState<MapTimeMode>('day');
  const [mapFlow, setMapFlow] = useState(true);
  const [selectedLmId, setSelectedLmId] = useState<string>(LANDMARKS[0].id);

  // Sim 3: Isra-Mirac & Qibla
  const [israMode, setIsraMode] = useState<IsraMode>('isra');
  const [qiblaTurnedSouth, setQiblaTurnedSouth] = useState(false);

  // Sim 4: Palestine Stages
  const [palIdx, setPalIdx] = useState(0);
  const [palPlaying, setPalPlaying] = useState(false);

  // Canvas refs & mutable animation refs
  const timelineCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const mapCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const israCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const palCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const animRef = useRef(0);
  const qiblaAngleRef = useRef(-Math.PI / 2);
  const walkersRef = useRef(
    Array.from({ length: 26 }, (_, i) => ({
      x: 455 + ((i * 23) % 160),
      y: 165 + ((i * 37) % 210),
      vx: ((i % 2 === 0 ? 1 : -1) * (0.25 + (i % 5) * 0.08)),
      vy: ((i % 3 === 0 ? 1 : -1) * (0.25 + (i % 4) * 0.08)),
    })),
  );

  // Latest state ref for animation loop without restarting RAF on every UI click
  const stateRef = useRef({
    activeTab,
    tmIdx,
    mapTime,
    mapFlow,
    selectedLmId,
    israMode,
    qiblaTurnedSouth,
    palIdx,
  });
  stateRef.current = {
    activeTab,
    tmIdx,
    mapTime,
    mapFlow,
    selectedLmId,
    israMode,
    qiblaTurnedSouth,
    palIdx,
  };

  // Autoplay timers
  useEffect(() => {
    if (!tmPlaying) return;
    const id = window.setInterval(() => {
      setTmIdx((prev) => (prev + 1) % ERAS.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [tmPlaying]);

  useEffect(() => {
    if (!palPlaying) return;
    const id = window.setInterval(() => {
      setPalIdx((prev) => (prev + 1) % PAL_STAGES.length);
    }, 3800);
    return () => window.clearInterval(id);
  }, [palPlaying]);

  // Master requestAnimationFrame loop (renders only active tab canvas for mobile battery performance)
  useEffect(() => {
    let rafId = 0;

    const render = () => {
      animRef.current += 1;
      const animT = animRef.current;
      const st = stateRef.current;

      if (st.activeTab === 'sim1' && timelineCanvasRef.current) {
        const canvas = timelineCanvasRef.current;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          const e = ERAS[st.tmIdx];
          const grad = ctx.createLinearGradient(0, 0, 0, h);
          grad.addColorStop(0, e.sky[0]);
          grad.addColorStop(1, e.sky[1]);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);

          if (e.theme === 'night_miraj' || e.theme === 'modern' || e.theme === 'crusade') {
            for (let i = 0; i < 65; i++) {
              const sx = (i * 97.3) % w;
              const sy = (i * 53.1) % (h * 0.55);
              const alpha = 0.35 + 0.55 * Math.abs(Math.sin(animT * 0.03 + i));
              ctx.fillStyle = `rgba(255, 244, 196, ${alpha})`;
              ctx.beginPath();
              ctx.arc(sx, sy, i % 3 === 0 ? 2 : 1.2, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          if (e.theme === 'night_miraj') {
            const beamGrad = ctx.createLinearGradient(w / 2, h * 0.65, w / 2, 0);
            beamGrad.addColorStop(0, 'rgba(240, 203, 90, 0.35)');
            beamGrad.addColorStop(0.5, 'rgba(25, 201, 155, 0.16)');
            beamGrad.addColorStop(1, 'rgba(25, 201, 155, 0)');
            ctx.fillStyle = beamGrad;
            ctx.beginPath();
            ctx.moveTo(w / 2 - 55, h * 0.7);
            ctx.lineTo(w / 2 - 150 - Math.sin(animT * 0.03) * 14, 0);
            ctx.lineTo(w / 2 + 150 + Math.sin(animT * 0.03) * 14, 0);
            ctx.lineTo(w / 2 + 55, h * 0.7);
            ctx.fill();

            ctx.fillStyle = '#F8DF83';
            ctx.beginPath();
            ctx.arc(140, 95, 28, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = e.sky[0];
            ctx.beginPath();
            ctx.arc(152, 88, 25, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const sunY = 105 + Math.sin(animT * 0.015) * 6;
            const sg = ctx.createRadialGradient(690, sunY, 10, 690, sunY, 85);
            sg.addColorStop(0, 'rgba(255, 232, 150, 0.92)');
            sg.addColorStop(0.45, 'rgba(240, 195, 90, 0.32)');
            sg.addColorStop(1, 'rgba(240, 195, 90, 0)');
            ctx.fillStyle = sg;
            ctx.beginPath();
            ctx.arc(690, sunY, 85, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.fillStyle = 'rgba(13, 30, 42, 0.45)';
          ctx.beginPath();
          ctx.moveTo(0, h * 0.72);
          ctx.quadraticCurveTo(w * 0.25, h * 0.56, w * 0.52, h * 0.68);
          ctx.quadraticCurveTo(w * 0.78, h * 0.54, w, h * 0.66);
          ctx.lineTo(w, h);
          ctx.lineTo(0, h);
          ctx.fill();

          ctx.fillStyle = e.theme === 'crusade' ? '#36272B' : '#2C3D4A';
          ctx.fillRect(0, h * 0.72, w, h * 0.28);

          const drawOlive = (ox: number, oy: number, s: number) => {
            ctx.fillStyle = '#4A3828';
            ctx.fillRect(ox - 4 * s, oy - 24 * s, 8 * s, 26 * s);
            const sway = Math.sin(animT * 0.04 + ox) * 2.5;
            ctx.fillStyle = '#2E6B4F';
            ctx.beginPath();
            ctx.arc(ox + sway, oy - 34 * s, 22 * s, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#3F8A66';
            ctx.beginPath();
            ctx.arc(ox - 10 * s + sway, oy - 28 * s, 15 * s, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(ox + 12 * s + sway, oy - 29 * s, 15 * s, 0, Math.PI * 2);
            ctx.fill();
          };
          drawOlive(95, h * 0.76, 1.15);
          drawOlive(745, h * 0.76, 1.1);
          drawOlive(165, h * 0.78, 0.8);

          if (e.dome) {
            ctx.fillStyle = '#C9B896';
            ctx.fillRect(195, h * 0.58, 120, 68);
            ctx.fillStyle = '#5D707D';
            ctx.beginPath();
            ctx.arc(255, h * 0.58, 30, Math.PI, 0);
            ctx.fill();
            ctx.fillStyle = '#233442';
            for (let a = 0; a < 5; a++) {
              ctx.beginPath();
              ctx.arc(212 + a * 21, h * 0.66, 7, Math.PI, 0);
              ctx.fill();
              ctx.fillRect(205 + a * 21, h * 0.66, 14, 18);
            }

            const cx = w * 0.53;
            const cy = h * 0.72;
            ctx.fillStyle = '#DFD1B2';
            ctx.fillRect(cx - 105, cy - 75, 210, 75);
            ctx.fillStyle =
              e.theme === 'ottoman' || e.theme === 'abdulhamid' || e.theme === 'modern'
                ? '#0E8F7B'
                : '#256B7A';
            ctx.fillRect(cx - 105, cy - 75, 210, 34);
            for (let a = 0; a < 7; a++) {
              ctx.fillStyle = '#18364A';
              ctx.beginPath();
              ctx.arc(cx - 84 + a * 28, cy - 26, 9, Math.PI, 0);
              ctx.fill();
              ctx.fillRect(cx - 93 + a * 28, cy - 26, 18, 26);
            }
            ctx.fillStyle = '#1B7B75';
            ctx.fillRect(cx - 56, cy - 106, 112, 32);
            const domeGrad = ctx.createLinearGradient(cx - 58, cy - 175, cx + 58, cy - 105);
            domeGrad.addColorStop(0, e.theme === 'crusade' ? '#7A6C58' : '#FFE484');
            domeGrad.addColorStop(0.5, e.theme === 'crusade' ? '#5C4D42' : '#D9A72A');
            domeGrad.addColorStop(1, e.theme === 'crusade' ? '#3E322C' : '#9B7012');
            ctx.fillStyle = domeGrad;
            ctx.beginPath();
            ctx.arc(cx, cy - 104, 58, Math.PI, 0);
            ctx.fill();
            ctx.strokeStyle = '#FFE484';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(cx, cy - 162);
            ctx.lineTo(cx, cy - 186);
            ctx.stroke();
            if (e.theme !== 'crusade') {
              ctx.beginPath();
              ctx.arc(cx, cy - 192, 7, 0.4, Math.PI * 1.7);
              ctx.stroke();
            }
          } else {
            const cx = w * 0.5;
            const cy = h * 0.72;
            ctx.fillStyle = '#D5C4A1';
            ctx.fillRect(cx - 135, cy - 64, 270, 64);
            ctx.fillStyle = '#B8A27A';
            for (let c = 0; c < 8; c++) {
              ctx.fillRect(cx - 122 + c * 34, cy - 88, 12, 88);
            }
            ctx.fillStyle = '#E6D6B5';
            ctx.fillRect(cx - 142, cy - 96, 284, 14);
            if (e.theme === 'night_miraj') {
              const rg = ctx.createRadialGradient(cx, cy - 50, 5, cx, cy - 50, 65);
              rg.addColorStop(0, 'rgba(255, 232, 130, 0.9)');
              rg.addColorStop(1, 'rgba(255, 232, 130, 0)');
              ctx.fillStyle = rg;
              ctx.beginPath();
              ctx.arc(cx, cy - 50, 65, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          const wallY = h * 0.75;
          ctx.fillStyle =
            e.walls === 'kanuni' ? '#D6C39A' : e.walls === 'dark' ? '#4C3D3D' : '#AE9A77';
          ctx.fillRect(0, wallY, w, 65);
          for (let x = 0; x < w; x += 34) {
            ctx.fillRect(x, wallY - 12, 20, 14);
          }
          ctx.fillStyle = '#182430';
          ctx.beginPath();
          ctx.arc(w * 0.5, wallY + 42, 26, Math.PI, 0);
          ctx.fill();
          ctx.fillRect(w * 0.5 - 26, wallY + 42, 52, 30);

          for (let p = 0; p < 16; p++) {
            const px = (p * 67 + animT * 0.6) % w;
            const py = h * 0.68 - ((p * 29 + animT * 0.35) % 180);
            ctx.fillStyle = 'rgba(246, 216, 115, 0.38)';
            ctx.beginPath();
            ctx.arc(px, py, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.fillStyle = 'rgba(9, 21, 32, 0.8)';
          ctx.fillRect(18, 18, 250, 48);
          ctx.fillStyle = e.banner;
          ctx.fillRect(18, 18, 6, 48);
          ctx.fillStyle = '#F0CB5A';
          ctx.font = 'bold 15px sans-serif';
          ctx.fillText(e.year, 34, 38);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '600 13px sans-serif';
          ctx.fillText(e.short, 34, 57);
        }
      }

      if (st.activeTab === 'sim2' && mapCanvasRef.current) {
        const canvas = mapCanvasRef.current;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          const bg =
            st.mapTime === 'day'
              ? '#E8DEC7'
              : st.mapTime === 'sunset'
                ? '#3E2A35'
                : '#0E1C29';
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, w, h);

          ctx.fillStyle =
            st.mapTime === 'day'
              ? '#D9CCA9'
              : st.mapTime === 'sunset'
                ? '#563D42'
                : '#182A3B';
          ctx.strokeStyle = st.mapTime === 'day' ? '#8B7448' : '#C4A02D';
          ctx.lineWidth = 6;
          drawRoundedRect(ctx, 145, 75, 525, 340, 14);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle =
            st.mapTime === 'day' ? 'rgba(40,55,70,0.48)' : 'rgba(235,245,255,0.42)';
          ctx.font = 'bold 12px sans-serif';
          ctx.fillText('MÜSLÜMAN MAHALLESİ', 300, 140);
          ctx.fillText('HRİSTİYAN MAHALLESİ', 180, 195);
          ctx.fillText('ERMENİ MAHALLESİ', 180, 355);
          ctx.fillText('YAHUDİ MAHALLESİ', 295, 365);

          ctx.fillStyle =
            st.mapTime === 'day'
              ? '#EFE8D5'
              : st.mapTime === 'sunset'
                ? '#6D544F'
                : '#1E3A47';
          ctx.strokeStyle = '#00A87E';
          ctx.lineWidth = 3;
          ctx.fillRect(435, 130, 225, 275);
          ctx.strokeRect(435, 130, 225, 275);

          ctx.fillStyle = '#00A87E';
          ctx.font = 'bold 11px sans-serif';
          ctx.fillText('144 DÖNÜM MESCİD-İ AKSA ALANI', 448, 148);

          for (let i = 0; i < 9; i++) {
            const tx = 720 + (i % 3) * 35;
            const ty = 120 + Math.floor(i / 3) * 85 + (i % 2) * 18;
            ctx.fillStyle = st.mapTime === 'night' ? '#1E5242' : '#3E825B';
            ctx.beginPath();
            ctx.arc(tx, ty, 13, 0, Math.PI * 2);
            ctx.fill();
          }

          if (st.mapFlow) {
            walkersRef.current.forEach((p) => {
              p.x += p.vx;
              p.y += p.vy;
              if (p.x < 450 || p.x > 645) p.vx *= -1;
              if (p.y < 155 || p.y > 390) p.vy *= -1;
              ctx.fillStyle = st.mapTime === 'night' ? '#FFE484' : '#007A5A';
              ctx.beginPath();
              ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
              ctx.fill();
            });
          }

          if (st.mapTime === 'night') {
            const g = ctx.createRadialGradient(520, 235, 10, 520, 235, 110);
            g.addColorStop(0, 'rgba(255, 220, 100, 0.35)');
            g.addColorStop(1, 'rgba(255, 220, 100, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(520, 235, 110, 0, Math.PI * 2);
            ctx.fill();
          }

          LANDMARKS.forEach((lm) => {
            const isSel = st.selectedLmId === lm.id;
            if (isSel) {
              const pulse = lm.r + 8 + Math.sin(animT * 0.09) * 5;
              ctx.strokeStyle = '#F0CB5A';
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.arc(lm.x, lm.y, pulse, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.fillStyle = lm.color;
            ctx.beginPath();
            ctx.arc(lm.x, lm.y, lm.r * 0.55, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.font = isSel ? 'bold 12px sans-serif' : '600 11px sans-serif';
            const tw = ctx.measureText(lm.name).width;
            const lx = Math.max(10, Math.min(w - tw - 18, lm.x - tw / 2));
            const ly = lm.y - lm.r * 0.65 - 10;
            ctx.fillStyle = isSel ? '#009B72' : 'rgba(13, 31, 45, 0.86)';
            drawRoundedRect(ctx, lx - 6, ly - 13, tw + 12, 18, 6);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.fillText(lm.name, lx, ly);
          });
        }
      }

      if (st.activeTab === 'sim3' && israCanvasRef.current) {
        const canvas = israCanvasRef.current;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          const g = ctx.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, '#071426');
          g.addColorStop(1, '#0F333B');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);

          for (let i = 0; i < 60; i++) {
            ctx.fillStyle = `rgba(255,240,190,${0.3 + 0.5 * Math.abs(Math.sin(animT * 0.03 + i))})`;
            ctx.beginPath();
            ctx.arc((i * 83) % w, (i * 47) % h, 1.4, 0, Math.PI * 2);
            ctx.fill();
          }

          if (st.israMode === 'isra') {
            const mx = 180;
            const my = 355;
            const kx = 640;
            const ky = 225;

            ctx.strokeStyle = 'rgba(240, 203, 90, 0.35)';
            ctx.lineWidth = 3;
            ctx.setLineDash([8, 8]);
            ctx.beginPath();
            ctx.moveTo(mx, my);
            ctx.quadraticCurveTo(400, 120, kx, ky);
            ctx.stroke();
            ctx.setLineDash([]);

            const cycle = (animT % 260) / 260;
            let ox: number;
            let oy: number;
            if (cycle < 0.65) {
              const t = cycle / 0.65;
              ox = (1 - t) * (1 - t) * mx + 2 * (1 - t) * t * 400 + t * t * kx;
              oy = (1 - t) * (1 - t) * my + 2 * (1 - t) * t * 120 + t * t * ky;
            } else {
              const t = (cycle - 0.65) / 0.35;
              ox = kx;
              oy = ky - t * 210;
            }
            const og = ctx.createRadialGradient(ox, oy, 2, ox, oy, 36);
            og.addColorStop(0, 'rgba(255, 248, 200, 1)');
            og.addColorStop(0.4, 'rgba(25, 201, 155, 0.65)');
            og.addColorStop(1, 'rgba(25, 201, 155, 0)');
            ctx.fillStyle = og;
            ctx.beginPath();
            ctx.arc(ox, oy, 36, 0, Math.PI * 2);
            ctx.fill();

            const bg = ctx.createLinearGradient(kx, ky, kx, 10);
            bg.addColorStop(0, 'rgba(240, 203, 90, 0.45)');
            bg.addColorStop(1, 'rgba(240, 203, 90, 0)');
            ctx.fillStyle = bg;
            ctx.fillRect(kx - 22, 10, 44, ky - 10);

            ctx.fillStyle = '#181818';
            ctx.strokeStyle = '#F0CB5A';
            ctx.lineWidth = 3;
            ctx.fillRect(mx - 22, my - 22, 44, 44);
            ctx.strokeRect(mx - 22, my - 22, 44, 44);
            ctx.fillStyle = '#F0CB5A';
            ctx.fillRect(mx - 22, my - 10, 44, 5);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 14px sans-serif';
            ctx.fillText('Mescid-i Haram (Mekke)', mx - 70, my + 44);

            ctx.fillStyle = '#E8C553';
            ctx.beginPath();
            ctx.arc(kx, ky, 26, Math.PI, 0);
            ctx.fill();
            ctx.fillStyle = '#009B72';
            ctx.fillRect(kx - 32, ky, 64, 24);
            ctx.fillStyle = '#fff';
            ctx.fillText('Mescid-i Aksa (Kudüs)', kx - 68, ky + 46);

            ctx.fillStyle = '#6AF0CA';
            ctx.font = 'bold 15px sans-serif';
            ctx.fillText('1. İSRA (Gece Yolculuğu)', 315, 175);
            ctx.fillStyle = '#F0CB5A';
            ctx.fillText('2. MİRAÇ (Yükseliş)', kx - 65, 58);
          } else {
            const targetAngle = st.qiblaTurnedSouth ? Math.PI / 2 : -Math.PI / 2;
            qiblaAngleRef.current += (targetAngle - qiblaAngleRef.current) * 0.07;
            const cx = w / 2;
            const cy = h / 2;

            ctx.fillStyle = !st.qiblaTurnedSouth ? '#26E0AE' : 'rgba(255,255,255,0.45)';
            ctx.font = 'bold 15px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('KUZEY — KUDÜS (MESCİD-İ AKSA) · İLK KIBLE (17 AY)', cx, 44);

            ctx.fillStyle = st.qiblaTurnedSouth ? '#F0CB5A' : 'rgba(255,255,255,0.45)';
            ctx.fillText('GÜNEY — MEKKE (KÂBE-İ MUAZZAMA) · 624 BAKARA 2/144', cx, h - 28);
            ctx.textAlign = 'left';

            ctx.strokeStyle = 'rgba(240, 203, 90, 0.45)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(cx, cy, 130, 0, Math.PI * 2);
            ctx.stroke();

            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(qiblaAngleRef.current + Math.PI / 2);
            ctx.fillStyle = st.qiblaTurnedSouth ? '#F0CB5A' : '#26E0AE';
            ctx.beginPath();
            ctx.moveTo(0, -110);
            ctx.lineTo(24, -40);
            ctx.lineTo(9, -40);
            ctx.lineTo(9, 85);
            ctx.lineTo(-9, 85);
            ctx.lineTo(-9, -40);
            ctx.lineTo(-24, -40);
            ctx.closePath();
            ctx.fill();
            ctx.restore();

            ctx.fillStyle = '#0D1F2D';
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cx, cy, 32, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 12px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('MEDİNE', cx, cy + 4);
            ctx.textAlign = 'left';
          }
        }
      }

      if (st.activeTab === 'sim4' && palCanvasRef.current) {
        const canvas = palCanvasRef.current;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.fillStyle = '#0A1926';
          ctx.fillRect(0, 0, w, h);

          ctx.fillStyle = '#12314A';
          ctx.fillRect(0, 0, 295, h);
          ctx.fillStyle = 'rgba(255,255,255,0.22)';
          ctx.font = 'bold 14px sans-serif';
          ctx.fillText('DOĞU AKDENİZ', 75, 220);

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(355, 35);
          ctx.lineTo(435, 35);
          ctx.lineTo(445, 145);
          ctx.lineTo(430, 270);
          ctx.lineTo(415, 345);
          ctx.lineTo(372, 430);
          ctx.lineTo(335, 355);
          ctx.lineTo(295, 295);
          ctx.lineTo(320, 200);
          ctx.lineTo(340, 110);
          ctx.closePath();
          ctx.fillStyle = '#009B72';
          ctx.fill();
          ctx.clip();

          if (st.palIdx === 0) {
            ctx.fillStyle = '#D95D48';
            [
              [345, 140, 10],
              [330, 190, 9],
              [365, 100, 8],
            ].forEach(([x, y, r]) => {
              ctx.beginPath();
              ctx.arc(x, y, r, 0, Math.PI * 2);
              ctx.fill();
            });
          } else if (st.palIdx === 1) {
            ctx.fillStyle = '#D95D48';
            [
              [342, 135, 20],
              [325, 195, 22],
              [365, 98, 18],
              [325, 245, 14],
            ].forEach(([x, y, r]) => {
              ctx.beginPath();
              ctx.arc(x, y, r, 0, Math.PI * 2);
              ctx.fill();
            });
          } else if (st.palIdx === 2) {
            ctx.fillStyle = '#D95D48';
            ctx.fillRect(290, 120, 75, 130);
            ctx.fillRect(320, 275, 115, 165);
            ctx.fillRect(380, 35, 65, 85);
          } else if (st.palIdx === 3) {
            ctx.fillStyle = '#D95D48';
            ctx.fillRect(285, 30, 175, 405);
            ctx.fillStyle = '#009B72';
            ctx.beginPath();
            ctx.ellipse(395, 215, 42, 68, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(292, 260, 26, 46);
          } else if (st.palIdx === 4) {
            ctx.fillStyle = '#D95D48';
            ctx.fillRect(285, 30, 175, 405);
            ctx.fillStyle = 'rgba(0, 155, 114, 0.72)';
            ctx.beginPath();
            ctx.ellipse(395, 215, 34, 58, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(294, 263, 22, 42);
          } else {
            ctx.fillStyle = '#D95D48';
            ctx.fillRect(285, 30, 175, 405);
            ctx.fillStyle = '#009B72';
            [
              [385, 175, 14],
              [402, 202, 13],
              [388, 232, 14],
              [395, 258, 12],
            ].forEach(([x, y, r]) => {
              ctx.beginPath();
              ctx.arc(x, y, r, 0, Math.PI * 2);
              ctx.fill();
            });
            ctx.fillRect(295, 265, 20, 38);
          }
          ctx.restore();

          const pulse = 7 + Math.sin(animT * 0.1) * 3;
          ctx.strokeStyle = '#F0CB5A';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(385, 228, pulse, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#F0CB5A';
          ctx.beginPath();
          ctx.arc(385, 228, 4.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#F0CB5A';
          ctx.font = 'bold 14px sans-serif';
          ctx.fillText('★ KUDÜS', 455, 232);
          ctx.fillStyle = '#CBE2DE';
          ctx.font = '600 12px sans-serif';
          ctx.fillText('● Yafa / Hayfa', 455, 165);
          ctx.fillText('● Gazze', 225, 288);
          ctx.fillText('● El-Halil', 455, 268);

          const rx = 560;
          ctx.fillStyle = 'rgba(255,255,255,0.06)';
          drawRoundedRect(ctx, rx, 42, 255, 376, 16);
          ctx.fill();
          ctx.fillStyle = '#F0CB5A';
          ctx.font = 'bold 14px sans-serif';
          ctx.fillText('TARİHSEL AŞAMALAR', rx + 20, 74);

          PAL_STAGES.forEach((stage, idx) => {
            const yy = 112 + idx * 50;
            const active = idx === st.palIdx;
            ctx.fillStyle = active
              ? '#26E0AE'
              : idx < st.palIdx
                ? '#C4A02D'
                : 'rgba(255,255,255,0.25)';
            ctx.beginPath();
            ctx.arc(rx + 26, yy, active ? 7 : 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = active ? '#fff' : '#9BB5C9';
            ctx.font = active ? 'bold 13px sans-serif' : '600 12px sans-serif';
            ctx.fillText(stage.year, rx + 44, yy - 3);
            ctx.font = '11px sans-serif';
            ctx.fillStyle = active ? '#F0CB5A' : '#7B96AA';
            ctx.fillText(
              stage.title.slice(0, 28) + (stage.title.length > 28 ? '…' : ''),
              rx + 44,
              yy + 13,
            );
          });
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleMapCanvasClick = (ev: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = mapCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = (ev.clientX - rect.left) * (canvas.width / rect.width);
    const my = (ev.clientY - rect.top) * (canvas.height / rect.height);
    for (const lm of LANDMARKS) {
      if (Math.hypot(mx - lm.x, my - lm.y) <= lm.r + 16) {
        setSelectedLmId(lm.id);
        break;
      }
    }
  };

  const currentEra = ERAS[tmIdx];
  const currentLandmark =
    LANDMARKS.find((l) => l.id === selectedLmId) ?? LANDMARKS[0];
  const currentPalStage = PAL_STAGES[palIdx];

  const renderContent = () => (
    <div className="space-y-5">
      {/* 4 Simulation Selector Tabs */}
      <div
        role="tablist"
        aria-label="Kudüs simülasyon seçimi"
        className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
      >
        {(
          [
            {
              id: 'sim1' as const,
              label: '1. Zaman Makinesi Animasyonu',
              icon: Clock,
            },
            {
              id: 'sim2' as const,
              label: '2. 144 Dönüm & 7 Kapı Haritası',
              icon: MapIcon,
            },
            {
              id: 'sim3' as const,
              label: '3. İsra-Miraç & Kıble Değişimi',
              icon: Compass,
            },
            {
              id: 'sim4' as const,
              label: '4. Filistin Dönüşüm Simülasyonu',
              icon: Moon,
            },
          ]
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 min-h-[48px] rounded-xl border text-left text-xs sm:text-sm font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#1B4965] border-[#1B4965] text-white'
                  : 'bg-white border-[#E6E0D5] text-[#1C1917] hover:border-[#1B4965]/50 hover:bg-[#F5F1E9]'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${active ? 'text-[#F0CB5A]' : 'text-[#1B4965]'}`}
              />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SIM 1: ZAMAN MAKINESI */}
      {activeTab === 'sim1' && (
        <div
          className={`grid grid-cols-1 ${
            expanded ? 'lg:grid-cols-[1.5fr_0.9fr]' : 'xl:grid-cols-[1.35fr_0.95fr]'
          } gap-5 items-start`}
        >
          <div className="bg-[#0D1F2D] border border-[#223A4D] rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-[#091520] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-semibold text-[#F0CB5A]">
                {currentEra.year} — {currentEra.title}
              </span>
              <span className="font-mono text-xs tabular-nums text-[#9FC0D6]">
                Dönem {tmIdx + 1} / {ERAS.length}
              </span>
            </div>

            <canvas
              ref={timelineCanvasRef}
              width={840}
              height={460}
              className="block w-full h-auto bg-[#08131D]"
            />

            <div className="p-3.5 bg-[#091520] border-t border-white/10 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setTmPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-[#009B72] text-white text-xs font-semibold hover:bg-[#19C99B] hover:text-[#081822] transition-colors cursor-pointer"
              >
                {tmPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{tmPlaying ? 'Duraklat' : 'Oynat'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTmPlaying(false);
                  setTmIdx((i) => Math.max(0, i - 1));
                }}
                aria-label="Önceki dönem"
                className="inline-flex items-center gap-1 px-3 py-2 min-h-[40px] rounded-lg bg-white/10 text-white text-xs font-medium hover:bg-white/20 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Önceki</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTmPlaying(false);
                  setTmIdx((i) => Math.min(ERAS.length - 1, i + 1));
                }}
                aria-label="Sonraki dönem"
                className="inline-flex items-center gap-1 px-3 py-2 min-h-[40px] rounded-lg bg-white/10 text-white text-xs font-medium hover:bg-white/20 cursor-pointer"
              >
                <span>Sonraki</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <input
                type="range"
                min={0}
                max={ERAS.length - 1}
                step={1}
                value={tmIdx}
                aria-label="Tarih dönemi seçici"
                onChange={(ev) => {
                  setTmPlaying(false);
                  setTmIdx(Number(ev.target.value));
                }}
                className="flex-1 min-w-[130px] accent-[#F0CB5A] cursor-pointer"
              />
            </div>
          </div>

          <div className="bg-white border border-[#E6E0D5] rounded-xl p-5 space-y-4">
            <div>
              <p className="font-mono text-xs font-semibold text-[#1B4965]">
                {currentEra.year}
              </p>
              <h3 className="mt-1 font-editorial text-xl font-semibold text-[#1C1917] leading-snug">
                {currentEra.title}
              </h3>
              <p className="mt-2 text-sm text-[#44403C] leading-relaxed">
                {currentEra.desc}
              </p>
            </div>

            <ul className="space-y-2 border-t border-[#EFEAE0] pt-3.5">
              {currentEra.facts.map((f) => (
                <li
                  key={f}
                  className="text-xs sm:text-[13px] text-[#292524] leading-relaxed bg-[#F8F5EE] px-3.5 py-2.5 rounded-lg"
                >
                  {f}
                </li>
              ))}
            </ul>

            <div className="border-t border-[#EFEAE0] pt-3.5 space-y-2">
              <p className="text-xs font-medium text-[#6B6359]">Döneme Hızlı Geçiş</p>
              <div className="flex flex-wrap gap-1.5">
                {ERAS.map((era, idx) => (
                  <button
                    key={era.year}
                    type="button"
                    onClick={() => {
                      setTmPlaying(false);
                      setTmIdx(idx);
                    }}
                    className={`px-2.5 py-1.5 min-h-[34px] rounded-md text-xs font-medium transition-colors cursor-pointer ${
                      idx === tmIdx
                        ? 'bg-[#1B4965] text-white'
                        : 'bg-[#F3EFE8] text-[#44403C] hover:bg-[#E6E0D5]'
                    }`}
                  >
                    {era.short}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SIM 2: 144 DONUM HAREM-I SERIF */}
      {activeTab === 'sim2' && (
        <div
          className={`grid grid-cols-1 ${
            expanded ? 'lg:grid-cols-[1.5fr_0.9fr]' : 'xl:grid-cols-[1.35fr_0.95fr]'
          } gap-5 items-start`}
        >
          <div className="bg-[#0D1F2D] border border-[#223A4D] rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-[#091520] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-semibold text-[#F0CB5A]">
                Eski Kudüs & 144 Dönümlük Mescid-i Aksa Etkileşimli Haritası
              </span>
              <span className="text-xs text-[#9FC0D6]">
                Yapılara veya kapılara dokunun
              </span>
            </div>

            <canvas
              ref={mapCanvasRef}
              width={840}
              height={480}
              onClick={handleMapCanvasClick}
              className="block w-full h-auto bg-[#08131D] cursor-pointer"
            />

            <div className="p-3.5 bg-[#091520] border-t border-white/10 flex flex-wrap items-center gap-2">
              {(
                [
                  { key: 'day' as const, label: 'Gündüz', Icon: Sun },
                  { key: 'sunset' as const, label: 'Gün Batımı', Icon: Sunset },
                  { key: 'night' as const, label: 'Gece Kandilleri', Icon: Moon },
                ]
              ).map(({ key, label, Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setMapTime(key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    mapTime === key
                      ? 'bg-[#C4A02D] text-[#0D1F2D]'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              ))}

              <button
                type="button"
                onClick={() => setMapFlow((f) => !f)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-[#009B72] text-white text-xs font-semibold hover:bg-[#19C99B] hover:text-[#081822] transition-colors cursor-pointer"
              >
                <Footprints className="w-3.5 h-3.5" />
                <span>Ziyaretçi Akışı: {mapFlow ? 'Açık' : 'Kapalı'}</span>
              </button>
            </div>
          </div>

          <div className="bg-white border border-[#E6E0D5] rounded-xl p-5 space-y-4">
            <div>
              <p className="text-xs font-semibold text-[#2D5A3D]">
                {currentLandmark.cat}
              </p>
              <h3 className="mt-1 font-editorial text-xl font-semibold text-[#1C1917] leading-snug">
                {currentLandmark.name}
              </h3>
              <p className="mt-2 text-sm text-[#44403C] leading-relaxed">
                {currentLandmark.desc}
              </p>
            </div>

            <ul className="space-y-2 border-t border-[#EFEAE0] pt-3.5">
              {currentLandmark.facts.map((f) => (
                <li
                  key={f}
                  className="text-xs sm:text-[13px] text-[#292524] leading-relaxed bg-[#F8F5EE] px-3.5 py-2.5 rounded-lg"
                >
                  {f}
                </li>
              ))}
            </ul>

            <div className="border-t border-[#EFEAE0] pt-3.5 space-y-2">
              <p className="text-xs font-medium text-[#6B6359]">Mekânlar ve 7 Tarihî Kapı</p>
              <div className="flex flex-wrap gap-1.5">
                {LANDMARKS.map((lm) => (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => setSelectedLmId(lm.id)}
                    className={`px-2.5 py-1.5 min-h-[34px] rounded-md text-xs font-medium transition-colors cursor-pointer ${
                      lm.id === selectedLmId
                        ? 'bg-[#1B4965] text-white'
                        : 'bg-[#F3EFE8] text-[#44403C] hover:bg-[#E6E0D5]'
                    }`}
                  >
                    {lm.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SIM 3: ISRA-MIRAC & 624 KIBLE DEGISIMI */}
      {activeTab === 'sim3' && (
        <div
          className={`grid grid-cols-1 ${
            expanded ? 'lg:grid-cols-[1.5fr_0.9fr]' : 'xl:grid-cols-[1.35fr_0.95fr]'
          } gap-5 items-start`}
        >
          <div className="bg-[#0D1F2D] border border-[#223A4D] rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-[#091520] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-semibold text-[#F0CB5A]">
                {israMode === 'isra'
                  ? 'İsra ve Miraç Gece Yolculuğu (621)'
                  : 'Medine: İlk Kıble (Kudüs) → Kâbe-i Muazzama (624)'}
              </span>
              <span className="text-xs text-[#9FC0D6]">
                {israMode === 'isra'
                  ? 'Mekke → Kudüs → Miraç'
                  : 'Kıbleteyn Hadisesi Simülasyonu'}
              </span>
            </div>

            <canvas
              ref={israCanvasRef}
              width={840}
              height={460}
              className="block w-full h-auto bg-[#08131D]"
            />

            <div className="p-3.5 bg-[#091520] border-t border-white/10 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsraMode('isra')}
                className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  israMode === 'isra'
                    ? 'bg-[#009B72] text-white'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                İsra & Miraç Animasyonu
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsraMode('qibla');
                  setQiblaTurnedSouth(false);
                  qiblaAngleRef.current = -Math.PI / 2;
                }}
                className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  israMode === 'qibla'
                    ? 'bg-[#009B72] text-white'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                624 Kıble Değişimi
              </button>

              {israMode === 'qibla' && (
                <button
                  type="button"
                  onClick={() => setQiblaTurnedSouth((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-[#C4A02D] text-[#0D1F2D] text-xs font-semibold hover:bg-[#F0CB5A] transition-colors cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>
                    {qiblaTurnedSouth
                      ? "İlk Kıbleye (Kudüs'e) Sıfırla"
                      : "Kıbleyi Kâbe'ye Çevir (Bakara 2/144)"}
                  </span>
                </button>
              )}
            </div>
          </div>

          <div className="bg-white border border-[#E6E0D5] rounded-xl p-5 space-y-4">
            <div>
              <p className="text-xs font-semibold text-[#1B4965]">
                {israMode === 'isra'
                  ? 'Hicretten 1,5 Yıl Önce (621)'
                  : 'Hicretin 2. Yılı (624)'}
              </p>
              <h3 className="mt-1 font-editorial text-xl font-semibold text-[#1C1917] leading-snug">
                {israMode === 'isra'
                  ? "Mescid-i Haram'dan Mescid-i Aksa'ya"
                  : "İlk Kıblemiz Mescid-i Aksa'dan Kâbe'ye"}
              </h3>
              <p className="mt-2 text-sm text-[#44403C] leading-relaxed">
                {israMode === 'isra'
                  ? "Peygamber Efendimiz (s.a.s.), Cebrail (a.s.) rehberliğinde bir gece Mekke'deki Mescid-i Haram'dan Kudüs'teki Mescid-i Aksa'ya götürüldü (İsra). Burada tüm peygamberlere imamlık yaptıktan sonra Allah'ın huzuruna yükseltildi (Miraç)."
                  : "Müslümanlar hicretten sonra yaklaşık 17 ay boyunca kuzeye, Kudüs'teki Mescid-i Aksa'ya yönelerek namaz kıldılar. Bakara Suresi 144. ayet nazil olunca namaz içinde 180° dönerek Kâbe'ye yöneldiler."}
              </p>
            </div>

            <ul className="space-y-2 border-t border-[#EFEAE0] pt-3.5 text-xs sm:text-[13px] text-[#292524] leading-relaxed">
              <li className="bg-[#F8F5EE] px-3.5 py-2.5 rounded-lg">
                <strong>Ayet:</strong> “Kulunu, bir gece Mescid-i Haram’dan çevresini mübarek kıldığımız Mescid-i Aksa’ya yürütenin şanı pek yücedir.” (İsra, 17/1)
              </li>
              <li className="bg-[#F8F5EE] px-3.5 py-2.5 rounded-lg">
                <strong>İlk Kıble:</strong> Müslümanlar hicretten sonra yaklaşık 17 ay namazlarını Kudüs'e (Mescid-i Aksa) dönerek kıldılar.
              </li>
              <li className="bg-[#F8F5EE] px-3.5 py-2.5 rounded-lg">
                <strong>Üç Mukaddes Mescid:</strong> Mescid-i Haram, Mescid-i Nebevî ve Mescid-i Aksa.
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* SIM 4: FILISTIN TARIHSEL DONUSUM */}
      {activeTab === 'sim4' && (
        <div
          className={`grid grid-cols-1 ${
            expanded ? 'lg:grid-cols-[1.5fr_0.9fr]' : 'xl:grid-cols-[1.35fr_0.95fr]'
          } gap-5 items-start`}
        >
          <div className="bg-[#0D1F2D] border border-[#223A4D] rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-[#091520] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-semibold text-[#F0CB5A]">
                {currentPalStage.year}: {currentPalStage.title}
              </span>
              <span className="font-mono text-xs tabular-nums text-[#9FC0D6]">
                Aşama {palIdx + 1} / {PAL_STAGES.length}
              </span>
            </div>

            <canvas
              ref={palCanvasRef}
              width={840}
              height={460}
              className="block w-full h-auto bg-[#08131D]"
            />

            <div className="p-3.5 bg-[#091520] border-t border-white/10 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setPalPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-[#009B72] text-white text-xs font-semibold hover:bg-[#19C99B] hover:text-[#081822] transition-colors cursor-pointer"
              >
                {palPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{palPlaying ? 'Duraklat' : 'Süreci Oynat'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPalPlaying(false);
                  setPalIdx((i) => Math.max(0, i - 1));
                }}
                className="inline-flex items-center gap-1 px-3 py-2 min-h-[40px] rounded-lg bg-white/10 text-white text-xs font-medium hover:bg-white/20 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Önceki</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPalPlaying(false);
                  setPalIdx((i) => Math.min(PAL_STAGES.length - 1, i + 1));
                }}
                className="inline-flex items-center gap-1 px-3 py-2 min-h-[40px] rounded-lg bg-white/10 text-white text-xs font-medium hover:bg-white/20 cursor-pointer"
              >
                <span>Sonraki</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <input
                type="range"
                min={0}
                max={PAL_STAGES.length - 1}
                step={1}
                value={palIdx}
                aria-label="Filistin tarihsel aşama seçici"
                onChange={(ev) => {
                  setPalPlaying(false);
                  setPalIdx(Number(ev.target.value));
                }}
                className="flex-1 min-w-[130px] accent-[#F0CB5A] cursor-pointer"
              />
            </div>
          </div>

          <div className="bg-white border border-[#E6E0D5] rounded-xl p-5 space-y-4">
            <div>
              <p className="font-mono text-xs font-semibold text-[#9A6B26]">
                {currentPalStage.year}
              </p>
              <h3 className="mt-1 font-editorial text-xl font-semibold text-[#1C1917] leading-snug">
                {currentPalStage.title}
              </h3>
              <p className="mt-2 text-sm text-[#44403C] leading-relaxed">
                {currentPalStage.desc}
              </p>
            </div>

            {/* Quantitative Percentage Bars */}
            <div className="space-y-3 pt-1">
              <div>
                <div className="flex items-center justify-between text-xs font-medium text-[#1C1917] mb-1">
                  <span>Filistinli Yerleşim / Kontrol Oranı</span>
                  <span className="font-mono tabular-nums font-semibold text-[#2D5A3D]">
                    %{currentPalStage.palPct}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#EFEAE0] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#2D5A3D] transition-all duration-500"
                    style={{ width: `${currentPalStage.palPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium text-[#1C1917] mb-1">
                  <span>Siyonist / İsrail Kontrol ve İşgal Alanı</span>
                  <span className="font-mono tabular-nums font-semibold text-[#9F2B2B]">
                    %{currentPalStage.isrPct}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#EFEAE0] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#9F2B2B] transition-all duration-500"
                    style={{ width: `${currentPalStage.isrPct}%` }}
                  />
                </div>
              </div>
            </div>

            <ul className="space-y-2 border-t border-[#EFEAE0] pt-3.5">
              {currentPalStage.facts.map((f) => (
                <li
                  key={f}
                  className="text-xs sm:text-[13px] text-[#292524] leading-relaxed bg-[#F8F5EE] px-3.5 py-2.5 rounded-lg"
                >
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <section id="simulasyonlar" aria-labelledby="simulations-heading" className="scroll-mt-24">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E6E0D5]">
        <div>
          <p className="text-xs font-medium text-[#1B4965] mb-1">
            4 Canlı Etkileşimli Sahne · Tarih, Mimari ve Harita
          </p>
          <h2
            id="simulations-heading"
            className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1917] tracking-tight"
          >
            Kudüs Tarihi Animasyon ve Simülasyon Merkezi
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-[#DDD5C7] bg-white text-xs font-medium text-[#1C1917] hover:bg-[#F3EFE8] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          <span>{expanded ? 'Normal Görünüm' : 'Geniş Ekran İncele'}</span>
        </button>
      </div>

      {expanded ? (
        <div
          className="fixed inset-0 z-50 bg-[#FBF9F5] overflow-y-auto p-4 sm:p-6 lg:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Kudüs Animasyon ve Simülasyon Merkezi tam ekran görünümü"
        >
          <div className="max-w-[1320px] mx-auto space-y-5">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E6E0D5]">
              <div>
                <p className="text-xs font-medium text-[#1B4965]">Kudüs Ben'im</p>
                <h2 className="font-editorial text-2xl font-semibold text-[#1C1917]">
                  Animasyon ve Simülasyon Merkezi
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] rounded-lg bg-[#1B4965] text-white text-xs font-semibold hover:bg-[#13364B] cursor-pointer"
              >
                <Minimize2 className="w-4 h-4" />
                <span>Portala Dön</span>
              </button>
            </div>
            {renderContent()}
          </div>
        </div>
      ) : (
        <div className="mt-5">{renderContent()}</div>
      )}
    </section>
  );
}

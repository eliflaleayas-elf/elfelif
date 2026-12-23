import jerusalemCenterpieceImg from '../assets/images/jerusalem_centerpiece_1798034340649.jpg';
import jerusalemOliveImg from '../assets/images/jerusalem_olive_archway_1798034341144.jpg';
import jerusalemTileworkImg from '../assets/images/jerusalem_tilework_detail_1798034343106.jpg';
import type { StudentRecord, WisdomRecord } from '../types/portal';

export const JERUSALEM_IMAGES = {
  centerpiece: jerusalemCenterpieceImg,
  oliveArchway: jerusalemOliveImg,
  tileworkDetail: jerusalemTileworkImg,
};

export const INITIAL_STUDENTS: StudentRecord[] = [
  { id: 'ogr-aziz', name: 'Aziz', status: 'devam', attendanceCount: 0, completedTasks: 0, quizScore: 0, correctAnswers: 0, note: '', isPreviewOnly: true },
  { id: 'ogr-bilal', name: 'Bilal', status: 'devam', attendanceCount: 0, completedTasks: 0, quizScore: 0, correctAnswers: 0, note: '', isPreviewOnly: true },
  { id: 'ogr-emre', name: 'Emre', status: 'devam', attendanceCount: 0, completedTasks: 0, quizScore: 0, correctAnswers: 0, note: '', isPreviewOnly: true },
  { id: 'ogr-eslem', name: 'Eslem', status: 'devam', attendanceCount: 0, completedTasks: 0, quizScore: 0, correctAnswers: 0, note: '', isPreviewOnly: true },
  { id: 'ogr-esma', name: 'Esma', status: 'devam', attendanceCount: 0, completedTasks: 0, quizScore: 0, correctAnswers: 0, note: '', isPreviewOnly: true },
  { id: 'ogr-hanife', name: 'Hanife', status: 'devam', attendanceCount: 0, completedTasks: 0, quizScore: 0, correctAnswers: 0, note: '', isPreviewOnly: true },
  { id: 'ogr-iremnur', name: 'İremnur', status: 'devam', attendanceCount: 0, completedTasks: 0, quizScore: 0, correctAnswers: 0, note: '', isPreviewOnly: true },
  { id: 'ogr-koray', name: 'Koray', status: 'devam', attendanceCount: 0, completedTasks: 0, quizScore: 0, correctAnswers: 0, note: '', isPreviewOnly: true },
  { id: 'ogr-mehmet-ali', name: 'Mehmet Ali', status: 'devam', attendanceCount: 0, completedTasks: 0, quizScore: 0, correctAnswers: 0, note: '', isPreviewOnly: true },
  { id: 'ogr-muhabbet', name: 'Muhabbet', status: 'devam', attendanceCount: 0, completedTasks: 0, quizScore: 0, correctAnswers: 0, note: '', isPreviewOnly: true },
  { id: 'ogr-muhammed-l', name: 'Muhammed L', status: 'devam', attendanceCount: 0, completedTasks: 0, quizScore: 0, correctAnswers: 0, note: '', isPreviewOnly: true },
  { id: 'ogr-muhammed-o', name: 'Muhammed Ö', status: 'devam', attendanceCount: 0, completedTasks: 0, quizScore: 0, correctAnswers: 0, note: '', isPreviewOnly: true },
  { id: 'ogr-ozgur', name: 'Özgür', status: 'devam', attendanceCount: 0, completedTasks: 0, quizScore: 0, correctAnswers: 0, note: '', isPreviewOnly: true },
  { id: 'ogr-sertac', name: 'Sertaç', status: 'devam', attendanceCount: 0, completedTasks: 0, quizScore: 0, correctAnswers: 0, note: '', isPreviewOnly: true },
  { id: 'ogr-sultan', name: 'Sultan', status: 'devam', attendanceCount: 0, completedTasks: 0, quizScore: 0, correctAnswers: 0, note: '', isPreviewOnly: true },
];

export const CURATED_WISDOM_LIBRARY: WisdomRecord[] = [
  // Sözler (Quotes)
  {
    id: 'builtin-soz-1',
    type: 'soz',
    title: 'Kudüs Bir Şehir Değil, Bir Bilinçtir',
    content: 'Tûr Dağı’nı yaşa, ki bilesin nerde Kudüs; ben Kudüs’ü kol saati gibi taşıyorum.',
    source: 'Nuri Pakdil',
  },
  {
    id: 'builtin-soz-2',
    type: 'soz',
    title: 'Gökyüzünün Yeryüzündeki İzdüşümü',
    content: 'Kudüs, gökyüzünde kurulup yeryüzüne indirilmiş bir şehir gibidir; ona bakan insan kendi kalbinin derinliğini görür.',
    source: 'Sezai Karakoç',
  },
  {
    id: 'builtin-soz-3',
    type: 'soz',
    title: 'Kudüs’ü Savunmak',
    content: 'Kudüs’ü savunmak gerçek bağımsızlığı savunmaktır; Kudüs bilinci kalplerde diri kaldıkça umut da diri kalır.',
    source: 'Nuri Pakdil',
  },
  {
    id: 'builtin-soz-4',
    type: 'soz',
    title: 'Zeytin Ağaçlarının Hafızası',
    content: 'Bir şehri tanımak istiyorsan taşlarına ve ağaçlarına bak. Kudüs’te her taş bir dua, her zeytin ağacı asırlık bir şahittir.',
    source: 'Kudüs Kültür Seçkisi',
  },
  {
    id: 'builtin-soz-5',
    type: 'soz',
    title: 'Sorumluluk ve Vefa',
    content: 'Mescid-i Aksa mahzunken insanın kalbi tamamen huzur bulamaz; onu okumak, tanımak ve anlatmak her neslin vefa borcudur.',
    source: 'Selahaddin Eyyubi Hatırasından',
  },
  {
    id: 'builtin-soz-6',
    type: 'soz',
    title: 'Medeniyetlerin Buluşma Noktası',
    content: 'Kudüs yalnız haritada bir nokta değildir; adaletin, merhametin ve birlikte yaşama ahlakının sınandığı büyük bir mihenk taşıdır.',
    source: 'Kudüs Ben’im Proje Notları',
  },
  {
    id: 'builtin-soz-7',
    type: 'soz',
    title: 'İlk Kıble Hatırası',
    content: 'Kudüs’ü unutmayan bir gençlik, tarihinin köklerini ve geleceğinin ufkunu daima berrak görür.',
    source: 'Eğitim ve Kültür Defteri',
  },

  // Şiirler (Poems)
  {
    id: 'builtin-siir-1',
    type: 'siir',
    title: 'Mescid-i Aksa',
    content:
      'Mescid-i Aksa’yı gördüm düşümde\nBir çocuk gibiydi ve ağlıyordu\nVarıp eşiğine alnımı koydum\nSanki bir yer altı nehr çağlıyordu.',
    source: 'Mehmet Akif İnan',
  },
  {
    id: 'builtin-siir-2',
    type: 'siir',
    title: 'Mescid-i Aksa (Devam)',
    content:
      'Gözlerim yollarda bekler dururum\nNerde kardeşlerim diyordu bir ses\nİlk kıblesi benim ulu nebînin\nUnuttu mu bunu acaba herkes.',
    source: 'Mehmet Akif İnan',
  },
  {
    id: 'builtin-siir-3',
    type: 'siir',
    title: 'Anneler ve Kudüsler',
    content:
      'Yürü kardeşim\nAyaklarına bir Kudüs gücü gelsin\nAyarlanmadan Kudüs’e\nBoşuna vakit geçirirsin.',
    source: 'Nuri Pakdil',
  },
  {
    id: 'builtin-siir-4',
    type: 'siir',
    title: 'Kudüs Akşamı',
    content:
      'Taş duvarlarında serin bir rüzgâr\nZeytin dallarında asırlık sükût\nBir şehrin kalbinde saklıdır bahar\nKubbeden süzülür altın bir umut.',
    source: 'Kudüs Şiir Defteri',
  },
  {
    id: 'builtin-siir-5',
    type: 'siir',
    title: 'Şam Kapısı’nda Sabah',
    content:
      'Dar sokaklarından geçerken sabah\nEski taş evlerden yükselir seda\nHer kemer altında bir tarih yaşar\nHer avluda yankılanır bir dua.',
    source: 'Kudüs Şiir Defteri',
  },
  {
    id: 'builtin-siir-6',
    type: 'siir',
    title: 'Kudüs’e Mektup',
    content:
      'Sen ki peygamberler şehri, kadim yurt\nAdın anılınca ferahlar gönül\nSurlarından taşar hikmet ve sükût\nSeninle anlam bulur zaman ve ömür.',
    source: 'Proje Antolojisi',
  },

  // Kavramlar (Concepts)
  {
    id: 'builtin-kavram-1',
    type: 'kavram',
    title: 'Mescid-i Aksa',
    content:
      'Sadece tek bir yapı değil; yaklaşık 144 dönümlük surlarla çevrili Harem-i Şerif alanının tamamına verilen isimdir. Kıble Mescidi, Kubbetü’s-Sahra, Mervan Mescidi, revaklar, sebiller ve zeytin ağaçlarıyla bir bütündür.',
    source: 'Kudüs Sözlüğü',
  },
  {
    id: 'builtin-kavram-2',
    type: 'kavram',
    title: 'Kubbetü’s-Sahra',
    content:
      'Harem-i Şerif’in merkezinde yer alan, sekizgen planlı, çinileri ve altın renkli kubbesiyle tanınan tarihi yapıdır. Emevi Halifesi Abdülmelik bin Mervan döneminde 691 yılında inşa edilmiştir.',
    source: 'Mimari Kavramlar',
  },
  {
    id: 'builtin-kavram-3',
    type: 'kavram',
    title: 'Kıble Mescidi (Camiu’l-Kıblî)',
    content:
      'Mescid-i Aksa yerleşkesinin güneyinde, kurşun renkli kubbesiyle tanınan ana namaz mescididir. Sıklıkla altın kubbeli Kubbetü’s-Sahra ile karıştırılır; ikisi de Mescid-i Aksa külliyesinin parçasıdır.',
    source: 'Mimari Kavramlar',
  },
  {
    id: 'builtin-kavram-4',
    type: 'kavram',
    title: 'Beytü’l-Makdis',
    content:
      'Kudüs’ün ve Mescid-i Aksa’nın tarihteki en köklü isimlerinden biridir. “Kutsal ve arınmış ev” anlamına gelir; klasik edebiyatta ve tarih kaynaklarında sıkça kullanılır.',
    source: 'Kudüs Sözlüğü',
  },
  {
    id: 'builtin-kavram-5',
    type: 'kavram',
    title: 'Şam Kapısı (Bâbü’l-Amûd)',
    content:
      'Eski Kudüs surlarının kuzeyindeki en görkemli kapıdır. Bugünkü mimari görünümünü 1537 yılında Kanuni Sultan Süleyman’ın Kudüs surlarını yeniden inşa ettirmesi sırasında kazanmıştır.',
    source: 'Şehir ve Tarih',
  },
  {
    id: 'builtin-kavram-6',
    type: 'kavram',
    title: 'Zeytindağı (Cebelü’z-Zeytûn)',
    content:
      'Eski Kudüs’ün doğusunda yükselen ve Harem-i Şerif’i panoramik olarak gören tarihi tepedir. Adını eteklerini asırlardır süsleyen kadim zeytin ağaçlarından alır.',
    source: 'Coğrafya ve Hafıza',
  },
  {
    id: 'builtin-kavram-7',
    type: 'kavram',
    title: 'Burak Mescidi ve Duvarı',
    content:
      'Mescid-i Aksa’nın güneybatı köşesinde yer alan tarihi alan. İsra ve Miraç hadisesinin hatırasıyla anılır ve Kudüs tarihinin en önemli ziyaret noktalarındandır.',
    source: 'Kudüs Sözlüğü',
  },
  {
    id: 'builtin-kavram-8',
    type: 'kavram',
    title: 'Sebil-i Kayıtbay',
    content:
      'Mescid-i Aksa avlusunda Memluk Sultanı Kayıtbay tarafından yaptırılan, taş oymacılığı ve zarif kubbesiyle Kudüs’ün en seçkin su yapılarından biri olan tarihi sebildir.',
    source: 'Mimari Kavramlar',
  },
  {
    id: 'builtin-kavram-9',
    type: 'kavram',
    title: 'Kudüs Taşı (Hacerü’l-Kuds)',
    content:
      'Kudüs ve çevresindeki ocaklardan çıkarılan açık bal ve krem tonlarındaki kireç taşıdır. Güneşin doğuşunda ve batışında altın rengi parıltısıyla şehre özgün kimliğini verir.',
    source: 'Şehir ve Mimari',
  },
  {
    id: 'builtin-kavram-10',
    type: 'kavram',
    title: 'Mervan Mescidi',
    content:
      'Harem-i Şerif’in güneydoğu köşesinin altında yer alan, kemerli geniş taş salonuyla binlerce kişinin ibadet edebildiği tarihi yeraltı mescididir.',
    source: 'Kudüs Sözlüğü',
  },

  // Kudüs Notları (Cultural & Historical Notes)
  {
    id: 'builtin-not-1',
    type: 'not',
    title: 'Osmanlı Döneminde Kudüs Surları',
    content:
      'Bugün Eski Kudüs’ü çevreleyen yaklaşık 4 kilometre uzunluğundaki taş surlar ve görkemli kapılar, 1537–1541 yılları arasında Kanuni Sultan Süleyman tarafından inşa ettirilmiştir. Şehir 400 yıl boyunca Osmanlı döneminde barış ve vakıf kültürüyle korunmuştur.',
    source: 'Tarih Notu · 01',
  },
  {
    id: 'builtin-not-2',
    type: 'not',
    title: 'Hz. Ömer’in Emanname’si',
    content:
      '638 yılında Kudüs’ü barış içinde teslim alan Hz. Ömer, şehirde yaşayan farklı inanç topluluklarının can, mal ve ibadet güvenliğini garanti altına alan meşhur “Ömer Emanname’si”ni yayımlamıştır.',
    source: 'Tarih Notu · 02',
  },
  {
    id: 'builtin-not-3',
    type: 'not',
    title: 'Mescid-i Aksa ve İlk Kıble',
    content:
      'Mescid-i Aksa, Müslümanların ilk kıblesi ve Mekke ile Medine’nin ardından üçüncü harem şehridir. Kur’an-ı Kerim’de “çevresi mübarek kılınan mescit” olarak anılır.',
    source: 'Tarih Notu · 03',
  },
  {
    id: 'builtin-not-4',
    type: 'not',
    title: 'Kudüs’te Vakıf ve İmarethaneler',
    content:
      'Haseki Sultan İmareti (1552), Kanuni Sultan Süleyman’ın eşi Hürrem Sultan tarafından yaptırılmış ve yüzyıllar boyunca Kudüs’te ihtiyaç sahiplerine her gün sıcak yemek dağıtmıştır. Bugün hâlâ hizmet vermeye devam etmektedir.',
    source: 'Tarih Notu · 04',
  },
  {
    id: 'builtin-not-5',
    type: 'not',
    title: 'Kubbetü’s-Sahra’nın İznik Çinileri',
    content:
      'Kubbetü’s-Sahra’nın dış cephesini süsleyen turkuaz, lacivert ve altın tonlarındaki eşsiz çiniler, 16. yüzyılda Kanuni Sultan Süleyman döneminde Osmanlı çini ustalarının özenli çalışmasıyla yenilenmiştir.',
    source: 'Sanat ve Mimari Notu',
  },
  {
    id: 'builtin-not-6',
    type: 'not',
    title: 'Eski Şehrin Dört Mahallesi ve Kapıları',
    content:
      'Surlarla çevrili Eski Kudüs’ün sekiz tarihi kapısı bulunur: Şam Kapısı, Aslanlı Kapı, Yafa Kapısı, Mağripliler Kapısı, Yeni Kapı, Çiçek Kapısı, Nebi Davud Kapısı ve kapalı tutulan Rahmet Kapısı.',
    source: 'Şehir Rehberi Notu',
  },
  {
    id: 'builtin-not-7',
    type: 'not',
    title: 'Selahaddin Eyyubi’nin Minberi',
    content:
      'Nureddin Zengi’nin Kudüs fethedildiğinde Mescid-i Aksa’ya konulmak üzere çivisiz ahşap geçme sanatıyla yaptırdığı ünlü minber, 1187’de Selahaddin Eyyubi tarafından Mescid-i Aksa’ya yerleştirilmiştir.',
    source: 'Tarih Notu · 07',
  },
];

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const BUILTIN_KUDUS_QUIZ: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'Yaklaşık 144 dönümlük surlarla çevrili Harem-i Şerif alanının tamamına ne ad verilir?',
    options: ['Sadece Kubbetü’s-Sahra', 'Mescid-i Aksa', 'Şam Kapısı', 'Zeytindağı'],
    correctIndex: 1,
    explanation: 'Mescid-i Aksa tek bir bina değil; Kubbetü’s-Sahra, Kıble Mescidi, avlu ve yapıları kapsayan 144 dönümlük alanın tamamıdır.',
  },
  {
    id: 'q2',
    question: 'Bugün Eski Kudüs’ü çevreleyen taş surlar ve Şam Kapısı hangi Osmanlı padişahı döneminde yeniden yaptırılmıştır?',
    options: ['Fatih Sultan Mehmet', 'Yavuz Sultan Selim', 'Kanuni Sultan Süleyman', 'II. Abdülhamid'],
    correctIndex: 2,
    explanation: 'Kanuni Sultan Süleyman 1537–1541 yılları arasında Eski Kudüs surlarını, kapılarını ve çeşmelerini inşa ettirmiştir.',
  },
  {
    id: 'q3',
    question: '“Mescid-i Aksa’yı gördüm düşümde” mısrasıyla başlayan meşhur şiirin şairi kimdir?',
    options: ['Mehmet Akif İnan', 'Yahya Kemal Beyatlı', 'Ahmet Haşim', 'Orhan Veli'],
    correctIndex: 0,
    explanation: '“Mescid-i Aksa” şiiri edebiyatımızın önemli şair ve düşünürlerinden Mehmet Akif İnan’a aittir.',
  },
  {
    id: 'q4',
    question: 'Mescid-i Aksa yerleşkesinde altın renkli kubbesi ve sekizgen mimarisiyle tanınan yapı hangisidir?',
    options: ['Kıble Mescidi', 'Kubbetü’s-Sahra', 'Mervan Mescidi', 'Haseki Sultan İmareti'],
    correctIndex: 1,
    explanation: 'Sekizgen planlı ve altın renkli kubbeli yapı Kubbetü’s-Sahra’dır; güneydeki kurşun kubbeli yapı ise Kıble Mescidi’dir.',
  },
  {
    id: 'q5',
    question: '638 yılında Kudüs’ü barış içinde teslim alarak tüm halklara güvence veren Emanname’yi kim yayımlamıştır?',
    options: ['Selahaddin Eyyubi', 'Hz. Ömer', 'Nureddin Zengi', 'Mimar Sinan'],
    correctIndex: 1,
    explanation: 'Hz. Ömer 638 yılında Kudüs’e girmiş ve şehir sakinlerinin haklarını koruyan ünlü Emanname’yi ilan etmiştir.',
  },
  {
    id: 'q6',
    question: '“Ben Kudüs’ü kol saati gibi taşıyorum” sözü hangi yazarımıza aittir?',
    options: ['Nuri Pakdil', 'Ömer Seyfettin', 'Peyami Safa', 'Reşat Nuri Güntekin'],
    correctIndex: 0,
    explanation: '“Kudüs Şairi” olarak da anılan Nuri Pakdil, eserlerinde Kudüs bilincini en güçlü şekilde işlemiştir.',
  },
  {
    id: 'q7',
    question: '1552 yılında Kudüs’te ihtiyaç sahiplerine sıcak yemek dağıtmak için kurulan ve günümüzde de süren vakıf hangisidir?',
    options: ['Sebil-i Kayıtbay', 'Haseki Sultan İmareti', 'Burak Mescidi', 'Yafa Kapısı'],
    correctIndex: 1,
    explanation: 'Hürrem Sultan tarafından 1552’de kurulan Haseki Sultan İmareti asırlardır Kudüs’te yemek dağıtmayı sürdürmektedir.',
  },
  {
    id: 'q8',
    question: 'Mescid-i Aksa yerleşkesinin güneyinde yer alan ve kurşun renkli kubbesiyle tanınan ana namaz mescidi hangisidir?',
    options: ['Kıble Mescidi', 'Kubbetü’s-Sahra', 'Silsile Kubbesi', 'Şam Kapısı'],
    correctIndex: 0,
    explanation: 'Kurşun renkli kubbeli yapı Kıble Mescidi’dir (Camiu’l-Kıblî). Altın kubbeli yapı ise Kubbetü’s-Sahra’dır.',
  },
  {
    id: 'q9',
    question: '1187 yılında Kudüs’ü fethederek Nureddin Zengi’nin ahşap minberini Mescid-i Aksa’ya yerleştiren komutan kimdir?',
    options: ['Alparslan', 'Selahaddin Eyyubi', 'Barbaros Hayreddin', 'Turgut Reis'],
    correctIndex: 1,
    explanation: 'Selahaddin Eyyubi, 1187’de Kudüs’ü fethettikten sonra çivisiz geçme sanatıyla yapılan ünlü minberi Mescid-i Aksa’ya koydurmuştur.',
  },
  {
    id: 'q10',
    question: 'Kudüs’ün tarih kaynaklarında ve edebiyatta “kutsal ve arınmış ev” anlamında kullanılan kadim adı nedir?',
    options: ['Endülüs', 'Beytü’l-Makdis', 'Buhara', 'Semerkant'],
    correctIndex: 1,
    explanation: 'Beytü’l-Makdis, Kudüs ve Mescid-i Aksa için tarih boyunca kullanılan en köklü isimlerden biridir.',
  },
  {
    id: 'q11',
    question: 'Eski Kudüs’ün doğusunda yükselen ve Harem-i Şerif’i panoramik olarak gören tarihi tepenin adı nedir?',
    options: ['Uludağ', 'Zeytindağı', 'Erciyes', 'Ağrı Dağı'],
    correctIndex: 1,
    explanation: 'Zeytindağı (Cebelü’z-Zeytûn), adını eteklerini asırlardır süsleyen kadim zeytin ağaçlarından alır.',
  },
  {
    id: 'q12',
    question: 'Eski Kudüs surlarının kuzeyinde bulunan ve Kanuni Sultan Süleyman döneminin en görkemli kapısı sayılan kapı hangisidir?',
    options: ['Şam Kapısı (Bâbü’l-Amûd)', 'Topkapı', 'Edirnekapı', 'Çemberlitaş'],
    correctIndex: 0,
    explanation: 'Şam Kapısı (Bâbü’l-Amûd), 1537 yılında Kanuni Sultan Süleyman döneminde bugünkü mimari formuna kavuşmuştur.',
  },
  {
    id: 'q13',
    question: 'Kudüs’te yapılara gün batımında altın rengi parıltı veren yöresel yapı taşına ne ad verilir?',
    options: ['Bazalt Taşı', 'Kudüs Taşı (Hacerü’l-Kuds)', 'Obsidyen', 'Granit'],
    correctIndex: 1,
    explanation: 'Kudüs Taşı adı verilen açık bal ve krem tonlarındaki kireç taşı, Eski Şehir’e eşsiz mimari kimliğini verir.',
  },
  {
    id: 'q14',
    question: 'Mescid-i Aksa avlusunda Memluk Sultanı Kayıtbay tarafından yaptırılan zarif taş oymalı su yapısı hangisidir?',
    options: ['Sebil-i Kayıtbay', 'Yerebatan Sarnıcı', 'Malabadi Köprüsü', 'Kız Kulesi'],
    correctIndex: 0,
    explanation: 'Sebil-i Kayıtbay, taş işçiliği ve zarif kubbesiyle Kudüs’ün en seçkin tarihi sebillerindendir.',
  },
  {
    id: 'q15',
    question: 'Kubbetü’s-Sahra’nın dış cephesini süsleyen turkuaz ve lacivert çiniler 16. yüzyılda hangi sanat geleneğiyle yenilenmiştir?',
    options: ['İznik Çini Sanatı', 'Venedik Cam Sanatı', 'Flaman Dokuma', 'Gotik Vitray'],
    correctIndex: 0,
    explanation: 'Kanuni Sultan Süleyman döneminde Osmanlı çini ustaları Kubbetü’s-Sahra’yı eşsiz İznik çinileriyle süslemiştir.',
  },
  {
    id: 'q16',
    question: 'Osmanlı Devleti Kudüs’ü yaklaşık kaç yıl boyunca barış ve vakıf kültürüyle yönetmiştir?',
    options: ['50 yıl', '100 yıl', '400 yıl', '1000 yıl'],
    correctIndex: 2,
    explanation: '1516’dan 1917’ye kadar yaklaşık 400 yıl boyunca Kudüs Osmanlı idaresinde vakıflar, medreseler ve sebillerle imar edilmiştir.',
  },
  {
    id: 'q17',
    question: 'Mescid-i Aksa’nın güneydoğu köşesinin altında yer alan geniş kemerli yeraltı mescidinin adı nedir?',
    options: ['Mervan Mescidi', 'Süleymaniye', 'Selimiye', 'Ulu Cami'],
    correctIndex: 0,
    explanation: 'Mervan Mescidi, Harem-i Şerif’in güneydoğu alt bölümünde yer alan geniş kemerli tarihi mescittir.',
  },
  {
    id: 'q18',
    question: 'Mescid-i Aksa, İslam tarihinde Mekke ve Medine ile birlikte hangi özel konuma sahiptir?',
    options: ['İlk kıble ve üçüncü harem', 'Yalnızca ticaret limanı', 'Modern başkent', 'Kışlık saray'],
    correctIndex: 0,
    explanation: 'Mescid-i Aksa Müslümanların ilk kıblesi ve Mekke ile Medine’nin ardından üçüncü harem mescididir.',
  },
];

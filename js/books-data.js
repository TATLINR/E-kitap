/**
 * Raf — Hazır Türkçe Edebiyat & Deneme Seçkisi
 * Tüm kitaplar çevrimdışı okuma için cihazın IndexedDB deposuna kaydedilir.
 */

export const INITIAL_BOOKS = [
  {
    id: 'book-nutuk',
    order: 0,
    title: 'Nutuk',
    author: 'Mustafa Kemal Atatürk',
    category: 'Tarih & Söylev',
    year: '1927',
    spineColor: '#8B1E24',
    cover: './assets/covers/nutuk.jpg',
    description: 'Gazi Mustafa Kemal Atatürk’ün 19 Mayıs 1919’da Samsun’a çıkışından Cumhuriyetin kuruluşuna kadar Millî Mücadele tarihini bizzat anlattığı büyük söylevden seçme bölümler ve Gençliğe Hitabe.',
    isBuiltin: true,
    offlineSaved: true,
    favorite: true,
    addedAt: 1700000000500,
    lastOpenedAt: 0,
    progress: { chapterIndex: 0, scrollRatio: 0, pageIndex: 0, percent: 0 },
    bookmarks: [],
    notes: [],
    chapters: [
      {
        title: 'I. 19 Mayıs 1919 — Samsun’a Çıkış',
        paragraphs: [
          '1919 senesi Mayısının 19’uncu günü Samsun’a çıktım. Vaziyet ve manzara-i umumiye: Osmanlı Devleti’nin dâhil bulunduğu grup, Harb-i Umumi’de mağlûp olmuş, Osmanlı ordusu her tarafta zedelenmiş, şeraiti ağır bir mütarekename imzalanmış. Büyük Harbin uzun seneleri zarfında millet yorgun ve fakir bir hâlde.',
          'Millet ve memleketi Harb-i Umumi’ye sevk edenler, kendi hayatları endişesine düşerek memleketten firar etmişler. Saltanat ve hilâfet mevkiini işgal eden Vahdettin, mütereddi, şahsını ve yalnız tahtını temin edebileceğini tahayyül ettiği denî tedbirler araştırmakta. Damat Ferit Paşa’nın riyasetindeki kabine; âciz, haysiyetsiz, cebîn, yalnız Padişah’ın iradesine tâbi ve onunla beraber şahıslarını vikaye edebilecek herhangi bir vaziyete razı.',
          'Ordunun elinden esliha ve cephanesi alınmış ve alınmakta... İtilâf Devletleri, mütareke ahkâmına riayete lüzum görmüyorlar. Birer vesile ile İtilâf donanmaları ve askerleri İstanbul’da. Adana vilâyeti Fransızlar; Urfa, Maraş, Ayıntap İngilizler tarafından işgal edilmiş. Antalya ve Konya’da İtalyan kıtaat-ı askeriyesi, Merzifon ve Samsun’da İngiliz askerleri bulunuyor. Her tarafta ecnebi zabit ve memurları ve hususi adamları faaliyette.',
          'Nihayet, başlangıç olarak kabul ettiğimiz tarihten dört gün evvel, 15 Mayıs 1919’da, İtilâf Devletleri’nin muvafakatiyle Yunan ordusu İzmir’e ihraç ediliyor. Bu vaziyet karşısında bir tek karar vardı. O da hâkimiyet-i milliyeye müstenit, bilâkaydüşart müstakil yeni bir Türk devleti tesis etmek!',
          'İşte, daha İstanbul’dan çıkmadan evvel düşündüğümüz ve Samsun’da Anadolu topraklarına ayak basar basmaz tatbikatına başladığımız karar, bu karar olmuştur. Bu kararın istinat ettiği en kuvvetli muhakeme ve mantık şu idi: Esas, Türk milletinin haysiyetli ve şerefli bir millet olarak yaşamasıdır. Bu esas ancak istiklâl-i tamma malikiyetle temin olunabilir.'
        ]
      },
      {
        title: 'II. Amasya Tamimi ve Millî Kongreler',
        paragraphs: [
          'Anadolu’nun kalbine doğru ilerledikçe milletin sinesindeki bağımsızlık ateşinin sönmediği açıkça görülüyordu. 22 Haziran 1919’da Amasya’dan bütün yurda duyurulan genelge, kurtuluş yolunun ilk ortak irade beyanı oldu: Vatanın bütünlüğü ve milletin istiklâli tehlikededir; milletin istiklâlini yine milletin azim ve kararı kurtaracaktır.',
          'Resmî görev ve rütbelerden ayrılarak "sine-i millette bir ferd-i mücahit" olarak çalışmaya karar verdiğim günlerde, Erzurum Kongresi doğu illerinin ortak kararlılığını bütün dünyaya ilân etti. Millî sınırlar içinde vatanın bir bütün olduğu, manda ve himayenin hiçbir surette kabul edilemeyeceği ilk kez orada kesin bir dille kayda geçirildi.',
          'Ardından 4 Eylül 1919’da Sivas’ta toplanan kongre, yurdun dört bir yanından gelen delegeleri tek bir çatı altında birleştirdi. Anadolu ve Rumeli Müdafaa-i Hukuk Cemiyeti kurularak dağınık direniş çabaları tek bir millî iradeye bağlandı.',
          'Sivas günlerinde tartışılan her meselenin özünde tek bir ilke duruyordu: Ya istiklâl, ya ölüm! Çünkü ne kadar zengin ve müreffeh olursa olsun, istiklâlden mahrum bir millet, medenî insanlık karşısında uşak olmak mevkiinden yüksek bir muameleye lâyık görülemez.'
        ]
      },
      {
        title: 'III. Büyük Millet Meclisi ve Cumhuriyet',
        paragraphs: [
          'İstanbul’un resmen işgali ve Mebusan Meclisi’nin dağıtılması üzerine, milletin kendi kaderini doğrudan eline alacağı yeni bir meclisin Ankara’da toplanması zorunlu hâle geldi. 23 Nisan 1920’de Türkiye Büyük Millet Meclisi açıldığında, Türk tarihinde ilk kez egemenliğin kayıtsız şartsız millete ait olduğu ilkesi devletin temeline yerleştirildi.',
          'Sakarya’nın zorlu günlerinde "Hattı müdafaa yoktur, sathı müdafaa vardır; o satıh bütün vatandır" anlayışıyla direnen ordu ve millet, 26 Ağustos 1922’de başlayan Büyük Taarruz ile kesin zafere ulaştı. Askerî zaferin ardından Lozan’da yeni Türk devletinin tam bağımsızlığı bütün dünyaya tescil ettirildi.',
          'Nihayet 29 Ekim 1923 akşamı Türkiye Büyük Millet Meclisi, Türkiye Devleti’nin hükûmet şeklinin Cumhuriyet olduğunu ilân etti. Asırların birikmiş enkazı arasından çağdaş, akla ve bilime dayanan, özgür yurttaşların ortak eseri olan Türkiye Cumhuriyeti doğdu.',
          'Bu büyük söylevde anlattığım bütün olaylar ve belgeler, geçmişin bir hatırası olmakla kalmamalı; gelecek nesillerin özgürlük, bağımsızlık ve millî egemenlik bilincini diri tutacak birer ibret ve rehber olarak okunmalıdır.'
        ]
      },
      {
        title: 'IV. Atatürk’ün Gençliğe Hitabesi',
        paragraphs: [
          'Ey Türk gençliği! Birinci vazifen; Türk istiklâlini, Türk cumhuriyetini, ilelebet muhafaza ve müdafaa etmektir. Mevcudiyetinin ve istikbalinin yegâne temeli budur. Bu temel, senin en kıymetli hazinendir.',
          'İstikbalde dahi seni bu hazineden mahrum etmek isteyecek dâhilî ve haricî bedhahların olacaktır. Bir gün, istiklâl ve cumhuriyeti müdafaa mecburiyetine düşersen, vazifeye atılmak için içinde bulunacağın vaziyetin imkân ve şeraitini düşünmeyeceksin! Bu imkân ve şerait, çok namüsait bir mahiyette tezahür edebilir.',
          'İstiklâl ve cumhuriyetine kastedecek düşmanlar, bütün dünyada emsali görülmemiş bir galibiyetin mümessili olabilirler. Cebren ve hile ile aziz vatanın bütün kaleleri zapt edilmiş, bütün tersanelerine girilmiş, bütün orduları dağıtılmış ve memleketin her köşesi bilfiil işgal edilmiş olabilir.',
          'Bütün bu şeraitten daha elîm ve daha vahim olmak üzere, memleketin dâhilinde iktidara sahip olanlar, gaflet ve dalâlet ve hattâ hıyanet içinde bulunabilirler. Hattâ bu iktidar sahipleri, şahsî menfaatlerini müstevlilerin siyasî emelleriyle tevhit edebilirler. Millet, fakruzaruret içinde harap ve bîtap düşmüş olabilir.',
          'Ey Türk istikbalinin evlâdı! İşte, bu ahval ve şerait içinde dahi vazifen, Türk istiklâl ve cumhuriyetini kurtarmaktır. Muhtaç olduğun kudret, damarlarındaki asil kanda mevcuttur!'
        ]
      }
    ]
  },
  {
    id: 'book-anadolu-oykuleri',
    order: 1,
    title: 'Anadolu Seçme Öyküler',
    author: 'Ömer Seyfettin',
    category: 'Türk Edebiyatı',
    year: '1918',
    spineColor: '#9E3B2B',
    cover: './assets/covers/omer-seyfettin.jpg',
    description: 'Türk öykücülüğünün öncüsü Ömer Seyfettin’in çocukluk, vicdan, umut ve Anadolu insanının iç dünyasını yalın bir dille aktaran seçme klasik öykü uyarlamaları.',
    isBuiltin: true,
    offlineSaved: true,
    favorite: true,
    addedAt: 1700000001000,
    lastOpenedAt: 1700000600000,
    progress: { chapterIndex: 0, scrollRatio: 0.18, pageIndex: 0, percent: 12 },
    bookmarks: [
      {
        id: 'bm-init-1',
        chapterIndex: 0,
        chapterTitle: 'I. Ahırın Avlusunda',
        excerpt: 'Sabah serinliği tahta sundurmanın direkleri arasından süzülürken avluda yalnızca atların tok nefesi duyulurdu.',
        createdAt: 1700000500000
      }
    ],
    notes: [],
    chapters: [
      {
        title: 'I. Ahırın Avlusunda',
        paragraphs: [
          'Çiftliğin geniş avlusunda sabah, henüz gün tepeyi aşmadan başlardı. Tahta sundurmanın yıpranmış direkleri arasından süzülen serin yel, harman yerinden yükselen kuru ot kokusunu evin pencerelerine kadar taşırdı. İki kardeş, uyandıkları anda gözlerini ovmadan merdivenleri iner, doğrudan ahırın ağır meşe kapısına koşarlardı.',
          'Ahırın içi dışarıya göre hep daha loş, daha sıcak ve dingin olurdu. Dadaruh, gün doğmadan kalkmış, yemlikleri doldurmuş, atların sırtını büyük bir özenle tımar etmeye koyulmuştu. Elindeki sarı pirinç kaşağı, atın parlak sağrısında gezdikçe yumuşak, ritmik bir hışırtı çıkarır; bu ses iki çocuğa dünyadaki bütün masallardan daha tatlı gelirdi.',
          'Büyük kardeş, ahır eşiğinde durup parmak uçlarında yükselerek Dadaruh’u izlerdi. En büyük hayali, günün birinde o sarı kaşağıyı eline alıp Tosun’un yelesini kendi başına taramaktı. Ancak Dadaruh her seferinde gülümseyerek başını sallar, boyunun henüz atın karnına bile yetişmediğini söylerdi.',
          'Bir yaz sabahı avlu alışılmadık ölçüde sessizdi. Dadaruh dere boyuna su taşımaya gitmiş, ahırın kapısı yarım aralık kalmıştı. Büyük kardeş yüreği küt küt atarak içeri süzüldü. Duvar çivisinde asılı duran kaşağı, küçük pencereden düşen tek güneş huzmesinde altın gibi parlıyordu.',
          'Kaşağıyı çividen aldı, avucunun içinde tarttı. Beklediğinden daha ağır, metali sabah serinliğiyle buz gibiydi. Tosun’un yanına yaklaştı ama atın sırtı düşündüğünden yüksekti; kaşağının dişleri atın tüylerine takıldı, Tosun huysuzlanıp ayağını yere vurdu. Çocuk korkuyla geri sıçradı, elindeki kaşağı taş zemine düşüp iki dişi kırıldı.',
          'O an avlunun dışından yaklaşan ayak sesleri duyuldu. Korku, çocuğun göğsünde kocaman bir yumruya dönüştü. Kırık kaşağıyı samanların arasına itmek yerine, panikle yalağın taş kenarına bıraktı ve hiçbir şey olmamış gibi sundurmaya koştu. Henüz bilmiyordu ki küçük bir yalan, insanın içinde yıllarca susmayan bir yankı bırakırdı.'
        ]
      },
      {
        title: 'II. Susturulamayan Vicdan',
        paragraphs: [
          'Öğleye doğru babanın sert sesi avluda yankılandığında güneş tepeye dikilmişti. Kaşağının kırıldığını gören Dadaruh şaşkınlıkla başını kaşımış, kimsenin ahıra girmediğini söylemişti. Baba iki çocuğunu karşısına dizdi; gözleri buğday tarlalarını süzen bir şahin gibi keskinden de öteydi.',
          'Soru sorulduğunda büyük kardeşin boğazı kurudu. Bir an gerçeği söylemek için dudaklarını araladı, fakat babanın çatık kaşlarını görünce korku yine galip geldi. Gözlerini taş döşemeye indirip fısıltıyla suçu küçük kardeşi Hasan’ın üzerine attı.',
          'Hasan şaşkınlıkla ağabeyine baktı. İri ela gözlerinde öfke değil, derin bir hayal kırıklığı vardı. Kendini savunmaya çalıştıysa da kekeledi; baba hiddetlenip Hasan’a akşama kadar odasından çıkmama cezası verdi. O akşam yemekte kimsenin ağzını bıçak açmadı.',
          'Gece olduğunda büyük kardeş yatağında dönüp durdu. Dışarıda cırcır böcekleri ötüyor, uzaktan bir baykuşun kısık sesi geliyordu. Yorganı başına çekse de Hasan’ın o sessiz bakışı gözlerinin önünden gitmiyordu. İnsanın kendi içine söylediği yalan, başkalarına söylediğinden çok daha ağır geliyormuş, o gece anladı.',
          'Ertesi hafta mevsimin ilk güz yağmurları bastırdı. Hasan üşütüp ateşlendi; küçük odası kekik ve ıhlamur kokularıyla doldu. Büyük kardeş kapı aralığından kardeşini izlerken her akşam "yarın her şeyi anlatacağım" diye kendi kendine söz veriyordu. Fakat "yarın" denen eşik, korkan kalpler için hep bir adım ötede kalırdı.'
        ]
      },
      {
        title: 'III. Denizden Gelen Haber',
        paragraphs: [
          'Akdeniz’in kıyısındaki küçük taş kulübede yaşayan ihtiyar Kara Memiş, kırk yıllık esaretin ardından yurduna dönemese de gönlünü hiç karartmamıştı. Her sabah gün ağarırken sahile iner, ufuk çizgisinde belirecek tek bir beyaz yelkeni gözlerdi. Köylüler ona yalnızca "Forsa" derlerdi; adı unutulmuş, yalnızca özlemi kalmıştı.',
          'Elindeki zeytin dalından yontulmuş asasına dayanıp tuzlu rüzgârı içine çekerken, gençliğinde yelken açtığı limanları, çocuklarının gülüşünü ve memleketinin bahar sabahlarını hatırlardı. İnsan, umudunu diri tuttuğu sürece hiçbir zincir ruhunu esir alamazdı.',
          'Bir bahar günü, rüzgâr kuzeyden sertçe eserken ufukta ince bir çizgi belirdi. Önce martı kanadı sandı, sonra gözlerini kısıp uzun uzun baktı. Gelenler, bayrakları güneşte parlayan kadırgalardı. İhtiyar denizcinin dizlerindeki yorgunluk bir anda silinip gitti.',
          'Sahile yanaşan sandaldan inen genç komutan, beyaz sakallı ihtiyarın karşısında saygıyla durdu. İki insanın bakışları kesiştiğinde aradan geçen kırk yıl sanki tek bir nefese sığdı. Hasretle beklenen sabah, en umutsuz sanılan gecenin hemen ardında saklıydı.'
        ]
      }
    ]
  },
  {
    id: 'book-beyaz-geceler',
    order: 2,
    title: 'Beyaz Geceler',
    author: 'Fyodor Dostoyevski',
    category: 'Dünya Klasikleri',
    year: '1848',
    spineColor: '#243C5A',
    cover: './assets/covers/beyaz-geceler.jpg',
    description: 'Petersburg’un hiç kararmayan yaz gecelerinde, yalnız bir hayalperest ile köprü korkuluklarında bekleyen genç bir kadının dört gecelik unutulmaz karşılaşması.',
    isBuiltin: true,
    offlineSaved: true,
    favorite: false,
    addedAt: 1700000002000,
    lastOpenedAt: 1700000400000,
    progress: { chapterIndex: 0, scrollRatio: 0, pageIndex: 0, percent: 0 },
    bookmarks: [],
    notes: [],
    chapters: [
      {
        title: 'Birinci Gece',
        paragraphs: [
          'Harikulade bir geceydi; ancak henüz gençken yaşanabilecek türden bir gece. Gökyüzü öylesine yıldızlı, öylesine berraktı ki ona baktığınızda ister istemez kendi kendinize sorardınız: Böyle bir göğün altında hırçın ve kaprisli insanlar gerçekten yaşayabilir mi?',
          'Petersburg’un yaz başında büründüğü bu tuhaf aydınlık, sokakları ne tam gündüze ne de gerçek geceye benzetir. Kanal boyunca dizili taş evlerin cepheleri kehribar rengi bir buğunun içinde yüzer; sokak lambalarının titrek alevi suya düştüğünde sanki şehrin altında ikinci bir rüya şehri kurulur.',
          'Sekiz yıldır bu şehirde yaşıyordum ama tek bir gerçek dost edinmeyi becerememiştim. Yine de kendimi büsbütün yalnız saymazdım; çünkü kentin bütün evlerini, köprülerini ve soluk renkli cephelerini eski birer tanıdık gibi bilirdim. Yaz gelip herkes sayfiye evlerine çekildiğinde sokaklar bana kalır, taş duvarlar kulağıma eski hikâyeler fısıldardı.',
          'Saat on bire doğru kanal kıyısından eve dönerken, demir korkuluklara yaslanmış genç bir kız gördüm. Sarı şapkası ve koyu renkli paltosuyla suya bakıyor, omuzları hafifçe sarsılıyordu. Yaklaştıkça hıçkırıklarını duydum. Bir hayalperest için gerçek hayatın kapısı, çoğu zaman hiç beklemediği bir anda ve en kırılgan yerinden açılır.',
          'Karanlık bir sokak köşesinden çıkan sarhoş bir adamın ona doğru yürüdüğünü görünce adımlarımı hızlandırdım. Kısa bir müdahalenin ardından adam uzaklaştı; kız ise şaşkınlık ve minnetle bana döndü. O an kanalın üzerindeki sis hafifçe dağıldı ve iki yalnız ruh arasında dört gece sürecek o büyülü konuşma başladı.'
        ]
      },
      {
        title: 'İkinci Gece — Nastenka’nın Hikâyesi',
        paragraphs: [
          'Ertesi akşam buluşma saatinden çok önce köprüye gelmiştim. Güneş ufkun hemen altında bekliyor, göğe soluk bir şeftali kızıllığı bırakıyordu. Nastenka tam vaktinde geldi; yüzünde bir önceki gecenin hüznü yerine sabırsız bir canlılık vardı.',
          '"Önce ben anlatacağım," dedi köprü korkuluğunun yanındaki taş banka otururken. "Çünkü benim hikâyem bir masal değil, gerçek bir bekleyiş."',
          'Büyükannesinin yanında büyümüş, dünyayı çoğu zaman küçük penceresinin tül perdesi ardından izlemişti. Bir yıl önce evlerinin çatı katına sessiz, kibar bir kiracı taşınmıştı. Genç adam ona kitaplar ödünç vermiş, birlikte tiyatroya gitmişler ve ayrılırken tam bir yıl sonra aynı köprüde buluşmak üzere sözleşmişlerdi.',
          'O bir yıl bir gün önce dolmuştu. Nastenka’nın kalbi hem derin bir sadakat hem de açıklanamaz bir korkuyla çarpıyordu. Onu dinlerken, bütün ömrümü hayaller içinde geçirmiş biri olarak ilk kez başkasının acısını kendi acımdan daha gerçek hissettim.',
          'İnsan bazen yıllarca kendi kabuğunda yaşar da bir tek akşamın içtenliğiyle bambaşka birine uyanır. Nastenka konuşurken kanalın suyu ağır ağır akıyor, şehrin çan kulelerinden gece yarısının yumuşak yankısı duyuluyordu.'
        ]
      },
      {
        title: 'Üçüncü ve Dördüncü Gece',
        paragraphs: [
          'Üçüncü gece gökyüzü ince bir yağmur bulutuyla örtülüydü. Nastenka’nın umudu saatler ilerledikçe sessiz bir kırgınlığa dönüştü. Onu teselli etmeye çalışırken kendi kalbimde filizlenen duyguyu gizlemek giderek zorlaşıyordu.',
          'Dördüncü gece yağmur dinmiş, taş kaldırımlar ay ışığında gümüş gibi parlamıştı. Nastenka elimi tutup gözlerimin içine baktığında, bir an için bütün o yalnız yılların geride kaldığını sandım. Hayalperestin düşü gerçeğe dönüşmek üzereydi.',
          'Tam o sırada köprünün öte ucundan uzun boylu bir gölge yaklaştı. Nastenka’nın nefesi kesildi, parmakları elimden usulca sıyrıldı. Adını seslenen o tanıdık sesle birlikte rüzgâr gibi koşup gitti; ardından yalnızca bir kez dönüp bana el salladı.',
          'Ertesi sabah pencereme yağmur damlaları vururken masamda kısa bir mektup buldum. İçtenlikle af diliyor, beni hiç unutmayacağını yazıyordu. Odaya baktım; duvarlar eskisi gibi solgun, saat aynı tekdüze sesle işliyordu. Ama gönlümde öfke yoktu: "Bir anlık mutluluk bile bir insanın bütün ömrüne yetmez mi?"'
        ]
      }
    ]
  },
  {
    id: 'book-dede-korkut',
    order: 3,
    title: 'Dede Korkut Hikâyeleri',
    author: 'Anonim — Oğuz Destanları',
    category: 'Destan & Klasik',
    year: '15. yy',
    spineColor: '#7A2323',
    cover: './assets/covers/dede-korkut.jpg',
    description: 'Anadolu ve Orta Asya sözlü edebiyatının başyapıtı. Kopuz eşliğinde söylenen yiğitlik, bilgelik, sadakat ve merhamet destanları.',
    isBuiltin: true,
    offlineSaved: true,
    favorite: true,
    addedAt: 1700000003000,
    lastOpenedAt: 1700000200000,
    progress: { chapterIndex: 1, scrollRatio: 0.35, pageIndex: 0, percent: 45 },
    bookmarks: [],
    notes: [],
    chapters: [
      {
        title: 'I. Dirse Han Oğlu Boğaç Han',
        paragraphs: [
          'Hanlar hanı Bayındır Han yılda bir kez büyük toy kurar, Oğuz beylerini ak, kızıl ve kara otağlarda ağırlardı. Yaylaların rüzgârı çadırların tepesinde uğuldar, kopuzların sesi dere boylarında yankılanırdı.',
          'Dirse Han’ın yıllar süren duaların ardından bir oğlu dünyaya geldi. Çocuk büyüdü, on beş yaşına vardığında yay çekmede, at binmede akranlarının önüne geçti. Henüz bir adı yoktu; çünkü Oğuz töresinde bir delikanlı erlik gösterip hüner ortaya koymadıkça ad almazdı.',
          'Bir bahar günü meydanda azgın bir boğa salındı. Herkes kaçışırken Dirse Han’ın oğlu yerinden kıpırdamadı. Boğa hızla üzerine geldiğinde genç yiğit yumruğunu alnına dayadı, ardından akıl ve çeviklikle kenara çekilip boğayı yere serdi.',
          'Oğuz beyleri toplanıp Dedem Korkut’u çağırdılar. Ak sakallı bilge, kopuzunu göğsüne bastırıp tellerine dokundu: "Hey Dirse Han! Oğluna beylik ver, taht ver, erdemlidir. Adını ben verdim, yaşını Allah versin; bu yiğidin adı Boğaç olsun!"',
          'Ne var ki iyiliğin olduğu yerde haset de pusuda bekler. Kırk namert, baba ile oğulun arasına fitne tohumu ekti. Fakat annenin şefkati ve dağ çiçeğiyle dağ sütünün şifası, yaralı yiğidi yeniden ayağa kaldırdı; doğruluk sonunda iftirayı yendi.'
        ]
      },
      {
        title: 'II. Duha Koca Oğlu Deli Dumrul',
        paragraphs: [
          'Oğuz ilinde Deli Dumrul derler bir er vardı. Kuru bir çayın üzerine taş bir köprü yaptırmıştı; geçenden otuz üç akçe, geçmeyenden döve döve kırk akçe alırdı. Bunu mal hırsından değil, kendi bileğinden daha güçlü bir er çıkıp çıkmayacağını merak ettiği için yapardı.',
          'Bir gün köprünün yakınındaki obada bir feryat koptu. Genç bir yiğidin canı alınmıştı. Deli Dumrul kibirle kılıcına sarılıp Azrail’e meydan okudu. Azrail ak kanatlarıyla karşısına dikildiğinde, insanın kibri bir anda toz gibi dağıldı.',
          'Canına karşılık can bulması istenince Deli Dumrul önce ak sakallı babasına, sonra ak bürçekli anasına gitti. İkisi de dünya tatlısı canlarından vazgeçemedi. Sonunda vedalaşmak için eşinin yanına vardı.',
          'Eşi gözlerini hiç kırpmadan konuştu: "Seninle göz açıp gördüğüm, gönül verip sevdiğim yiğit! Sensiz bu yaylalar, bu soğuk sular neyime gerek? Benim canım senin canına kurban olsun!"',
          'Bu saf sadakat göklere ulaştı. İkisinin de canı bağışlandı; yüz kırk yıl ömür verildi. Dedem Korkut gelip boy boyladı, soy soyladı: "Kibir insanı yıkar, gönül birliği ve merhamet ise insanı yüceltir."'
        ]
      },
      {
        title: 'III. Dedem Korkut’un Duası',
        paragraphs: [
          'Yerli kara dağların yıkılmasın. Gölgelice kaba ağacın kesilmesin. Taşkın akan güzel suyun kurumasın. Kanatlarının ucu kırılmasın.',
          'Çalıştığında kara polat öz kılıcın gedilmesin. Ak sakallı babanın, ak bürçekli ananın yeri cennet olsun. Kadir Mevla seni namerde muhtaç eylemesin.',
          'Oğuz’un bütün ozanları bu sözleri yüzyıllar boyu dilden dile, telden tele taşıdılar. Bir milletin hafızası, kılıçtan çok kelimelerin sıcaklığında yaşar.'
        ]
      }
    ]
  },
  {
    id: 'book-donusum',
    order: 4,
    title: 'Dönüşüm',
    author: 'Franz Kafka',
    category: 'Modern Klasik',
    year: '1915',
    spineColor: '#5B5939',
    cover: './assets/covers/donusum.jpg',
    description: 'Gregor Samsa’nın bir sabah huzursuz düşlerden uyandığında kendini yatağında bambaşka bir varlığa dönüşmüş bulmasıyla başlayan yabancılaşma başyapıtı.',
    isBuiltin: true,
    offlineSaved: true,
    favorite: false,
    addedAt: 1700000004000,
    lastOpenedAt: 1700000100000,
    progress: { chapterIndex: 0, scrollRatio: 0, pageIndex: 0, percent: 0 },
    bookmarks: [],
    notes: [],
    chapters: [
      {
        title: 'Bölüm I — Sabahın Eşiğinde',
        paragraphs: [
          'Gregor Samsa, bir sabah bunaltıcı düşlerden uyandığında kendini yatağında dev bir böceğe dönüşmüş olarak buldu. Zırh gibi sert sırtının üzerinde yatıyordu; başını biraz kaldırınca yay biçiminde sert kaburgalarla bölünmüş kahverengi, kubbeli karnını gördü. Yorgan neredeyse tamamen kaymak üzereydi.',
          'Gözleri pencereye çevrildi; kasvetli hava, kurşun rengi gökyüzünden teneke denizliğe düşen yağmur damlalarının sesini odaya taşıyordu. "Biraz daha uyusam ve bütün bu saçmalıkları unutsam ne olur?" diye düşündü. Ama sağ tarafına dönmeye alışkındı ve şu anki hâliyle bu hareketi başaramıyordu.',
          'Saate baktı: Altı buçuğu geçmişti. Saat beşteki treni kaçırmıştı! Kumaş pazarlamacılığı yapmanın bitmek bilmeyen yorgunluğu bir kez daha omuzlarına çöktü: Her gün başka tren aktarmaları, düzensiz yemekler, hiç derinleşmeyen yapay insan ilişkileri.',
          'Kapının ardından annesinin yumuşak, sonra da babasının tok sesi yükseldi. Çok geçmeden şirketin müdürü bizzat eve gelip kapıya dayandı. Gregor, bütün ailesinin geçimini tek başına sırtladığı yılları düşünürken, bir tek sabah gecikmenin bile ne kadar büyük bir suç gibi karşılandığına içerledi.',
          'Kilit açıldığında koridordaki sessizlik bir çığlığa dönüştü. Gregor artık yalnızca bedenini değil, ailesinin gözündeki yerini de geri dönülmez biçimde yitirmeye başladığını o kapı aralığında hissetti.'
        ]
      },
      {
        title: 'Bölüm II — Kapının Ardındaki Dünya',
        paragraphs: [
          'Akşam karanlığı odaya çöktüğünde Gregor uzun uykusundan uyandı. Kapının hemen yanında süt dolu bir kâse ve içinde beyaz ekmek parçaları duruyordu. Kız kardeşi Grete, sessizce onun bakımını üstlenmişti.',
          'Günler ilerledikçe Gregor, odasının penceresinden dışarıdaki gri sokağa bakmaktan tuhaf bir huzur duymaya başladı. Eskiden gözüne sıradan görünen hastane duvarı, şimdilerde erişilmez bir özgürlüğün simgesine dönüşmüştü.',
          'Ailesi oturma odasında geleceklerini, borçlarını ve yeni işlerini konuşurken Gregor kulağını kapıya dayayıp dinliyordu. Eskiden yorgunluktan kımıldayamayan babası şimdi yeniden üniformasını giymiş, dikleşmişti. Demek ki insanın taşıdığı yük, bazen başkasının güçsüzlüğünü besliyormuş.',
          'Bir gün annesiyle kız kardeşi odadaki mobilyaları boşaltmaya karar verdiklerinde Gregor, duvarındaki eski tabloya sımsıkı sarıldı; insan geçmişinden kalan son eşyayı bırakmak istemiyordu.'
        ]
      },
      {
        title: 'Bölüm III — Kemanın Sesi',
        paragraphs: [
          'Kış yaklaştıkça evin odaları üç kiracıya kiralandı. Gregor’un odası yavaş yavaş kullanılmayan eşyaların yığıldığı loş bir ardiyeye döndü. Kapı çoğu akşam yalnızca bir parmak aralık bırakılıyordu.',
          'Bir akşam kız kardeşi oturma odasında keman çalmaya başladı. Kiracılar pek ilgilenmeseler de melodi, Gregor’un ruhunda uzun süredir suskun duran bir teli titretti. Müziğe doğru çekilirken kendi kendine sordu: "Müzik onu bu denli etkiliyorsa gerçekten bir hayvan sayılabilir mi?"',
          'Son gecesinde kule saati üçü vururken pencerenin dışında gökyüzü hafifçe ağarmaya başlamıştı. Ailesini sevgi ve derin bir sükûnetle düşündü; başı kendiliğinden öne eğildi ve son nefesi usulca dağıldı. Sabah treni, şehrin dışındaki bahar çayırlarına doğru yola çıkarken yeni bir mevsim başlamıştı.'
        ]
      }
    ]
  },
  {
    id: 'book-mesnevi',
    order: 5,
    title: 'Mesnevi’den Seçme Hikâyeler',
    author: 'Mevlânâ Celâleddîn-i Rûmî',
    category: 'Felsefe & Tasavvuf',
    year: '13. yy',
    spineColor: '#1E5B5E',
    cover: './assets/covers/mesnevi.jpg',
    description: 'Ney’in sesinden başlayarak insanın kendini tanıma yolculuğunu, sabrı, dostluğu ve bakış açısının gücünü anlatan zamansız Mesnevi meselleri.',
    isBuiltin: true,
    offlineSaved: true,
    favorite: false,
    addedAt: 1700000005000,
    lastOpenedAt: 0,
    progress: { chapterIndex: 0, scrollRatio: 0, pageIndex: 0, percent: 0 },
    bookmarks: [],
    notes: [],
    chapters: [
      {
        title: 'I. Ney’in Hikâyesi',
        paragraphs: [
          'Dinle neyden, neler hikâyet eder; ayrılıklardan nasıl şikâyet eder. Beni kamışlıktan kestiklerinden beri feryadımdan kadın da erkek de inleyip ağlar.',
          'Ayrılıktan parça parça olmuş bir gönül isterim ki özlemin derdini ona açabileyim. Aslından uzak düşen herkes, yeniden kavuşacağı o ilk günün izini sürer.',
          'Ney’in sesi rüzgâr değil, ateştir; kimin içinde bu ateş yoksa onun varlığı eksiktir. Dostun meclisinde sessizlik bile bazen bin sözden daha derin bir anlam taşır.',
          'İnsan kendi içine kulak verdiğinde, dünyanın gürültüsü altında ince bir sızı gibi akan o hakikat sesini duyar. Bütün yolculuklar, dışarıdaki uzak diyarlara değil, insanın kendi kalbinin merkezine doğrudur.'
        ]
      },
      {
        title: 'II. Karanlıkta Fil Meseli',
        paragraphs: [
          'Uzak bir diyardan karanlık bir ahıra bir fil getirdiler. Halk fili görmek için içeri doluştu ama içeride hiç ışık yoktu; herkes yalnızca el yordamıyla ona dokunabiliyordu.',
          'Elini filin hortumuna süren "Bu canlı bir su oluğuna benziyor" dedi. Kulağına dokunan "Hayır, koca bir yelpaze gibi" diye itiraz etti. Ayağını kavrayan onu bir sütuna, sırtına elini koyan ise geniş bir tahta benzetti.',
          'Her biri yalnızca dokunduğu parçayı bütün sanıyordu. Sözleri birbiriyle çatışıyor, tartışma büyüyordu. Oysa her birinin avucunda küçük bir mum olsaydı, görüş ayrılığı bir anda ortadan kalkardı.',
          'Duyularımızın eli her zaman eksiktir; bir olayı, bir insanı ya da bir ömrü tek bir köşesinden tutup yargılamak karanlıkta fili tarif etmeye benzer. Gerçek bilgelik, ışığı çoğaltmakla başlar.'
        ]
      },
      {
        title: 'III. Tûtî ile Bezirgân',
        paragraphs: [
          'Zengin bir bezirgânın kafeste beslediği güzel sesli bir papağanı vardı. Tüccar Hindistan’a yolculuğa çıkarken evdeki herkese ne istediklerini sordu; papağan ise oradaki özgür papağanlara selam söylemesini ve kendi hâlini anlatmasını istedi.',
          'Bezirgân Hindistan’da özgür kuşları görünce selamı iletti. Kuşlardan biri bu sözü duyunca titreyip dalından yere düştü, cansız kalakaldı. Tüccar üzülerek geri döndü ve gördüğünü kafesteki papağana anlattı.',
          'Aynı anda kafesteki papağan da yere yığıldı. Tüccar ağlayarak kafesin kapısını açıp kuşu pencerenin kenarına bıraktı. Papağan bir anda kanat çırpıp yüksek bir dala kondu: "O arkadaşım bana sözle değil, hâlle öğüt verdi; bu kafesten kurtulmanın yolu, sahte benlikten vazgeçmektir!"'
        ]
      }
    ]
  },
  {
    id: 'book-gokyuzu-notlari',
    order: 6,
    title: 'Gökyüzü Gözlemcisinin Notları',
    author: 'Eylül Karahan',
    category: 'Bilim & Deneme',
    year: '2025',
    spineColor: '#283655',
    cover: './assets/covers/gokyuzu.jpg',
    description: 'Şehir ışıklarından uzak gecelerde yıldız haritaları, zamanın göreceliği ve yavaş okumanın dinginliği üzerine sakin gece denemeleri.',
    isBuiltin: true,
    offlineSaved: true,
    favorite: false,
    addedAt: 1700000006000,
    lastOpenedAt: 0,
    progress: { chapterIndex: 0, scrollRatio: 0, pageIndex: 0, percent: 0 },
    bookmarks: [],
    notes: [],
    chapters: [
      {
        title: 'I. Şehir Işıklarının Ötesinde',
        paragraphs: [
          'Modern kentlerde gece, artık karanlık anlamına gelmiyor. Turuncu sokak lambaları ve yüksek binaların parıltısı, gökyüzüyle aramıza görünmez bir tül çekiyor. Oysa birkaç saatlik yolculukla şehirden uzaklaşıp başınızı yukarı kaldırdığınızda, insanlık tarihinin ilk gecesiyle hâlâ aynı tavanın altında olduğunuzu fark edersiniz.',
          'Göz bebeklerinin karanlığa tam olarak alışması yaklaşık yirmi dakika sürer. İlk dakikalarda yalnızca en parlak birkaç yıldız seçilir; sonra yavaş yavaş Samanyolu’nun süt beyazı kuşağı, çam ağaçlarının silueti üzerinden doğuya doğru yükselir.',
          'Okumak da biraz buna benzer. İlk birkaç sayfa boyunca zihnimiz günün bildirimlerinden, aceleci düşüncelerinden kurtulmaya çalışır. Ancak onuncu dakikadan sonra harfler birer pencereye dönüşür ve metnin içindeki gerçek derinlik görünür hâle gelir.'
        ]
      },
      {
        title: 'II. Usturlabın Sabrı',
        paragraphs: [
          'Eski gökbilimcilerin pirinçten dövdüğü usturlap, yalnızca bir ölçüm aracı değil, insanın zamanla kurduğu zarif bir dostluğun nişanesiydi. Tek bir halkayı çevirerek Güneş’in ufkun ne kadar üzerinde olduğunu, gecenin hangi saatinde bulunduklarını ve hangi yıldızın doğmak üzere olduğunu okuyabilirlerdi.',
          'Bugün saniyenin binde birini ölçen saatler taşıyoruz ama çoğu zaman bir saatin içine dinginlik sığdırmakta zorlanıyoruz. Belki de zamanı hızlandıran şey takvimler değil, dikkatimizi parçalara ayıran alışkanlıklarımızdır.',
          'Bir fincan sıcak çay, fonda usulca yağan bir yağmur sesi ve telefonun uçak moduna alınmış sessizliği... İşte çağımızın en ulaşılabilir usturlabı budur.'
        ]
      },
      {
        title: 'III. Işık Yılları ve Hafıza',
        paragraphs: [
          'Bu gece gökyüzünde gördüğümüz Vega yıldızının ışığı, yirmi beş yıl önce yola çıkmıştır. Yani göğe her baktığımızda aslında şimdiki zamanı değil, evrenin yaşayan bir arşivini izleriz.',
          'Kitaplıklar da yeryüzünün yıldız haritalarıdır. Yüz yıl önce yazılmış bir cümle, bugün sessiz bir odada sizin gözlerinize değdiğinde yeniden parlar. Mesafe ne kadar uzun olursa olsun, anlamın ışığı okurunu mutlaka bulur.'
        ]
      }
    ]
  }
];

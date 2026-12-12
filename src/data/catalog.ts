import type {
  Artist,
  CategoryDefinition,
  City,
  CityKey,
  EventItem,
  Locale,
  LocalizedText,
  Showtime,
  TicketTier,
  Venue,
} from '@/lib/types';

export const cities: City[] = [
  {key: 'tehran', name: {fa: 'تهران', en: 'Tehran'}},
  {key: 'isfahan', name: {fa: 'اصفهان', en: 'Isfahan'}},
  {key: 'kish', name: {fa: 'کیش', en: 'Kish'}},
  {key: 'gorgan', name: {fa: 'گرگان', en: 'Gorgan'}},
  {key: 'tabriz', name: {fa: 'تبریز', en: 'Tabriz'}},
  {key: 'shiraz', name: {fa: 'شیراز', en: 'Shiraz'}},
];

export const categories: CategoryDefinition[] = [
  {
    slug: 'movies',
    category: 'cinema',
    name: {fa: 'سینما', en: 'Movies'},
    description: {
      fa: 'اکران‌های تازه، کلاسیک‌ها و سانس‌های آخر شب.',
      en: 'Premieres, classics and late-night screenings.',
    },
    icon: 'Film',
    image: '/images/hero-cinema.jpg',
    accent: 'from-sky-500/20 to-blue-900/10',
  },
  {
    slug: 'concerts',
    category: 'concert',
    name: {fa: 'کنسرت', en: 'Concerts'},
    description: {
      fa: 'تورهای بزرگ، اجراهای صمیمی و افسانه‌های زنده.',
      en: 'Arena tours, intimate sessions and live legends.',
    },
    icon: 'Music2',
    image: '/images/hero-concert.jpg',
    accent: 'from-rose-500/20 to-red-900/10',
  },
  {
    slug: 'theater',
    category: 'theater',
    name: {fa: 'تئاتر', en: 'Theater'},
    description: {
      fa: 'نمایش‌های جسور، موزیکال‌ها و صحنه‌های فراموش‌نشدنی.',
      en: 'Bold plays, musicals and unforgettable stagecraft.',
    },
    icon: 'Drama',
    image: '/images/hero-theater.jpg',
    accent: 'from-fuchsia-500/20 to-purple-900/10',
  },
  {
    slug: 'celebrities',
    category: 'celebrity',
    name: {fa: 'سلبریتی‌ها', en: 'Celebrities'},
    description: {
      fa: 'از نزدیک با چهره‌های پشت هنر آشنا شوید.',
      en: 'Meet the faces behind the art, up close.',
    },
    icon: 'Sparkles',
    image: '/images/hero-vip.jpg',
    accent: 'from-amber-400/20 to-yellow-900/10',
  },
  {
    slug: 'comedy',
    category: 'comedy',
    name: {fa: 'کمدی', en: 'Comedy'},
    description: {
      fa: 'استندآپ، بداهه و خنده‌دارترین شب‌های شهر.',
      en: "Stand-up, improv and the city's funniest nights.",
    },
    icon: 'Laugh',
    image: '/images/poster-comedy.jpg',
    accent: 'from-orange-400/20 to-amber-900/10',
  },
  {
    slug: 'festivals',
    category: 'festival',
    name: {fa: 'جشنواره‌ها', en: 'Festivals'},
    description: {
      fa: 'جشنواره‌های چندروزه موسیقی، فیلم و فرهنگ.',
      en: 'Multi-day celebrations of music, film and culture.',
    },
    icon: 'PartyPopper',
    image: '/images/poster-festival.jpg',
    accent: 'from-emerald-400/20 to-teal-900/10',
  },
];

export const venues: Venue[] = [
  {
    slug: 'espinas-palace',
    name: {fa: 'هتل اسپیناس پالاس', en: 'Espinas Palace Hotel'},
    city: 'tehran',
    address: {
      fa: 'تهران، بزرگراه شهید همت، بلوار شهید صیاد شیرازی، هتل اسپیناس پالاس',
      en: 'Espinas Palace Hotel, Sayyad Shirazi Blvd, Hemmat Expy, Tehran',
    },
    capacity: 1200,
    image: '/images/venue-1.jpg',
    about: {
      fa: [
        'سالن مجلل اسپیناس پالاس یکی از شناخته‌شده‌ترین میزبان‌های کنسرت‌های بزرگ تهران است. آکوستیک دقیق، ورودی اختصاصی هنرمندان و لابی باشکوه، هر شب اجرا را به یک تجربه کامل تبدیل می‌کند.',
        'دسترسی آسان از بزرگراه‌های اصلی، پارکینگ سرپوشیده و کافه‌های لابی، این سالن را به انتخاب اول بسیاری از تورهای موسیقی تبدیل کرده است.',
      ],
      en: [
        'The grand hall at Espinas Palace is one of Tehran’s most established homes for major concerts. Precise acoustics, a private artist entrance and a dramatic lobby turn every show into a complete night out.',
        'Easy access from major expressways, covered parking and lobby cafés have made it a first choice for touring productions.',
      ],
    },
    amenities: ['parking', 'foodDrink', 'accessible', 'coatCheck', 'transit'],
    gallery: ['/images/venue-1.jpg', '/images/venue-6.jpg', '/images/experience-1.jpg'],
    mapUrl: 'https://maps.google.com/?q=Espinas+Palace+Hotel+Tehran',
    phone: '021-91071000',
    upcomingEventSlugs: ['nasser-zeynali-live', 'masih-arash-live', 'navan-band-live', 'celebrity-dinner'],
  },
  {
    slug: 'milad-hall',
    name: {fa: 'سالن همایش‌های برج میلاد', en: 'Milad Tower Conference Hall'},
    city: 'tehran',
    address: {
      fa: 'تهران، خیابان همت، مجموعه برج میلاد',
      en: 'Milad Tower Complex, Hemmat St, Tehran',
    },
    capacity: 1000,
    image: '/images/venue-4.jpg',
    about: {
      fa: [
        'سالن اصلی برج میلاد با صحنه وسیع و چیدمان انعطاف‌پذیر، میزبان کنسرت‌ها، رویدادهای تجاری و اجراهای ویژه است.',
        'نمای شهر از ارتفاع، تجربه رسیدن به سالن را به بخشی از شب تبدیل می‌کند.',
      ],
      en: [
        'The main hall at Milad Tower offers a wide stage and flexible seating for concerts, corporate events and special performances.',
        'The city views on the way in make arriving part of the evening.',
      ],
    },
    amenities: ['parking', 'foodDrink', 'accessible', 'transit'],
    gallery: ['/images/venue-4.jpg', '/images/venue-5.jpg', '/images/experience-2.jpg'],
    mapUrl: 'https://maps.google.com/?q=Milad+Tower+Tehran',
    phone: '021-84381000',
    upcomingEventSlugs: ['armin-zarei-tour'],
  },
  {
    slug: 'mahak-hall',
    name: {fa: 'سالن محک', en: 'Mahak Hall'},
    city: 'tehran',
    address: {
      fa: 'تهران، خیابان ولیعصر، جنب بیمارستان محک',
      en: 'Valiasr St, next to Mahak Hospital, Tehran',
    },
    capacity: 600,
    image: '/images/venue-2.jpg',
    about: {
      fa: [
        'سالن محک فضایی گرم و جمع‌وجور با تمرکز کامل روی صحنه دارد؛ سالنی که هنرمندان برای اجراهای صمیمی دوستش دارند.',
      ],
      en: [
        'Mahak Hall is warm, compact and completely focused on the stage — a room artists love for intimate performances.',
      ],
    },
    amenities: ['accessible', 'coatCheck'],
    gallery: ['/images/venue-2.jpg', '/images/poster-benyamin.jpg'],
    mapUrl: 'https://maps.google.com/?q=Mahak+Hospital+Tehran',
    phone: '021-22861000',
    upcomingEventSlugs: ['benyamin-bahadori-night'],
  },
  {
    slug: 'areke-iranian',
    name: {fa: 'سالن اریکه ایرانیان', en: 'Areke Iranian Hall'},
    city: 'tehran',
    address: {
      fa: 'تهران، بزرگراه شهید حقانی، مجموعه فرهنگی اریکه ایرانیان',
      en: 'Areke Iranian Cultural Complex, Haqqani Expy, Tehran',
    },
    capacity: 420,
    image: '/images/hero-theater.jpg',
    about: {
      fa: [
        'اریکه ایرانیان یکی از مهم‌ترین خانه‌های تئاتر خصوصی تهران است؛ صحنه‌ای نزدیک و طراحی نور دقیق که نمایش‌های پرفروش را میزبانی می‌کند.',
        'کافه و فضای انتظار دنج، تجربه تماشای تئاتر را کامل می‌کند.',
      ],
      en: [
        'Areke Iranian is one of Tehran’s key private theater homes: an intimate stage and meticulous lighting design hosting popular productions.',
        'A cozy café and waiting area round out the theater experience.',
      ],
    },
    amenities: ['parking', 'foodDrink', 'accessible'],
    gallery: ['/images/hero-theater.jpg', '/images/poster-theater.jpg'],
    mapUrl: 'https://maps.google.com/?q=Areke+Iranian+Theater+Tehran',
    phone: '021-22143300',
    upcomingEventSlugs: ['zari-khanom-3'],
  },
  {
    slug: 'iran-mall-cinema',
    name: {fa: 'سینما ایران‌مال', en: 'Iran Mall Cinema'},
    city: 'tehran',
    address: {
      fa: 'تهران، بزرگراه خرازی، ایران‌مال، طبقه همکف',
      en: 'Iran Mall, Kharrazi Expy, Tehran',
    },
    capacity: 300,
    image: '/images/venue-2.jpg',
    about: {
      fa: [
        'سینما ایران‌مال با سالن‌های دالبی اتموس و صندلی‌های راحت، یکی از مدرن‌ترین تجربه‌های سینمایی تهران را ارائه می‌دهد.',
        'پس از فیلم، رستوران‌ها و فضای ایران‌مال برای ادامه شب آماده‌اند.',
      ],
      en: [
        'Iran Mall Cinema offers one of Tehran’s most modern movie experiences, with Dolby Atmos auditoriums and generous seating.',
        'After the film, the mall’s restaurants and terraces are ready for the rest of the night.',
      ],
    },
    amenities: ['parking', 'foodDrink', 'accessible', 'transit'],
    gallery: ['/images/venue-2.jpg', '/images/poster-cinema-1.jpg'],
    mapUrl: 'https://maps.google.com/?q=Iran+Mall+Cinema+Tehran',
    phone: '021-92001000',
    upcomingEventSlugs: ['last-frame', 'dry-winter'],
  },
  {
    slug: 'royal-panorama-kish',
    name: {fa: 'رویال هال پانوراما', en: 'Royal Hall Panorama'},
    city: 'kish',
    address: {
      fa: 'کیش، هتل پانوراما، طبقه ۱۲',
      en: '12th floor, Panorama Hotel, Kish Island',
    },
    capacity: 700,
    image: '/images/venue-3.jpg',
    about: {
      fa: [
        'رویال هال پانوراما با پنجره‌های رو به خلیج فارس و اجراهای شبانه، محبوب‌ترین صحنه جزیره کیش است.',
      ],
      en: [
        'With windows over the Persian Gulf and nightly shows, Royal Hall Panorama is Kish Island’s most popular stage.',
      ],
    },
    amenities: ['parking', 'foodDrink', 'accessible'],
    gallery: ['/images/venue-3.jpg', '/images/poster-aroon.jpg'],
    mapUrl: 'https://maps.google.com/?q=Panorama+Hotel+Kish',
    phone: '076-44411234',
    upcomingEventSlugs: ['aroon-afshar-kish'],
  },
  {
    slug: 'isfahan-city-center',
    name: {fa: 'سالن سیتی سنتر اصفهان', en: 'Isfahan City Center Hall'},
    city: 'isfahan',
    address: {
      fa: 'اصفهان، بزرگراه شهید خرازی، سیتی سنتر، طبقه سوم',
      en: '3rd floor, City Center, Kharrazi Expy, Isfahan',
    },
    capacity: 850,
    image: '/images/venue-5.jpg',
    about: {
      fa: [
        'سالن سیتی سنتر اصفهان با دسترسی آسان و چیدمان منعطف، میزبان تورهای موسیقی و برنامه‌های خانوادگی است.',
      ],
      en: [
        'Isfahan City Center Hall hosts music tours and family shows with easy access and flexible seating.',
      ],
    },
    amenities: ['parking', 'foodDrink', 'accessible', 'transit'],
    gallery: ['/images/venue-5.jpg', '/images/experience-2.jpg'],
    mapUrl: 'https://maps.google.com/?q=Isfahan+City+Center',
    phone: '031-91007700',
    upcomingEventSlugs: ['reza-bahram-isfahan', 'mehrad-jam-isfahan'],
  },
  {
    slug: 'rudaki-hall',
    name: {fa: 'تالار رودکی', en: 'Rudaki Hall'},
    city: 'isfahan',
    address: {
      fa: 'اصفهان، خیابان استانداری، تالار رودکی',
      en: 'Rudaki Hall, Ostandari St, Isfahan',
    },
    capacity: 450,
    image: '/images/venue-6.jpg',
    about: {
      fa: [
        'تالار رودکی اصفهان، خانه‌ای historic برای موسیقی و تئاتر با معماری صمیمی و آکوستیک گرم است.',
      ],
      en: [
        'Isfahan’s Rudaki Hall is a historic home for music and theater, with an intimate layout and warm acoustics.',
      ],
    },
    amenities: ['parking', 'accessible'],
    gallery: ['/images/venue-6.jpg', '/images/poster-comedy.jpg'],
    mapUrl: 'https://maps.google.com/?q=Rudaki+Hall+Isfahan',
    phone: '031-32222111',
    upcomingEventSlugs: ['shab-show'],
  },
  {
    slug: 'fakhr-asad-hall',
    name: {fa: 'تالار فخرالدین اسعد گرگانی', en: 'Fakhroddin Asad Gorgani Hall'},
    city: 'gorgan',
    address: {
      fa: 'گرگان، خیابان پنجم آذر، مجموعه فرهنگی فخرالدین اسعد',
      en: 'Fakhroddin Asad Cultural Complex, Panjom Azar St, Gorgan',
    },
    capacity: 520,
    image: '/images/venue-5.jpg',
    about: {
      fa: [
        'این سالن فرهنگی با ظرفیت متوسط و صحنه استاندارد، مقصد اصلی کنسرت‌های گلستان است.',
      ],
      en: [
        'A standard mid-size cultural hall and the main destination for concerts in Golestan province.',
      ],
    },
    amenities: ['parking', 'accessible'],
    gallery: ['/images/venue-5.jpg', '/images/poster-hamim.jpg'],
    mapUrl: 'https://maps.google.com/?q=Fakhroddin+Asad+Gorgani+Hall',
    phone: '017-32222222',
    upcomingEventSlugs: ['hamim-gorgan'],
  },
  {
    slug: 'meriam-bowling-kish',
    name: {fa: 'سالن بولینگ مریم کیش', en: 'Meriam Bowling Hall Kish'},
    city: 'kish',
    address: {
      fa: 'کیش، میدان امیرکبیر، مجموعه بولینگ مریم',
      en: 'Meriam Bowling Complex, Amir Kabir Sq, Kish',
    },
    capacity: 350,
    image: '/images/venue-3.jpg',
    about: {
      fa: [
        'فضایی غیررسمی و پرانرژی که برای شب‌های کمدی و اجراهای ایستاده طراحی شده است.',
      ],
      en: [
        'An informal, high-energy room designed for comedy nights and standing shows.',
      ],
    },
    amenities: ['foodDrink', 'parking'],
    gallery: ['/images/venue-3.jpg', '/images/poster-comedy.jpg'],
    mapUrl: 'https://maps.google.com/?q=Meriam+Bowling+Kish',
    phone: '076-44450000',
    upcomingEventSlugs: ['kish-laugh-night'],
  },
  {
    slug: 'iranian-artists-forum',
    name: {fa: 'خانه هنرمندان ایران', en: 'Iranian Artists Forum'},
    city: 'tehran',
    address: {
      fa: 'تهران، خیابان طالقانی، پارک هنرمندان',
      en: 'Artists Park, Taleghani St, Tehran',
    },
    capacity: 900,
    image: '/images/venue-6.jpg',
    about: {
      fa: [
        'خانه هنرمندان ایران با باغ و چند سالن، قلب تجربی صحنه تهران است. جشنواره‌ها، نمایشگاه‌ها و اجراهای ویژه در آن نفس می‌کشند.',
      ],
      en: [
        'With its garden and multiple halls, the Iranian Artists Forum is the beating experimental heart of Tehran’s scene — festivals, exhibitions and special performances live here.',
      ],
    },
    amenities: ['foodDrink', 'accessible', 'parking'],
    gallery: ['/images/venue-6.jpg', '/images/poster-festival.jpg'],
    mapUrl: 'https://maps.google.com/?q=Iranian+Artists+Forum+Tehran',
    phone: '021-88310478',
    upcomingEventSlugs: ['melody-festival'],
  },
  {
    slug: 'simorgh-hotel',
    name: {fa: 'آمفی‌تئاتر هتل سیمرغ', en: 'Simorgh Hotel Amphitheater'},
    city: 'tehran',
    address: {
      fa: 'تهران، خیابان ولیعصر، هتل سیمرغ',
      en: 'Simorgh Hotel, Valiasr St, Tehran',
    },
    capacity: 280,
    image: '/images/venue-1.jpg',
    about: {
      fa: [
        'آمفی‌تئاتر دنج هتل سیمرغ با صندلی‌های راحت، میزبان اجراهای کمدی و برنامه‌های شبانه است.',
      ],
      en: [
        'The intimate Simorgh Hotel amphitheater hosts comedy and late-night programming with comfortable seating.',
      ],
    },
    amenities: ['foodDrink', 'accessible', 'parking'],
    gallery: ['/images/venue-1.jpg', '/images/poster-show.jpg'],
    mapUrl: 'https://maps.google.com/?q=Simorgh+Hotel+Tehran',
    phone: '021-88675600',
    upcomingEventSlugs: ['zari-khanom-3'],
  },
];

export const artists: Artist[] = [
  {
    slug: 'nasser-zeynali',
    name: {fa: 'ناصر زینلی', en: 'Nasser Zeynali'},
    role: {fa: 'خواننده پاپ', en: 'Pop vocalist'},
    image: '/images/artist-1.jpg',
    followers: '1240000',
    bio: {
      fa: [
        'ناصر زینلی با صدای گرم و اجراهای بی‌واسطه‌اش شناخته می‌شود؛ خواننده‌ای که سالن‌های بزرگ را به یک گفت‌وگوی صمیمی تبدیل می‌کند.',
        'او در آخرین تور خود قطعه‌های محبوب دهه گذشته را با تنظیم‌های تازه اجرا می‌کند و هر شب بخشی از برنامه را به بداهه اختصاص می‌دهد.',
      ],
      en: [
        'Nasser Zeynali is known for his warm voice and instinctive live presence — an artist who turns large halls into an intimate conversation.',
        'On his latest tour he reworks the songs that defined the past decade with fresh arrangements, leaving part of each night open for improvisation.',
      ],
    },
    city: 'tehran',
    upcomingEventSlugs: ['nasser-zeynali-live'],
    gallery: ['/images/artist-1.jpg', '/images/poster-naser.jpg', '/images/experience-1.jpg'],
    genres: {fa: ['پاپ', 'موسیقی ایرانی'], en: ['Pop', 'Persian music']},
    verified: true,
  },
  {
    slug: 'armin-zarei',
    name: {fa: 'آرمین زارعی', en: 'Armin Zarei'},
    role: {fa: 'خواننده و ترانه‌سرا', en: 'Singer-songwriter'},
    image: '/images/artist-3.jpg',
    followers: '860000',
    bio: {
      fa: [
        'آرمین زارعی از ترانه‌های شخصی به صحنه‌های بزرگ رسیده است. اجراهای او ترکیبی از بند کامل، نورپردازی سینمایی و روایت‌های بین قطعه‌هاست.',
      ],
      en: [
        'Armin Zarei moved from bedroom demos to major stages. His shows pair a full band and cinematic lighting with stories between songs.',
      ],
    },
    city: 'tehran',
    upcomingEventSlugs: ['armin-zarei-tour'],
    gallery: ['/images/artist-3.jpg', '/images/poster-armin.jpg', '/images/hero-vip.jpg'],
    genres: {fa: ['پاپ', 'آلترناتیو'], en: ['Pop', 'Alternative']},
    verified: true,
  },
  {
    slug: 'benyamin-bahadori',
    name: {fa: 'بنیامین بهادری', en: 'Benyamin Bahadori'},
    role: {fa: 'خواننده پاپ', en: 'Pop vocalist'},
    image: '/images/artist-5.jpg',
    followers: '2150000',
    bio: {
      fa: [
        'بنیامین بهادری یکی از چهره‌های آشنا و محبوب موسیقی پاپ ایران است. اجراهای زنده او پلی است میان نسل‌ها و خاطره‌های مشترک.',
      ],
      en: [
        'Benyamin Bahadori is one of Iranian pop’s most familiar voices — his live shows are a bridge between generations and shared memories.',
      ],
    },
    city: 'tehran',
    upcomingEventSlugs: ['benyamin-bahadori-night'],
    gallery: ['/images/artist-5.jpg', '/images/poster-benyamin.jpg'],
    genres: {fa: ['پاپ'], en: ['Pop']},
    verified: true,
  },
  {
    slug: 'reza-bahram',
    name: {fa: 'رضا بهرام', en: 'Reza Bahram'},
    role: {fa: 'خواننده', en: 'Vocalist'},
    image: '/images/artist-6.jpg',
    followers: '1320000',
    bio: {
      fa: [
        'رضا بهرام با ملودی‌های خاطره‌انگیز و صدای متمایزش، اجراهای پرشوری در شهرهای مختلف برگزار می‌کند.',
      ],
      en: [
        'Reza Bahram’s instantly recognizable voice and melody-first songwriting bring packed, joyful shows to cities across Iran.',
      ],
    },
    city: 'isfahan',
    upcomingEventSlugs: ['reza-bahram-isfahan'],
    gallery: ['/images/artist-6.jpg', '/images/poster-reza.jpg'],
    genres: {fa: ['پاپ', 'سنتی'], en: ['Pop', 'Traditional']},
    verified: true,
  },
  {
    slug: 'hamim',
    name: {fa: 'حامیم', en: 'Hamim'},
    role: {fa: 'خواننده و نوازنده', en: 'Vocalist & musician'},
    image: '/images/artist-8.jpg',
    followers: '740000',
    bio: {
      fa: [
        'حامیم با ترکیب صدای راک و اشعار فارسی، یکی از پرانرژی‌ترین اجراهای زنده صحنه امروز را ارائه می‌دهد.',
      ],
      en: [
        'Hamim blends rock textures with Persian lyrics for one of the most energetic live shows on today’s circuit.',
      ],
    },
    city: 'gorgan',
    upcomingEventSlugs: ['hamim-gorgan'],
    gallery: ['/images/artist-8.jpg', '/images/poster-hamim.jpg'],
    genres: {fa: ['راک', 'آلترناتیو'], en: ['Rock', 'Alternative']},
    verified: true,
  },
  {
    slug: 'mehrad-jam',
    name: {fa: 'مهراد جم', en: 'Mehrad Jam'},
    role: {fa: 'خواننده', en: 'Vocalist'},
    image: '/images/artist-2.jpg',
    followers: '980000',
    bio: {
      fa: [
        'مهراد جم با ترانه‌های احساسی و اجرای بی‌تکلف، رابطه‌ای نزدیک با مخاطبانش ساخته است.',
      ],
      en: [
        'Mehrad Jam’s emotional songs and unpretentious stage presence have built a close relationship with his audience.',
      ],
    },
    city: 'isfahan',
    upcomingEventSlugs: ['mehrad-jam-isfahan'],
    gallery: ['/images/artist-2.jpg', '/images/poster-mehrad.jpg'],
    genres: {fa: ['پاپ'], en: ['Pop']},
    verified: true,
  },
  {
    slug: 'navan-band',
    name: {fa: 'گروه نوان', en: 'Navan Band'},
    role: {fa: 'گروه موسیقی', en: 'Band'},
    image: '/images/artist-4.jpg',
    followers: '410000',
    bio: {
      fa: [
        'نوان یک گروه مستقل است که موسیقی ایرانی را با الکترونیک و بافت‌های مدرن ترکیب می‌کند. اجرای زنده‌شان یک سفر صوتی یکپارچه است.',
      ],
      en: [
        'Navan are an independent collective blending Persian instrumentation with electronic textures. Their live set is a continuous sonic journey.',
      ],
    },
    city: 'tehran',
    upcomingEventSlugs: ['navan-band-live'],
    gallery: ['/images/artist-4.jpg', '/images/poster-avan.jpg'],
    genres: {fa: ['فیوژن', 'الکترونیک'], en: ['Fusion', 'Electronic']},
    verified: true,
  },
  {
    slug: 'sara-naeini',
    name: {fa: 'سارا نائینی', en: 'Sara Naeini'},
    role: {fa: 'بازیگر و راوی', en: 'Actor & storyteller'},
    image: '/images/artist-7.jpg',
    followers: '630000',
    bio: {
      fa: [
        'سارا نائینی بازیگر و راوی است که با اجرای مونولوگ‌های شخصی و داستان‌های شهری شناخته می‌شود. او در شب‌های ویژه آریوتیک درباره سینمای ایران گفت‌وگو می‌کند.',
      ],
      en: [
        'Sara Naeini is an actor and storyteller known for personal monologues and city stories. For Aryotik’s special nights, she hosts conversations about Iranian cinema.',
      ],
    },
    city: 'tehran',
    upcomingEventSlugs: ['celebrity-dinner'],
    gallery: ['/images/artist-7.jpg', '/images/hero-vip.jpg'],
    genres: {fa: ['سینما', 'روایت'], en: ['Cinema', 'Storytelling']},
    verified: true,
  },
  {
    slug: 'milad-salehpour',
    name: {fa: 'میلاد صالح‌پور', en: 'Milad Salehpour'},
    role: {fa: 'کمدین', en: 'Comedian'},
    image: '/images/artist-6.jpg',
    followers: '520000',
    bio: {
      fa: [
        'میلاد صالح‌پور با روایت‌های کوتاه و بداهه‌های بی‌پرده، یکی از محبوب‌ترین کمدین‌های شب‌های کیش است.',
      ],
      en: [
        'Milad Salehpour’s quick stories and fearless improv have made him a favorite on Kish’s comedy circuit.',
      ],
    },
    city: 'kish',
    upcomingEventSlugs: ['kish-laugh-night'],
    gallery: ['/images/artist-6.jpg', '/images/poster-comedy.jpg'],
    genres: {fa: ['استندآپ', 'بداهه'], en: ['Stand-up', 'Improv']},
    verified: true,
  },
  {
    slug: 'niloofar-mohammadi',
    name: {fa: 'نیلوفر محمدی', en: 'Niloofar Mohammadi'},
    role: {fa: 'بازیگر تئاتر', en: 'Theater actor'},
    image: '/images/artist-2.jpg',
    followers: '370000',
    bio: {
      fa: [
        'نیلوفر محمدی بازیگر تئاتر و سینماست که با نقش‌های جسورانه و اجرای دقیق روی صحنه شناخته می‌شود.',
      ],
      en: [
        'Niloofar Mohammadi is a stage and screen actor known for bold roles and precise stagecraft.',
      ],
    },
    city: 'tehran',
    upcomingEventSlugs: ['zari-khanom-3'],
    gallery: ['/images/artist-2.jpg', '/images/poster-theater.jpg'],
    genres: {fa: ['تئاتر', 'درام'], en: ['Theater', 'Drama']},
    verified: true,
  },
];

interface TierOptions {
  regularPrice: number;
  vipPrice?: number;
  cipPrice?: number;
  capacities?: [number, number, number];
  remaining?: [number, number, number];
  regularName?: LocalizedText;
  vipName?: LocalizedText;
  cipName?: LocalizedText;
  general?: boolean;
}

function createTiers({
  regularPrice,
  vipPrice,
  cipPrice,
  capacities = [260, 64, 28],
  remaining = [184, 41, 11],
  regularName,
  vipName,
  cipName,
  general = false,
}: TierOptions): TicketTier[] {
  const tiers: TicketTier[] = [
    {
      id: general ? 'general' : 'regular',
      name:
        regularName ??
        (general
          ? {fa: 'بلیت عمومی', en: 'General admission'}
          : {fa: 'رده عادی', en: 'Regular'}),
      description: general
        ? {
            fa: 'دسترسی به بخش اصلی سالن؛ جای نشستن آزاد است.',
            en: 'Access to the main floor with open seating.',
          }
        : {
            fa: 'نمای کامل صحنه از بخش مرکزی سالن.',
            en: 'A full view of the stage from the main hall.',
          },
      price: regularPrice,
      capacity: capacities[0],
      remaining: remaining[0],
      perks: general
        ? {
            fa: ['ورود به بخش عمومی', 'دسترسی به کافه', 'بلیت الکترونیکی'],
            en: ['General floor access', 'Café access', 'Digital ticket'],
          }
        : {
            fa: ['نمای مرکزی صحنه', 'ورودی اصلی', 'بلیت الکترونیکی'],
            en: ['Center-stage view', 'Main entrance', 'Digital ticket'],
          },
      color: 'regular',
    },
  ];

  if (vipPrice) {
    tiers.push({
      id: 'vip',
      name: vipName ?? {fa: 'بلیت ویژه (VIP)', en: 'VIP'},
      description: {
        fa: 'صندلی‌های نزدیک‌تر به صحنه با فضای بیشتر و ورود سریع.',
        en: 'Closer seats with extra space and faster entry.',
      },
      price: vipPrice,
      capacity: capacities[1],
      remaining: remaining[1],
      perks: {
        fa: ['صندلی ردیف جلو', 'ورودی سریع', 'نوشیدنی خوش‌آمدگویی'],
        en: ['Front-row seat', 'Fast-track entry', 'Welcome drink'],
      },
      color: 'vip',
    });
  }

  if (cipPrice) {
    tiers.push({
      id: 'cip',
      name: cipName ?? {fa: 'بلیت CIP', en: 'CIP Experience'},
      description: {
        fa: 'تجربه کامل شب: بهترین صندلی، لابی اختصاصی و خدمات ویژه.',
        en: 'The full night: best seats, private lounge and dedicated service.',
      },
      price: cipPrice,
      capacity: capacities[2],
      remaining: remaining[2],
      perks: {
        fa: [
          'بهترین صندلی بخش CIP',
          'ورودی و لابی اختصاصی',
          'نوشیدنی و پذیرایی',
          'برای دریافت تحویل ویژه',
        ],
        en: [
          'Best seat in the CIP section',
          'Private entrance and lounge',
          'Drinks and canapés',
          'Dedicated host',
        ],
      },
      color: 'cip',
    });
  }

  return tiers;
}

function showtime(
  id: string,
  date: string,
  time: string,
  available: number,
  soldOut = false,
): Showtime {
  return {id, date, time, available, soldOut};
}

const eventDescriptions = {
  nasser: {
    fa: [
      'ناصر زینلی پس از یک سال دوری از صحنه، با تور تازه‌اش به تهران بازمی‌گردد. این شب، ترکیبی از قطعه‌های محبوب و آهنگ‌های تازه از آلبوم در راه انتشار اوست.',
      'بند کامل، طراحی نور اختصاصی و یک بخش بداهه، هر اجرا را به شبی متفاوت تبدیل می‌کند. درها ۴۵ دقیقه قبل از شروع باز می‌شوند.',
    ],
    en: [
      'After a year away from the stage, Nasser Zeynali returns to Tehran with a new tour. The night combines fan favorites with unreleased songs from his forthcoming album.',
      'A full band, bespoke lighting and an improvised set make every performance different. Doors open 45 minutes before showtime.',
    ],
  },
  benyamin: {
    fa: [
      'شبی پر از خاطره‌های مشترک با بنیامین بهادری. این اجرای صمیمی در سالن محک، قطعه‌های محبوب او را در قالب تنظیم‌های آکوستیک و بند کامل تقدیم می‌کند.',
      'ظرفیت این سالن محدود است و بلیت‌ها به‌سرعت تکمیل می‌شوند.',
    ],
    en: [
      'An evening of shared memories with Benyamin Bahadori. This intimate Mahak Hall performance presents his best-loved songs in acoustic and full-band arrangements.',
      'Capacity is limited and tickets move quickly.',
    ],
  },
  theater: {
    fa: [
      '«قهوه‌خانه زری خانوم ۳» روایت تازه‌ای از خانواده‌ای است که در قهوه‌خانه‌ای قدیمی جمع شده‌اند تا درباره ارثیه‌ای عجیب تصمیم بگیرند. خنده، سوءتفاهم و حقیقت‌هایی که هرگز گفته نشده‌اند.',
      'این نمایش برای مخاطبان بالای ۱۲ سال مناسب است و شامل نورپردازی شدید و صدای بلند است.',
    ],
    en: [
      '“Zari Khanom’s Coffeehouse 3” follows a family gathered in an old coffeehouse to decide what to do with a strange inheritance. Laughter, misunderstandings and truths long left unsaid.',
      'Recommended for ages 12+. Includes intense lighting effects and loud sounds.',
    ],
  },
  cinema: {
    fa: [
      'در آستانه زمستانی بی‌برف، یک صدابردار جوان به یک روستای متروک می‌رسد تا آخرین صدای یک خانه را ضبط کند. آنچه می‌شنود، تعریف‌هایش را از گذشته تغییر می‌دهد.',
      'فیلمبرداری یک‌برداشتی و موسیقی زنده، این فیلم را به یکی از بحث‌برانگیزترین اکران‌های فصل تبدیل کرده است.',
    ],
    en: [
      'On the edge of a snowless winter, a young sound recordist arrives in an abandoned village to capture the last sounds of a house. What he hears changes his understanding of the past.',
      'Its single-take cinematography and live score have made it one of the season’s most talked-about releases.',
    ],
  },
  comedy: {
    fa: [
      'یک شب استندآپ بدون فیلتر با میلاد صالح‌پور و مهمان‌های ویژه. روایت‌های کوتاه، بداهه‌های بی‌پرده و بازی‌های خنده‌دار با تماشاگران.',
      'این برنامه برای مخاطبان بالای ۱۵ سال مناسب است.',
    ],
    en: [
      'An unfiltered night of stand-up with Milad Salehpour and special guests: quick stories, fearless improv and audience games.',
      'Recommended for ages 15+.',
    ],
  },
};

export const events: EventItem[] = [
  {
    slug: 'nasser-zeynali-live',
    title: {fa: 'کنسرت ناصر زینلی', en: 'Nasser Zeynali Live in Tehran'},
    subtitle: {
      fa: 'تور زنده ۱۴۰۵ — دو شب در اسپیناس پالاس',
      en: 'The 2026 live tour — two nights at Espinas Palace',
    },
    description: eventDescriptions.nasser,
    category: 'concert',
    city: 'tehran',
    venueSlug: 'espinas-palace',
    artistSlugs: ['nasser-zeynali', 'navan-band'],
    date: '2026-12-18',
    endDate: '2026-12-19',
    duration: 120,
    ageRating: 12,
    language: {fa: 'فارسی', en: 'Persian'},
    genre: {fa: 'پاپ', en: 'Pop'},
    image: '/images/poster-naser.jpg',
    banner: '/images/hero-concert.jpg',
    rating: 4.8,
    reviewCount: 284,
    mode: 'seated',
    status: 'on-sale',
    tiers: createTiers({
      regularPrice: 850000,
      vipPrice: 1450000,
      cipPrice: 2200000,
      capacities: [620, 180, 48],
      remaining: [238, 52, 9],
    }),
    showtimes: [
      showtime('nasser-1218-2130', '2026-12-18', '21:30', 299),
      showtime('nasser-1219-2130', '2026-12-19', '21:30', 184),
    ],
    trending: true,
    featured: true,
    tags: {
      fa: ['موسیقی زنده', 'پاپ', 'تهران'],
      en: ['Live music', 'Pop', 'Tehran'],
    },
    organizer: {fa: 'آوای سورنا پارس', en: 'Avaye Sorna Pars'},
    gallery: ['/images/experience-1.jpg', '/images/experience-2.jpg', '/images/hero-concert.jpg'],
  },
  {
    slug: 'masih-arash-live',
    title: {fa: 'کنسرت مسیح و آرش', en: 'Masih & Arash Live'},
    subtitle: {
      fa: 'دو صدا، یک شب — به‌زودی در تهران',
      en: 'Two voices, one night — coming to Tehran',
    },
    description: {
      fa: [
        'مسیح و آرش پس از سال‌ها، دوباره روی یک صحنه کنار هم می‌ایستند. این شب ویژه مروری بر مسیر مشترکشان و اجرای قطعه‌های تازه است.',
        'جزئیات بلیت‌فروشی به‌زودی اعلام می‌شود. برای دریافت خبر اول، صفحه را ذخیره کنید.',
      ],
      en: [
        'After years apart, Masih and Arash share a stage once again. The night revisits their shared journey alongside brand-new material.',
        'Ticket details will be announced soon. Save this page to be first to know.',
      ],
    },
    category: 'concert',
    city: 'tehran',
    venueSlug: 'espinas-palace',
    artistSlugs: ['armin-zarei'],
    date: '2026-12-27',
    duration: 130,
    ageRating: 12,
    language: {fa: 'فارسی', en: 'Persian'},
    genre: {fa: 'پاپ', en: 'Pop'},
    image: '/images/poster-armin.jpg',
    banner: '/images/experience-2.jpg',
    rating: 4.9,
    reviewCount: 96,
    mode: 'seated',
    status: 'coming-soon',
    tiers: createTiers({
      regularPrice: 980000,
      vipPrice: 1680000,
      cipPrice: 2600000,
      capacities: [500, 160, 40],
      remaining: [500, 160, 40],
    }),
    showtimes: [showtime('masih-arash-1227-2130', '2026-12-27', '21:30', 700)],
    trending: true,
    featured: true,
    tags: {
      fa: ['پاپ', 'ویژه', 'به زودی'],
      en: ['Pop', 'Special', 'Coming soon'],
    },
    organizer: {fa: 'آریوتیک استودیو', en: 'Aryotik Studio'},
    gallery: ['/images/experience-2.jpg', '/images/hero-vip.jpg'],
  },
  {
    slug: 'armin-zarei-tour',
    title: {fa: 'تور آرمین زارعی', en: 'Armin Zarei Tour'},
    subtitle: {
      fa: 'شب اول تهران — صندلی‌دار و ایستاده',
      en: 'Tehran night one — seated and standing',
    },
    description: {
      fa: [
        'آرمین زارعی تور جدید خود را از تهران آغاز می‌کند. این اجرای ترکیبی، بخش صندلی‌دار ویژه را با منطقه ایستاده روبه‌روی صحنه همراه می‌کند.',
        'انتظار یک طراحی صحنه سینمایی، بند هفت‌نفره و چند مهمان غافلگیرکننده را داشته باشید.',
      ],
      en: [
        'Armin Zarei opens his new tour in Tehran. This hybrid show pairs a premium seated section with a standing floor right in front of the stage.',
        'Expect cinematic stage design, a seven-piece band and a few surprise guests.',
      ],
    },
    category: 'concert',
    city: 'tehran',
    venueSlug: 'milad-hall',
    artistSlugs: ['armin-zarei', 'navan-band'],
    date: '2026-12-26',
    duration: 115,
    ageRating: 15,
    language: {fa: 'فارسی', en: 'Persian'},
    genre: {fa: 'پاپ / آلترناتیو', en: 'Pop / Alternative'},
    image: '/images/poster-armin.jpg',
    banner: '/images/hero-vip.jpg',
    rating: 4.7,
    reviewCount: 143,
    mode: 'hybrid',
    status: 'on-sale',
    tiers: createTiers({
      regularPrice: 750000,
      vipPrice: 1350000,
      cipPrice: 1950000,
      capacities: [520, 120, 32],
      remaining: [310, 47, 6],
      regularName: {fa: 'ایستاده — منطقه آزاد', en: 'Standing floor'},
      vipName: {fa: 'صندلی ویژه', en: 'Seated VIP'},
      cipName: {fa: 'صندلی CIP', en: 'CIP seat'},
    }),
    showtimes: [
      showtime('armin-1226-2130', '2026-12-26', '21:30', 363),
      showtime('armin-1227-2130', '2026-12-27', '21:30', 422),
    ],
    trending: true,
    premium: true,
    tags: {
      fa: ['ترکیبی', 'ویژه', 'تهران'],
      en: ['Hybrid', 'Premium', 'Tehran'],
    },
    organizer: {fa: 'استودیو صدای نو', en: 'New Sound Studio'},
    gallery: ['/images/hero-vip.jpg', '/images/poster-armin.jpg'],
  },
  {
    slug: 'benyamin-bahadori-night',
    title: {fa: 'شب بنیامین بهادری', en: 'A Night with Benyamin'},
    subtitle: {
      fa: 'اجرای صمیمی در سالن محک',
      en: 'An intimate performance at Mahak Hall',
    },
    description: eventDescriptions.benyamin,
    category: 'concert',
    city: 'tehran',
    venueSlug: 'mahak-hall',
    artistSlugs: ['benyamin-bahadori'],
    date: '2026-12-20',
    duration: 105,
    ageRating: 12,
    language: {fa: 'فارسی', en: 'Persian'},
    genre: {fa: 'پاپ', en: 'Pop'},
    image: '/images/poster-benyamin.jpg',
    banner: '/images/experience-1.jpg',
    rating: 4.6,
    reviewCount: 188,
    mode: 'seated',
    status: 'on-sale',
    tiers: createTiers({
      regularPrice: 690000,
      vipPrice: 1150000,
      capacities: [380, 80, 0],
      remaining: [42, 8, 0],
    }),
    showtimes: [
      showtime('benyamin-1220-1900', '2026-12-20', '19:00', 41),
      showtime('benyamin-1220-2200', '2026-12-20', '22:00', 9),
    ],
    trending: true,
    tags: {
      fa: ['صمیمی', 'پاپ', 'سالن کوچک'],
      en: ['Intimate', 'Pop', 'Small hall'],
    },
    organizer: {fa: 'آوای سورنا پارس', en: 'Avaye Sorna Pars'},
    gallery: ['/images/experience-1.jpg', '/images/poster-benyamin.jpg'],
  },
  {
    slug: 'navan-band-live',
    title: {fa: 'گروه نوان — اجرای زنده', en: 'Navan Band — Live'},
    subtitle: {
      fa: 'سفری صوتی میان سنت و الکترونیک',
      en: 'A sonic journey between tradition and electronics',
    },
    description: {
      fa: [
        'نوان در اجرای تازه خود قطعه‌های آلبوم «مدار» را با مهمان‌های ویژه اجرا می‌کند. صحنه با سازهای زهی و فضای الکترونیک زنده ترکیب می‌شود.',
        'این اجرا یک ست پیوسته است؛ ورود و خروج بین قطعه‌ها محدود خواهد بود.',
      ],
      en: [
        'Navan perform their album “Orbit” with special guests, blending live strings with electronic textures.',
        'The show is a continuous set; entry between pieces may be limited.',
      ],
    },
    category: 'concert',
    city: 'tehran',
    venueSlug: 'espinas-palace',
    artistSlugs: ['navan-band'],
    date: '2026-12-21',
    duration: 100,
    ageRating: 12,
    language: {fa: 'فارسی / بی‌کلام', en: 'Persian / Instrumental'},
    genre: {fa: 'فیوژن', en: 'Fusion'},
    image: '/images/poster-avan.jpg',
    banner: '/images/experience-2.jpg',
    rating: 4.7,
    reviewCount: 72,
    mode: 'seated',
    status: 'on-sale',
    tiers: createTiers({
      regularPrice: 580000,
      vipPrice: 990000,
      cipPrice: 1650000,
      capacities: [480, 120, 24],
      remaining: [190, 33, 4],
    }),
    showtimes: [showtime('navan-1221-2100', '2026-12-21', '21:00', 227)],
    tags: {
      fa: ['فیوژن', 'الکترونیک', 'اجرای زنده'],
      en: ['Fusion', 'Electronic', 'Live set'],
    },
    organizer: {fa: 'نوان میوزیک', en: 'Navan Music'},
    gallery: ['/images/experience-2.jpg', '/images/poster-avan.jpg'],
  },
  {
    slug: 'aroon-afshar-kish',
    title: {fa: 'کنسرت آرون افشار (کیش)', en: 'Aroon Afshar in Kish'},
    subtitle: {
      fa: 'یک شب رویایی کنار خلیج فارس',
      en: 'A dream night by the Persian Gulf',
    },
    description: {
      fa: [
        'آرون افشار برای اولین بار در رویال هال پانوراما کیش روی صحنه می‌رود. این اجرا شامل قطعه‌های محبوب و بخش آکوستیک ویژه است.',
        'بلیت CIP شامل ورود به تراس اختصاصی رو به دریا است.',
      ],
      en: [
        'Aroon Afshar takes the Royal Hall Panorama stage in Kish for the first time, with fan favorites and a special acoustic section.',
        'CIP tickets include access to a private terrace overlooking the sea.',
      ],
    },
    category: 'concert',
    city: 'kish',
    venueSlug: 'royal-panorama-kish',
    artistSlugs: ['milad-salehpour'],
    date: '2026-12-17',
    duration: 110,
    ageRating: 12,
    language: {fa: 'فارسی', en: 'Persian'},
    genre: {fa: 'پاپ', en: 'Pop'},
    image: '/images/poster-aroon.jpg',
    banner: '/images/poster-kish.jpg',
    rating: 4.8,
    reviewCount: 67,
    mode: 'seated',
    status: 'on-sale',
    tiers: createTiers({
      regularPrice: 720000,
      vipPrice: 1280000,
      cipPrice: 2100000,
      capacities: [400, 90, 20],
      remaining: [111, 23, 3],
    }),
    showtimes: [showtime('aroon-1217-2200', '2026-12-17', '22:00', 137)],
    trending: true,
    premium: true,
    tags: {
      fa: ['کیش', 'پاپ', 'ویژه'],
      en: ['Kish', 'Pop', 'Premium'],
    },
    organizer: {fa: 'پانوراما امیر', en: 'Panorama Amir'},
    gallery: ['/images/poster-kish.jpg', '/images/poster-aroon.jpg'],
  },
  {
    slug: 'majid-kharatha-isfahan',
    title: {fa: 'کنسرت مجید خراطها', en: 'Majid Kharatha Live'},
    subtitle: {
      fa: 'شب موسیقی در قلب اصفهان',
      en: 'A night of music in the heart of Isfahan',
    },
    description: {
      fa: [
        'مجید خراطها با قطعه‌های تازه و قدیمی، به سالن سیتی سنتر اصفهان می‌آید. انتظار یک اجرای پرانرژی و صمیمی را داشته باشید.',
      ],
      en: [
        'Majid Kharatha brings new and classic songs to Isfahan City Center Hall for a warm, high-energy night.',
      ],
    },
    category: 'concert',
    city: 'isfahan',
    venueSlug: 'isfahan-city-center',
    artistSlugs: ['reza-bahram'],
    date: '2026-12-19',
    duration: 105,
    ageRating: 12,
    language: {fa: 'فارسی', en: 'Persian'},
    genre: {fa: 'پاپ', en: 'Pop'},
    image: '/images/poster-majid.jpg',
    banner: '/images/experience-1.jpg',
    rating: 4.5,
    reviewCount: 91,
    mode: 'seated',
    status: 'on-sale',
    tiers: createTiers({
      regularPrice: 550000,
      vipPrice: 980000,
      capacities: [640, 100, 0],
      remaining: [210, 31, 0],
    }),
    showtimes: [showtime('majid-1219-2130', '2026-12-19', '21:30', 241)],
    tags: {
      fa: ['اصفهان', 'پاپ'],
      en: ['Isfahan', 'Pop'],
    },
    organizer: {fa: 'صدای اصفهان', en: 'Isfahan Sound'},
    gallery: ['/images/experience-1.jpg', '/images/poster-majid.jpg'],
  },
  {
    slug: 'reza-bahram-isfahan',
    title: {fa: 'کنسرت رضا بهرام (اصفهان)', en: 'Reza Bahram in Isfahan'},
    subtitle: {
      fa: 'دو شب، دوباره در اصفهان',
      en: 'Two nights, back in Isfahan',
    },
    description: {
      fa: [
        'رضا بهرام پس از اجرای پرفروش زمستان گذشته، با برنامه‌ای تازه به اصفهان بازمی‌گردد. قطعه‌های محبوب در کنار آهنگ‌های تازه اجرا می‌شوند.',
      ],
      en: [
        'After last winter’s sold-out shows, Reza Bahram returns to Isfahan with fresh arrangements of his best-loved songs and new material.',
      ],
    },
    category: 'concert',
    city: 'isfahan',
    venueSlug: 'isfahan-city-center',
    artistSlugs: ['reza-bahram'],
    date: '2026-12-23',
    endDate: '2026-12-24',
    duration: 120,
    ageRating: 12,
    language: {fa: 'فارسی', en: 'Persian'},
    genre: {fa: 'پاپ', en: 'Pop'},
    image: '/images/poster-reza.jpg',
    banner: '/images/experience-2.jpg',
    rating: 4.8,
    reviewCount: 302,
    mode: 'seated',
    status: 'on-sale',
    tiers: createTiers({
      regularPrice: 680000,
      vipPrice: 1180000,
      cipPrice: 1900000,
      capacities: [520, 130, 30],
      remaining: [142, 26, 7],
    }),
    showtimes: [
      showtime('reza-1223-2030', '2026-12-23', '20:30', 87),
      showtime('reza-1224-2030', '2026-12-24', '20:30', 88),
    ],
    trending: true,
    tags: {
      fa: ['اصفهان', 'پاپ', 'دو شب'],
      en: ['Isfahan', 'Pop', 'Two nights'],
    },
    organizer: {fa: 'صدای اصفهان', en: 'Isfahan Sound'},
    gallery: ['/images/experience-2.jpg', '/images/poster-reza.jpg'],
  },
  {
    slug: 'hamim-gorgan',
    title: {fa: 'کنسرت حامیم (گرگان)', en: 'Hamim Live in Gorgan'},
    subtitle: {
      fa: 'شبی پرانرژی در شمال ایران',
      en: 'A high-voltage night in northern Iran',
    },
    description: {
      fa: [
        'حامیم و بندش برای اولین بار در گرگان روی صحنه می‌روند. یک ست راک پرشور با تنظیم‌های تازه از آلبوم‌های گذشته.',
      ],
      en: [
        'Hamim and his band make their Gorgan debut with a fiery rock set and new arrangements from across their catalogue.',
      ],
    },
    category: 'concert',
    city: 'gorgan',
    venueSlug: 'fakhr-asad-hall',
    artistSlugs: ['hamim'],
    date: '2026-12-20',
    duration: 100,
    ageRating: 15,
    language: {fa: 'فارسی', en: 'Persian'},
    genre: {fa: 'راک', en: 'Rock'},
    image: '/images/poster-hamim.jpg',
    banner: '/images/experience-1.jpg',
    rating: 4.6,
    reviewCount: 54,
    mode: 'seated',
    status: 'on-sale',
    tiers: createTiers({
      regularPrice: 480000,
      vipPrice: 820000,
      capacities: [420, 90, 0],
      remaining: [93, 16, 0],
    }),
    showtimes: [showtime('hamim-1220-2000', '2026-12-20', '20:00', 109)],
    tags: {
      fa: ['گرگان', 'راک'],
      en: ['Gorgan', 'Rock'],
    },
    organizer: {fa: 'نوای شمال', en: 'Northern Sound'},
    gallery: ['/images/experience-1.jpg', '/images/poster-hamim.jpg'],
  },
  {
    slug: 'mehrad-jam-isfahan',
    title: {fa: 'کنسرت مهراد جم (اصفهان)', en: 'Mehrad Jam in Isfahan'},
    subtitle: {
      fa: 'شب آهنگ‌های احساسی',
      en: 'A night of heartfelt songs',
    },
    description: {
      fa: [
        'مهراد جم با صدای متمایز و قطعه‌های احساسی، یک شب صمیمی را در سیتی سنتر اصفهان رقم می‌زند.',
      ],
      en: [
        'Mehrad Jam brings his distinctive voice and emotional catalogue to an intimate night at Isfahan City Center.',
      ],
    },
    category: 'concert',
    city: 'isfahan',
    venueSlug: 'isfahan-city-center',
    artistSlugs: ['mehrad-jam'],
    date: '2026-12-25',
    duration: 110,
    ageRating: 12,
    language: {fa: 'فارسی', en: 'Persian'},
    genre: {fa: 'پاپ', en: 'Pop'},
    image: '/images/poster-mehrad.jpg',
    banner: '/images/hero-vip.jpg',
    rating: 4.4,
    reviewCount: 76,
    mode: 'seated',
    status: 'on-sale',
    tiers: createTiers({
      regularPrice: 520000,
      vipPrice: 940000,
      capacities: [480, 90, 0],
      remaining: [220, 44, 0],
    }),
    showtimes: [showtime('mehrad-1225-2030', '2026-12-25', '20:30', 264)],
    tags: {
      fa: ['اصفهان', 'پاپ'],
      en: ['Isfahan', 'Pop'],
    },
    organizer: {fa: 'صدای اصفهان', en: 'Isfahan Sound'},
    gallery: ['/images/hero-vip.jpg', '/images/poster-mehrad.jpg'],
  },
  {
    slug: 'zari-khanom-3',
    title: {fa: 'قهوه‌خانه زری خانوم ۳', en: 'Zari Khanom’s Coffeehouse 3'},
    subtitle: {
      fa: 'نمایش کمدی — نقش اول: سکوت',
      en: 'A comedy about inheritance, secrets and terrible coffee',
    },
    description: eventDescriptions.theater,
    category: 'theater',
    city: 'tehran',
    venueSlug: 'areke-iranian',
    artistSlugs: ['niloofar-mohammadi'],
    date: '2026-12-18',
    endDate: '2026-12-22',
    duration: 95,
    ageRating: 12,
    language: {fa: 'فارسی', en: 'Persian'},
    genre: {fa: 'کمدی اجتماعی', en: 'Social comedy'},
    image: '/images/poster-theater.jpg',
    banner: '/images/hero-theater.jpg',
    rating: 4.7,
    reviewCount: 312,
    mode: 'seated',
    status: 'on-sale',
    tiers: createTiers({
      regularPrice: 390000,
      vipPrice: 620000,
      capacities: [300, 60, 0],
      remaining: [26, 5, 0],
    }),
    showtimes: [
      showtime('zari-1218-1900', '2026-12-18', '19:00', 12),
      showtime('zari-1219-1900', '2026-12-19', '19:00', 31),
      showtime('zari-1220-1830', '2026-12-20', '18:30', 17),
    ],
    trending: true,
    tags: {
      fa: ['تئاتر', 'کمدی', 'اریکه ایرانیان'],
      en: ['Theater', 'Comedy', 'Areke Iranian'],
    },
    organizer: {fa: 'گروه تئاتر آینه', en: 'Ayneh Theater Group'},
    director: {fa: 'بهزاد محمدی', en: 'Behzad Mohammadi'},
    gallery: ['/images/hero-theater.jpg', '/images/poster-theater.jpg'],
  },
  {
    slug: 'shab-show',
    title: {fa: 'شب‌شو اصفهان', en: 'Isfahan Night Show'},
    subtitle: {
      fa: 'جنگ شبانه و کمدی زنده',
      en: 'Late-night comedy and live games',
    },
    description: {
      fa: [
        'شب‌شو اصفهان ترکیبی از استندآپ، بازی با تماشاگر و آیتم‌های کوتاه است. هر شب مهمان‌ها و موضوع‌ها تغییر می‌کنند.',
      ],
      en: [
        'Isfahan Night Show mixes stand-up, audience games and short-form bits. Guests and topics change every night.',
      ],
    },
    category: 'comedy',
    city: 'isfahan',
    venueSlug: 'rudaki-hall',
    artistSlugs: ['milad-salehpour'],
    date: '2026-12-17',
    duration: 90,
    ageRating: 15,
    language: {fa: 'فارسی', en: 'Persian'},
    genre: {fa: 'استندآپ / بازی', en: 'Stand-up / Games'},
    image: '/images/poster-comedy.jpg',
    banner: '/images/poster-show.jpg',
    rating: 4.3,
    reviewCount: 44,
    mode: 'seated',
    status: 'on-sale',
    tiers: createTiers({
      regularPrice: 280000,
      vipPrice: 450000,
      capacities: [340, 80, 0],
      remaining: [138, 24, 0],
    }),
    showtimes: [showtime('shabshow-1217-2100', '2026-12-17', '21:00', 162)],
    tags: {
      fa: ['کمدی', 'اصفهان', 'شبانه'],
      en: ['Comedy', 'Isfahan', 'Late night'],
    },
    organizer: {fa: 'خنده‌شو', en: 'Khandesho'},
    gallery: ['/images/poster-show.jpg', '/images/poster-comedy.jpg'],
  },
  {
    slug: 'kish-laugh-night',
    title: {fa: 'کنسرت خنده میلاد صالح‌پور', en: 'Milad Salehpour: Kish Laugh Night'},
    subtitle: {
      fa: 'یک شب ایستاده و بی‌توقف',
      en: 'One standing-room-only, nonstop night',
    },
    description: eventDescriptions.comedy,
    category: 'comedy',
    city: 'kish',
    venueSlug: 'meriam-bowling-kish',
    artistSlugs: ['milad-salehpour'],
    date: '2026-12-18',
    duration: 85,
    ageRating: 15,
    language: {fa: 'فارسی', en: 'Persian'},
    genre: {fa: 'استندآپ', en: 'Stand-up'},
    image: '/images/poster-show.jpg',
    banner: '/images/poster-comedy.jpg',
    rating: 4.5,
    reviewCount: 61,
    mode: 'general',
    status: 'on-sale',
    tiers: createTiers({
      regularPrice: 320000,
      vipPrice: 540000,
      capacities: [260, 60, 0],
      remaining: [88, 14, 0],
      regularName: {fa: 'ایستاده عمومی', en: 'General standing'},
      vipName: {fa: 'میز جلو', en: 'Front table'},
      general: true,
    }),
    showtimes: [showtime('kishlaugh-1218-2200', '2026-12-18', '22:00', 102)],
    trending: true,
    tags: {
      fa: ['کمدی', 'کیش', 'ایستاده'],
      en: ['Comedy', 'Kish', 'Standing'],
    },
    organizer: {fa: 'شب‌های کیش', en: 'Kish Nights'},
    gallery: ['/images/poster-comedy.jpg', '/images/poster-show.jpg'],
  },
  {
    slug: 'last-frame',
    title: {fa: 'آخرین فریم', en: 'The Last Frame'},
    subtitle: {
      fa: 'اکران ویژه — نسخه اصلاح‌شده',
      en: 'Special screening — restored cut',
    },
    description: eventDescriptions.cinema,
    category: 'cinema',
    city: 'tehran',
    venueSlug: 'iran-mall-cinema',
    artistSlugs: ['niloofar-mohammadi'],
    date: '2026-12-13',
    endDate: '2026-12-16',
    duration: 112,
    ageRating: 13,
    language: {fa: 'فارسی، زیرنویس انگلیسی', en: 'Persian with English subtitles'},
    genre: {fa: 'درام', en: 'Drama'},
    image: '/images/poster-cinema-1.jpg',
    banner: '/images/hero-cinema.jpg',
    rating: 4.6,
    reviewCount: 198,
    mode: 'seated',
    status: 'on-sale',
    tiers: createTiers({
      regularPrice: 220000,
      vipPrice: 360000,
      capacities: [160, 40, 0],
      remaining: [34, 7, 0],
      regularName: {fa: 'صندلی عادی', en: 'Standard seat'},
      vipName: {fa: 'صندلی لانژ', en: 'Lounge seat'},
    }),
    showtimes: [
      showtime('lastframe-1213-1830', '2026-12-13', '18:30', 24),
      showtime('lastframe-1214-2030', '2026-12-14', '20:30', 16),
      showtime('lastframe-1215-2230', '2026-12-15', '22:30', 9),
    ],
    trending: true,
    featured: true,
    tags: {
      fa: ['سینما', 'اکران ویژه', 'تهران'],
      en: ['Cinema', 'Special screening', 'Tehran'],
    },
    organizer: {fa: 'پخش روشنا', en: 'Roshana Distribution'},
    director: {fa: 'مهسا کریمی', en: 'Mahsa Karimi'},
    gallery: ['/images/hero-cinema.jpg', '/images/poster-cinema-1.jpg'],
  },
  {
    slug: 'dry-winter',
    title: {fa: 'زمستان بی‌برف', en: 'The Snowless Winter'},
    subtitle: {
      fa: 'فیلم تحسین‌شده جشنواره — اکران عمومی',
      en: 'Festival favorite — now in cinemas',
    },
    description: eventDescriptions.cinema,
    category: 'cinema',
    city: 'tehran',
    venueSlug: 'iran-mall-cinema',
    artistSlugs: ['niloofar-mohammadi'],
    date: '2026-12-14',
    endDate: '2026-12-18',
    duration: 106,
    ageRating: 13,
    language: {fa: 'فارسی', en: 'Persian'},
    genre: {fa: 'درام / معمایی', en: 'Drama / Mystery'},
    image: '/images/poster-cinema-2.jpg',
    banner: '/images/hero-cinema.jpg',
    rating: 4.4,
    reviewCount: 143,
    mode: 'seated',
    status: 'on-sale',
    tiers: createTiers({
      regularPrice: 200000,
      vipPrice: 340000,
      capacities: [160, 40, 0],
      remaining: [51, 12, 0],
      regularName: {fa: 'صندلی عادی', en: 'Standard seat'},
      vipName: {fa: 'صندلی لانژ', en: 'Lounge seat'},
    }),
    showtimes: [
      showtime('drywinter-1214-1730', '2026-12-14', '17:30', 38),
      showtime('drywinter-1215-2000', '2026-12-15', '20:00', 33),
      showtime('drywinter-1216-2130', '2026-12-16', '21:30', 18),
    ],
    tags: {
      fa: ['سینما', 'درام', 'معمایی'],
      en: ['Cinema', 'Drama', 'Mystery'],
    },
    organizer: {fa: 'پخش روشنا', en: 'Roshana Distribution'},
    director: {fa: 'مهسا کریمی', en: 'Mahsa Karimi'},
    gallery: ['/images/hero-cinema.jpg', '/images/poster-cinema-2.jpg'],
  },
  {
    slug: 'melody-festival',
    title: {fa: 'جشنواره ملودی', en: 'Melody Festival'},
    subtitle: {
      fa: 'دو روز موسیقی مستقل در خانه هنرمندان',
      en: 'Two days of independent music at the Artists Forum',
    },
    description: {
      fa: [
        'جشنواره ملودی امسال ۱۲ گروه مستقل را در دو صحنه و یک باغ میزبان است. از فیوژن و راک تا الکترونیک تجربی.',
        'بلیت روزانه و بلیت دو روزه موجود است. برنامه اجرا در اپلیکیشن رویداد منتشر می‌شود.',
      ],
      en: [
        'This year’s Melody Festival hosts 12 independent acts across two stages and a garden — from fusion and rock to experimental electronics.',
        'Day passes and two-day passes are available. The full lineup is published in the event app.',
      ],
    },
    category: 'festival',
    city: 'tehran',
    venueSlug: 'iranian-artists-forum',
    artistSlugs: ['navan-band', 'hamim'],
    date: '2026-12-22',
    endDate: '2026-12-23',
    duration: 360,
    ageRating: 15,
    language: {fa: 'فارسی / بی‌کلام', en: 'Persian / Instrumental'},
    genre: {fa: 'موسیقی مستقل', en: 'Independent music'},
    image: '/images/poster-festival.jpg',
    banner: '/images/experience-2.jpg',
    rating: 4.7,
    reviewCount: 88,
    mode: 'general',
    status: 'on-sale',
    tiers: createTiers({
      regularPrice: 650000,
      vipPrice: 1100000,
      capacities: [700, 120, 0],
      remaining: [246, 31, 0],
      regularName: {fa: 'پاس روزانه', en: 'Day pass'},
      vipName: {fa: 'پاس دو روزه + لابی', en: 'Two-day pass + lounge'},
      general: true,
    }),
    showtimes: [
      showtime('melody-1222-1500', '2026-12-22', '15:00', 188),
      showtime('melody-1223-1500', '2026-12-23', '15:00', 89),
    ],
    featured: true,
    tags: {
      fa: ['جشنواره', 'موسیقی مستقل', 'دو روزه'],
      en: ['Festival', 'Independent music', 'Two days'],
    },
    organizer: {fa: 'خانه هنرمندان ایران', en: 'Iranian Artists Forum'},
    gallery: ['/images/experience-2.jpg', '/images/poster-festival.jpg'],
  },
  {
    slug: 'celebrity-dinner',
    title: {fa: 'شب ستاره‌ها: شام و روایت', en: 'A Night with the Stars: Dinner & Stories'},
    subtitle: {
      fa: 'تجربه محدود CIP در اسپیناس پالاس',
      en: 'A limited CIP experience at Espinas Palace',
    },
    description: {
      fa: [
        'یک شب کوچک و ویژه: شام در لابی اختصاصی، گفت‌وگوی بی‌پرده با سارا نائینی درباره سینمای ایران و یک اجرای غافلگیرکننده.',
        'ظرفیت این تجربه بسیار محدود است و ورود با نام مهمان انجام می‌شود.',
      ],
      en: [
        'An intimate evening: dinner in a private lounge, an unfiltered conversation with Sara Naeini about Iranian cinema and a surprise performance.',
        'Capacity is very limited and entry is by guest name.',
      ],
    },
    category: 'celebrity',
    city: 'tehran',
    venueSlug: 'espinas-palace',
    artistSlugs: ['sara-naeini', 'nasser-zeynali'],
    date: '2027-01-08',
    duration: 180,
    ageRating: 18,
    language: {fa: 'فارسی', en: 'Persian'},
    genre: {fa: 'تجربه ویژه', en: 'Premium experience'},
    image: '/images/hero-vip.jpg',
    banner: '/images/artist-4.jpg',
    rating: 4.9,
    reviewCount: 38,
    mode: 'general',
    status: 'on-sale',
    tiers: createTiers({
      regularPrice: 3800000,
      vipPrice: 5800000,
      capacities: [60, 20, 0],
      remaining: [12, 3, 0],
      regularName: {fa: 'میز مشترک', en: 'Shared table'},
      vipName: {fa: 'میز خصوصی', en: 'Private table'},
      general: true,
    }),
    showtimes: [showtime('celebrity-0108-1930', '2027-01-08', '19:30', 15)],
    premium: true,
    featured: true,
    tags: {
      fa: ['سلبریتی', 'شام', 'CIP'],
      en: ['Celebrity', 'Dinner', 'CIP'],
    },
    organizer: {fa: 'آریوتیک استودیو', en: 'Aryotik Studio'},
    gallery: ['/images/hero-vip.jpg', '/images/artist-4.jpg'],
  },
  {
    slug: 'nostalgia-orchestra',
    title: {fa: 'ارکستر نوستالژی', en: 'Nostalgia Orchestra'},
    subtitle: {
      fa: 'موسیقی فیلم‌های خاطره‌انگیز ایرانی',
      en: 'Iconic Iranian film music, reimagined',
    },
    description: {
      fa: [
        'یک ارکستر ۴۰ نفره، موسیقی متن فیلم‌های محبوب ایرانی را با تنظیم‌های تازه اجرا می‌کند. تصاویر آرشیوی روی پرده بزرگ پخش می‌شوند.',
      ],
      en: [
        'A 40-piece orchestra performs new arrangements of beloved Iranian film scores, accompanied by archive visuals on the big screen.',
      ],
    },
    category: 'concert',
    city: 'tehran',
    venueSlug: 'milad-hall',
    artistSlugs: ['navan-band'],
    date: '2027-01-02',
    duration: 140,
    ageRating: 7,
    language: {fa: 'بی‌کلام', en: 'Instrumental'},
    genre: {fa: 'ارکسترال', en: 'Orchestral'},
    image: '/images/poster-avan.jpg',
    banner: '/images/hero-theater.jpg',
    rating: 4.8,
    reviewCount: 51,
    mode: 'seated',
    status: 'on-sale',
    tiers: createTiers({
      regularPrice: 780000,
      vipPrice: 1250000,
      cipPrice: 1980000,
      capacities: [560, 160, 36],
      remaining: [300, 71, 12],
    }),
    showtimes: [showtime('nostalgia-0102-2000', '2027-01-02', '20:00', 383)],
    tags: {
      fa: ['ارکستر', 'موسیقی فیلم', 'تهران'],
      en: ['Orchestra', 'Film music', 'Tehran'],
    },
    organizer: {fa: 'ارکستر تهران', en: 'Tehran Orchestra'},
    gallery: ['/images/hero-theater.jpg', '/images/poster-avan.jpg'],
  },
];

export function getEvent(slug: string): EventItem | undefined {
  return events.find((event) => event.slug === slug);
}

export function getVenue(slug: string): Venue | undefined {
  return venues.find((venue) => venue.slug === slug);
}

export function getArtist(slug: string): Artist | undefined {
  return artists.find((artist) => artist.slug === slug);
}

export function getCity(key: CityKey): City {
  return cities.find((city) => city.key === key) ?? cities[0];
}

export function getCategory(slug: string): CategoryDefinition | undefined {
  return categories.find(
    (category) => category.slug === slug || category.category === slug,
  );
}

export function getEventsByCategory(category: string): EventItem[] {
  return events.filter((event) => event.category === category);
}

export function getEventsByVenue(slug: string): EventItem[] {
  return events.filter((event) => event.venueSlug === slug);
}

export function getEventsByArtist(slug: string): EventItem[] {
  return events.filter((event) => event.artistSlugs.includes(slug));
}

export function getShowtime(
  event: EventItem,
  showtimeId: string,
): Showtime | undefined {
  return event.showtimes.find((item) => item.id === showtimeId);
}

export function getLowestPrice(event: EventItem): number {
  return Math.min(...event.tiers.map((tier) => tier.price));
}

export function getHighestPrice(event: EventItem): number {
  return Math.max(...event.tiers.map((tier) => tier.price));
}

export function getUpcomingEvents(limit?: number): EventItem[] {
  const sorted = [...events].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );
  return typeof limit === 'number' ? sorted.slice(0, limit) : sorted;
}

export function getTrendingEvents(limit?: number): EventItem[] {
  const trending = events.filter((event) => event.trending);
  return typeof limit === 'number' ? trending.slice(0, limit) : trending;
}

export function getPremiumEvents(): EventItem[] {
  return events.filter((event) => event.premium);
}

export function getNowShowing(): EventItem[] {
  return events.filter((event) => event.category === 'cinema');
}

export function getUpcomingForVenue(venueSlug: string): EventItem[] {
  return events.filter((event) => event.venueSlug === venueSlug);
}

export function getUpcomingForArtist(artistSlug: string): EventItem[] {
  return events.filter((event) => event.artistSlugs.includes(artistSlug));
}

export function getRelatedEvents(event: EventItem, limit = 4): EventItem[] {
  const sameCategory = events.filter(
    (item) => item.slug !== event.slug && item.category === event.category,
  );
  const sameCity = events.filter(
    (item) => item.slug !== event.slug && item.city === event.city,
  );
  const pool = [...sameCategory, ...sameCity, ...events].filter(
    (item, index, self) =>
      item.slug !== event.slug &&
      self.findIndex((candidate) => candidate.slug === item.slug) === index,
  );
  return pool.slice(0, limit);
}

export const homeHeroSlides = [
  {
    eventSlug: 'nasser-zeynali-live',
    image: '/images/hero-concert.jpg',
    eyebrow: {fa: 'فقط دو شب در تهران', en: 'Two nights only in Tehran'},
    title: {fa: 'ناصر زینلی\nزنده روی صحنه', en: 'Nasser Zeynali\nLive on stage'},
    description: {
      fa: 'تور تازه، قطعه‌های محبوب و یک شب که تا صبح درباره‌اش حرف می‌زنید.',
      en: 'A new tour, the songs you know by heart, and a night you will talk about until morning.',
    },
    cta: {fa: 'خرید بلیت', en: 'Book tickets'},
    secondary: {fa: 'جزئیات اجرا', en: 'Event details'},
  },
  {
    eventSlug: 'masih-arash-live',
    image: '/images/experience-2.jpg',
    eyebrow: {fa: 'بازگشت به صحنه', en: 'Back on stage'},
    title: {fa: 'مسیح و آرش\nیک شب مشترک', en: 'Masih & Arash\nOne shared night'},
    description: {
      fa: 'دو نسل از صدای پاپ ایران، کنار هم در یک اجرای ویژه و محدود.',
      en: 'Two generations of Iranian pop, together for one limited special performance.',
    },
    cta: {fa: 'اطلاعات بیشتر', en: 'Learn more'},
    secondary: {fa: 'لیست انتظار', en: 'Join the waitlist'},
  },
  {
    eventSlug: 'celebrity-dinner',
    image: '/images/hero-vip.jpg',
    eyebrow: {fa: 'تجربه‌ای برای ۸۰ نفر', en: 'An experience for 80 guests'},
    title: {fa: 'شب ستاره‌ها\nشام، روایت، اجرا', en: 'A Night with the Stars\nDinner, stories, live music'},
    description: {
      fa: 'یک شب CIP در لابی اختصاصی اسپیناس پالاس؛ گفت‌وگو، شام و یک اجرای غافلگیرکننده.',
      en: 'A CIP evening in Espinas Palace’s private lounge — conversation, dinner and a surprise performance.',
    },
    cta: {fa: 'رزرو شب ویژه', en: 'Reserve this night'},
    secondary: {fa: 'جزئیات تجربه', en: 'Explore the experience'},
  },
];

export function localizeTier(tier: TicketTier, locale: Locale): string {
  return tier.name[locale];
}

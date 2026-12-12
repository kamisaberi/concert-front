import type {LocalizedText} from '@/lib/types';

export interface FaqItem {
  id: string;
  category: 'tickets' | 'payments' | 'refunds' | 'venues';
  question: LocalizedText;
  answer: LocalizedText;
}

export const faqItems: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'tickets',
    question: {
      fa: 'چطور بلیت بخرم؟',
      en: 'How do I buy a ticket?',
    },
    answer: {
      fa: 'رویداد مورد نظر را پیدا کنید، تاریخ و سانس را انتخاب کنید و روی «خرید بلیت» بزنید. صندلی یا رده بلیت خود را انتخاب کنید، اطلاعات خریدار را وارد کنید و از طریق شاپرک پرداخت کنید. بلیت الکترونیکی بلافاصله پس از تأیید پرداخت برای شما ایمیل می‌شود.',
      en: 'Find the event, choose a date and showtime, then select “Book tickets.” Pick your seats or ticket tier, enter the attendee details and pay via Shaparak. Your e-ticket is emailed as soon as payment is confirmed.',
    },
  },
  {
    id: 'faq-2',
    category: 'tickets',
    question: {
      fa: 'آیا لازم است بلیت را چاپ کنم؟',
      en: 'Do I need to print my ticket?',
    },
    answer: {
      fa: 'نه، نمایش کد QR روی موبایل کافی است. با این حال توصیه می‌کنیم نسخه PDF را روی گوشی خود ذخیره کنید تا در صورت قطع اینترنت در محل، به مشکل نخورید. برای برخی رویدادها ممکن است برگزارکننده چاپ بلیت را الزامی اعلام کند.',
      en: 'No — showing the QR code on your phone is enough. We recommend saving the PDF to your device in case mobile data is weak at the venue. For some events the organizer may require a printed ticket.',
    },
  },
  {
    id: 'faq-3',
    category: 'tickets',
    question: {
      fa: 'چند دقیقه صندلی‌ها را رزرو می‌کنید؟',
      en: 'How long are seats held?',
    },
    answer: {
      fa: 'از لحظه انتخاب صندلی، ۱۰ دقیقه فرصت دارید پرداخت را کامل کنید. اگر زمان تمام شود، صندلی‌ها آزاد می‌شوند. شمارنده روی صفحه پرداخت همیشه بر اساس زمان سرور محاسبه می‌شود.',
      en: 'You have 10 minutes from selecting your seats to complete payment. When the timer ends, seats are released. The checkout countdown is always calculated from server time, never your device clock.',
    },
  },
  {
    id: 'faq-4',
    category: 'tickets',
    question: {
      fa: 'می‌توانم بلیت را به شخص دیگری منتقل کنم؟',
      en: 'Can I transfer my ticket to someone else?',
    },
    answer: {
      fa: 'برای بیشتر رویدادها می‌توانید از صفحه «بلیت‌های من» نام مهمان را تغییر دهید. برخی رویدادها فقط با نام خریدار اولیه قابل ورود هستند. جزئیات در صفحه هر رویداد مشخص شده است.',
      en: 'For most events you can update the guest name from “My tickets.” Some events only allow entry under the original buyer’s name. Check the event details for specifics.',
    },
  },
  {
    id: 'faq-5',
    category: 'payments',
    question: {
      fa: 'چه روش‌های پرداختی پشتیبانی می‌شوند؟',
      en: 'Which payment methods are supported?',
    },
    answer: {
      fa: 'پرداخت آنلاین از طریق درگاه امن شاپرک و تمام بانک‌های عضو شتاب انجام می‌شود. اطلاعات کارت شما هرگز در آریوتیک ذخیره نمی‌شود.',
      en: 'Online payment is handled by Shaparak’s secure gateway and any Shetab member bank. Your card details are never stored by Aryotik.',
    },
  },
  {
    id: 'faq-6',
    category: 'payments',
    question: {
      fa: 'پرداخت از حساب من کسر شد اما بلیت دریافت نکردم. چه کنم؟',
      en: 'My payment was deducted but I received no ticket. What now?',
    },
    answer: {
      fa: 'ابتدا چند دقیقه صبر کنید و صفحه نتیجه پرداخت را دوباره بررسی کنید. اگر پرداخت تأیید نشد، مبلغ معمولاً طی ۳۰ دقیقه تا ۷۲ ساعت توسط بانک برمی‌گردد. با کد پیگیری تراکنش با پشتیبانی تماس بگیرید تا وضعیت را بررسی کنیم.',
      en: 'Wait a few minutes and refresh the payment result page. If the payment was not confirmed, the bank usually reverses it within 30 minutes to 72 hours. Contact support with your transaction reference so we can check the status.',
    },
  },
  {
    id: 'faq-7',
    category: 'refunds',
    question: {
      fa: 'اگر نتوانم در رویداد شرکت کنم، پول بلیت برمی‌گردد؟',
      en: 'Can I get a refund if I cannot attend?',
    },
    answer: {
      fa: 'به دلیل ماهیت بلیت‌های رویداد، خرید نهایی است و تغییر یا لغو امکان‌پذیر نیست، مگر اینکه رویداد لغو یا تاریخ آن تغییر کند. برخی برگزارکنندگان امکان انتقال بلیت را فراهم می‌کنند.',
      en: 'Because tickets are event-specific, purchases are final unless the event is cancelled or rescheduled. Some organizers allow ticket transfers.',
    },
  },
  {
    id: 'faq-8',
    category: 'refunds',
    question: {
      fa: 'اگر رویداد لغو شود، چه اتفاقی می‌افتد؟',
      en: 'What happens if an event is cancelled?',
    },
    answer: {
      fa: 'در صورت لغو رسمی، مبلغ کامل بلیت بدون کسر کارمزد به کارت اصلی پرداخت بازگردانده می‌شود. اطلاع‌رسانی از طریق پیامک و ایمیل انجام می‌شود و نیازی به درخواست شما نیست.',
      en: 'If an event is officially cancelled, the full ticket price is refunded to the original card with no fee deduction. You will be notified by SMS and email automatically.',
    },
  },
  {
    id: 'faq-9',
    category: 'venues',
    question: {
      fa: 'چه ساعتی باید در سالن باشم؟',
      en: 'When should I arrive at the venue?',
    },
    answer: {
      fa: 'توصیه می‌کنیم ۳۰ تا ۴۵ دقیقه قبل از شروع حاضر باشید تا فرصت کافی برای بررسی امنیتی و پیدا کردن صندلی داشته باشید. درهای سالن معمولاً ۴۵ دقیقه قبل باز می‌شوند.',
      en: 'We recommend arriving 30 to 45 minutes early for security checks and finding your seat. Doors typically open 45 minutes before the performance.',
    },
  },
  {
    id: 'faq-10',
    category: 'venues',
    question: {
      fa: 'ورود کودکان مجاز است؟',
      en: 'Are children allowed?',
    },
    answer: {
      fa: 'هر رویداد رده سنی خود را در صفحه جزئیات نمایش می‌دهد. برای بیشتر کنسرت‌ها حداقل سن ۱۲ سال و برای برنامه‌های کودک، حضور همراه بزرگسال الزامی است.',
      en: 'Each event lists its age rating. Most concerts are 12+, and children’s events require an accompanying adult.',
    },
  },
];

export const termsSections = [
  {
    title: {fa: '۱. پذیرش قوانین', en: '1. Acceptance of terms'},
    body: {
      fa: 'با استفاده از آریوتیک و خرید بلیت از این پلتفرم، این قوانین را می‌پذیرید. آریوتیک یک پلتفرم فروش بلیت است و مسئولیت اجرا، کیفیت و محتوای برنامه بر عهده برگزارکننده است.',
      en: 'By using Aryotik and purchasing a ticket, you accept these terms. Aryotik is a ticketing platform; responsibility for the performance, its quality and content rests with the organizer.',
    },
  },
  {
    title: {fa: '۲. حساب و اطلاعات هویتی', en: '2. Account and identity'},
    body: {
      fa: 'خرید با شماره موبایل و نام واقعی انجام می‌شود. مسئولیت صحت اطلاعات واردشده با خریدار است. استفاده از نام جعلی یا گمراه‌کننده می‌تواند منجر به لغو بلیت شود.',
      en: 'Purchases are made with a mobile number and legal name. The buyer is responsible for the accuracy of the information provided. False or misleading names may result in ticket cancellation.',
    },
  },
  {
    title: {fa: '۳. انتخاب رویداد و سانس', en: '3. Event and showtime selection'},
    body: {
      fa: 'قبل از پرداخت، شهر، تاریخ، ساعت و محل برگزاری را با دقت بررسی کنید. پس از نهایی‌شدن خرید، امکان تغییر یا جابجایی بلیت وجود ندارد.',
      en: 'Carefully review the city, date, time and venue before paying. Once a purchase is complete, tickets cannot be changed or moved.',
    },
  },
  {
    title: {fa: '۴. رزرو صندلی و محدودیت زمانی', en: '4. Seat reservation and time limits'},
    body: {
      fa: 'صندلی‌ها پس از انتخاب تا ۱۰ دقیقه رزرو می‌مانند. خروج از صفحه پرداخت یا پایان زمان باعث آزادسازی صندلی‌ها می‌شود. اولویت خرید با کسانی است که زودتر پرداخت را تکمیل کنند.',
      en: 'Selected seats are held for up to 10 minutes. Leaving checkout or letting the timer expire releases them. Priority goes to customers who complete payment first.',
    },
  },
  {
    title: {fa: '۵. پرداخت و تأیید نهایی', en: '5. Payment and final confirmation'},
    body: {
      fa: 'خرید تنها زمانی نهایی است که پرداخت از طرف شاپرک تأیید شود و صفحه تأیید آریوتیک نمایش داده شود. رسید بانکی به‌تنهایی دلیل نهایی‌شدن خرید نیست.',
      en: 'A purchase is final only when Shaparak confirms the payment and Aryotik displays the confirmation page. A bank receipt alone does not finalize the purchase.',
    },
  },
  {
    title: {fa: '۶. مالکیت و استفاده شخصی از بلیت', en: '6. Ownership and personal use'},
    body: {
      fa: 'بلیت برای استفاده شخصی خریدار و همراهان صادر می‌شود. فروش مجدد یا انتشار عمومی بلیت ممنوع است و می‌تواند منجر به باطل شدن آن شود.',
      en: 'Tickets are issued for the buyer and their guests. Resale or public distribution is prohibited and may invalidate the ticket.',
    },
  },
  {
    title: {fa: '۷. تغییر یا لغو رویداد', en: '7. Event changes and cancellations'},
    body: {
      fa: 'در صورت تغییر تاریخ یا لغو رویداد، آریوتیک اطلاع‌رسانی می‌کند و بر اساس سیاست بازگشت وجه اقدام می‌کند. مسئولیت هرگونه خسارت جانبی بر عهده برگزارکننده است.',
      en: 'If an event is rescheduled or cancelled, Aryotik will notify ticket-holders and act according to the refund policy. Responsibility for consequential losses rests with the organizer.',
    },
  },
  {
    title: {fa: '۸. قواعد ورود', en: '8. Venue rules'},
    body: {
      fa: 'ورود با خوراکی، نوشیدنی، مواد دخانی، سلاح و تجهیزات ضبط حرفه‌ای به سالن ممنوع است. رعایت قوانین سالن و شئونات عمومی الزامی است. امنیت ورود در اختیار سالن است.',
      en: 'Outside food, drinks, smoking, weapons and professional recording equipment are not permitted. Venue rules and public conduct standards must be respected. Venue security has final say on entry.',
    },
  },
  {
    title: {fa: '۹. مسئولیت و حریم خصوصی', en: '9. Liability and privacy'},
    body: {
      fa: 'آریوتیک اطلاعات شخصی شما را فقط برای ارائه خدمات بلیت و اطلاع‌رسانی استفاده می‌کند. برای جزئیات بیشتر سیاست حریم خصوصی را مطالعه کنید.',
      en: 'Aryotik uses your personal data only to deliver ticketing services and relevant updates. See the privacy policy for full details.',
    },
  },
];

export const refundSections = [
  {
    title: {fa: 'لغو توسط برگزارکننده', en: 'Cancellation by the organizer'},
    body: {
      fa: 'در صورت لغو رسمی رویداد، ۱۰۰٪ مبلغ بلیت شامل هزینه خدمات، حداکثر تا ۷۲ ساعت پس از اعلام، به کارت اصلی پرداخت بازگردانده می‌شود. مبلغ ممکن است بسته به بانک تا ۵ روز کاری در حساب شما ظاهر شود.',
      en: 'If an event is officially cancelled, 100% of the ticket price, including service fees, is returned to the original payment card within 72 hours of the announcement. Depending on the bank, it may take up to 5 business days to appear.',
    },
  },
  {
    title: {fa: 'تغییر تاریخ یا مکان', en: 'Rescheduling or venue change'},
    body: {
      fa: 'اگر تاریخ یا مکان رویداد تغییر کند، بلیت شما برای تاریخ جدید معتبر است. اگر نتوانید در تاریخ جدید شرکت کنید، می‌توانید تا ۷۲ ساعت پس از اعلام درخواست بازگشت وجه ثبت کنید.',
      en: 'If an event is rescheduled or moved, your ticket is valid for the new date. If you cannot attend, you can request a refund within 72 hours of the announcement.',
    },
  },
  {
    title: {fa: 'لغو توسط خریدار', en: 'Cancellation by the buyer'},
    body: {
      fa: 'به دلیل محدودیت ظرفیت رویدادها، بلیت‌های خریداری‌شده قابل لغو یا بازگشت نیستند. پیش از تأیید خرید، انتخاب خود را بررسی کنید. انتقال بلیت در صورتی که برگزارکننده اجازه دهد، از طریق حساب کاربری امکان‌پذیر است.',
      en: 'Because events have limited capacity, purchased tickets are non-refundable. Review your selection before confirming. If the organizer permits, tickets can be transferred through your account.',
    },
  },
  {
    title: {fa: 'پرداخت ناموفق یا کسر دوباره', en: 'Failed or duplicate payments'},
    body: {
      fa: 'اگر مبلغ از حساب شما کسر شد اما تراکنش تأیید نشد، مبلغ به‌صورت خودکار توسط بانک بازگردانده می‌شود. برای پیگیری سریع‌تر، کد پیگیری شاپرک را با پشتیبانی مطرح کنید.',
      en: 'If your card was charged but the transaction was not confirmed, the bank automatically reverses the amount. For faster follow-up, share the Shaparak reference with support.',
    },
  },
  {
    title: {fa: 'عدم ورود به دلایل شخصی', en: 'Entry refusal'},
    body: {
      fa: 'در صورت رد ورود به دلیل نقض قوانین سالن (مانند رده سنی یا همراه‌نداشتن مدارک)، بازگشت وجه انجام نمی‌شود. دلیل رده سنی در صفحه رویداد مشخص شده است.',
      en: 'If entry is refused due to venue rules (such as age restrictions or missing ID), refunds are not available. Age limits are stated on each event page.',
    },
  },
  {
    title: {fa: 'فرایند رسیدگی', en: 'How to request help'},
    body: {
      fa: 'برای هر مشکل پرداخت، با شماره سفارش و کد پیگیری شاپرک با ۰۲۱-۲۶۳۰۳۰۰۰ یا support@aryotik.com تماس بگیرید. پاسخگویی از شنبه تا چهارشنبه ۹:۳۰ تا ۱۹ و پنجشنبه تا ۱۴ است.',
      en: 'For any payment issue, contact 021-26303000 or support@aryotik.com with your order number and Shaparak reference. Support is available Saturday–Wednesday 9:30–19:00 and Thursday until 14:00.',
    },
  },
];

export const contactChannels = [
  {
    id: 'tickets',
    email: 'support@aryotik.com',
    phone: '021-26303000',
    icon: 'Ticket',
  },
  {
    id: 'partners',
    email: 'partners@aryotik.com',
    phone: '021-26303120',
    icon: 'Handshake',
  },
  {
    id: 'press',
    email: 'press@aryotik.com',
    phone: '021-26303130',
    icon: 'Megaphone',
  },
];

export const teamMembers = [
  {
    id: 'team-1',
    name: {fa: 'نیما روزبه', en: 'Nima Rouzbah'} satisfies LocalizedText,
    role: {fa: 'بنیان‌گذار و مدیرعامل', en: 'Founder & CEO'} satisfies LocalizedText,
    initials: 'NR',
    color: 'bg-rose-500',
  },
  {
    id: 'team-2',
    name: {fa: 'پریسا کیانی', en: 'Parisa Kiani'} satisfies LocalizedText,
    role: {fa: 'مدیر تجربه مشتری', en: 'Head of Customer Experience'} satisfies LocalizedText,
    initials: 'PK',
    color: 'bg-violet-500',
  },
  {
    id: 'team-3',
    name: {fa: 'امید صادقی', en: 'Omid Sadeghi'} satisfies LocalizedText,
    role: {fa: 'مدیر فنی', en: 'Head of Engineering'} satisfies LocalizedText,
    initials: 'OS',
    color: 'bg-sky-500',
  },
  {
    id: 'team-4',
    name: {fa: 'غزل نوری', en: 'Ghazal Nouri'} satisfies LocalizedText,
    role: {fa: 'مدیر همکاری‌ها', en: 'Head of Partnerships'} satisfies LocalizedText,
    initials: 'GN',
    color: 'bg-amber-500',
  },
];

export const milestoneData = [
  {
    year: '2021',
    title: {fa: 'شروع در یک اتاق کوچک', en: 'Started in a small room'},
    text: {
      fa: 'آریوتیک با سه نفر و یک ایده ساده شروع شد: خرید بلیت باید به سادگی خرید یک آهنگ باشد.',
      en: 'Aryotik began with three people and a simple idea: buying a ticket should feel as easy as buying a song.',
    },
  },
  {
    year: '2022',
    title: {fa: 'اولین فروش کامل', en: 'First sell-out'},
    text: {
      fa: 'اولین کنسرت کامل روی پلتفرم در کمتر از ۹ ساعت فروش رفت.',
      en: 'Our first full concert sold out in under 9 hours.',
    },
  },
  {
    year: '2024',
    title: {fa: 'خروج از تهران', en: 'Beyond Tehran'},
    text: {
      fa: 'به اصفهان، کیش و گرگان رسیدیم و پشتیبانی دوزبانه را راه‌اندازی کردیم.',
      en: 'We expanded to Isfahan, Kish and Gorgan and launched bilingual support.',
    },
  },
  {
    year: '2026',
    title: {fa: 'یک میلیون بلیت', en: 'One million tickets'},
    text: {
      fa: 'یک میلیون بلیت تحویل شد و بیش از ۱۸۰ برگزارکننده به جامعه ما پیوستند.',
      en: 'One million tickets delivered and more than 180 organizers joined our community.',
    },
  },
];

export const privacySections = [
  {
    title: {fa: 'چه اطلاعاتی جمع می‌کنیم', en: 'What information we collect'},
    body: {
      fa: 'برای صدور بلیت به نام، شماره موبایل، آدرس ایمیل و نام واقعی شما نیاز داریم. اطلاعات پرداخت مستقیماً در درگاه بانک وارد می‌شود و آریوتیک شماره کارت، CVV2 یا رمز دوم را ذخیره نمی‌کند. داده‌های استفاده از سایت مانند صفحات بازدیدشده و دستگاه شما برای بهبود تجربه و امنیت نگهداری می‌شود.',
      en: 'To issue personalized tickets we need your name, mobile number and email address. Payment details are entered directly on the bank gateway; Aryotik never stores card numbers, CVV2 or dynamic passwords. Usage data such as pages viewed and device type is kept to improve experience and security.',
    },
  },
  {
    title: {fa: 'چرا این اطلاعات را لازم داریم', en: 'Why we need it'},
    body: {
      fa: 'اطلاعات شما برای صدور و تحویل بلیت، تأیید پرداخت، اطلاع‌رسانی تغییرات رویداد، جلوگیری از تقلب و پاسخ به درخواست‌های پشتیبانی استفاده می‌شود. با رضایت شما، پیشنهادهای فرهنگی منتخب نیز ارسال می‌شود که هر زمان می‌توانید لغو کنید.',
      en: 'We use your information to issue and deliver tickets, confirm payments, notify you about event changes, prevent fraud and respond to support requests. With your consent we may also send curated cultural recommendations, which you can opt out of at any time.',
    },
  },
  {
    title: {fa: 'با چه کسانی به اشتراک می‌گذاریم', en: 'Who we share it with'},
    body: {
      fa: 'نام و شماره بلیت برای کنترل ورود با برگزارکننده و سالن به اشتراک گذاشته می‌شود. پردازش پرداخت توسط بانک و شاپرک انجام می‌شود و ارسال پیامک از طریق اپراتور مجاز است. ما اطلاعات شما را نمی‌فروشیم.',
      en: 'Ticket holder names and ticket numbers are shared with the organizer and venue for entry control. Payment processing is handled by the bank and Shaparak, and SMS delivery by a licensed operator. We never sell your data.',
    },
  },
  {
    title: {fa: 'مدت نگهداری و امنیت', en: 'Retention and security'},
    body: {
      fa: 'سوابق مالی خرید بر اساس الزامات حسابداری نگهداری می‌شود. داده‌های حساب پس از حذف حساب، در بازه قانونی پاک یا ناشناس می‌شوند. دسترسی کارکنان به داده‌ها محدود، ثبت‌شده و بر اساس نقش است.',
      en: 'Financial purchase records are retained as required by accounting rules. Account data is deleted or anonymized within the legal window after account deletion. Employee access is role-based, limited and audited.',
    },
  },
  {
    title: {fa: 'حقوق شما', en: 'Your rights'},
    body: {
      fa: 'می‌توانید نسخه‌ای از اطلاعات خود را دریافت کنید، آن را اصلاح کنید یا درخواست حذف بدهید. برای اعمال این حقوق با privacy@aryotik.com تماس بگیرید. به درخواست‌ها حداکثر طی ۳۰ روز پاسخ می‌دهیم.',
      en: 'You can request a copy of your data, correct it or ask for deletion. Contact privacy@aryotik.com to exercise these rights. We respond within 30 days.',
    },
  },
  {
    title: {fa: 'کوکی‌ها', en: 'Cookies'},
    body: {
      fa: 'از کوکی‌های ضروری برای ورود و سبد خرید و از کوکی‌های تحلیلی برای بهبود سایت استفاده می‌کنیم. می‌توانید کوکی‌های غیرضروری را از تنظیمات مرورگر مسدود کنید.',
      en: 'We use essential cookies for sign-in and checkout, and analytics cookies to improve the site. You can block non-essential cookies in your browser settings.',
    },
  },
];

export const guideSteps = [
  {
    title: {fa: 'رویداد را پیدا کنید', en: 'Find your event'},
    body: {
      fa: 'از کاوش، دسته‌بندی‌ها یا جستجو استفاده کنید. می‌توانید بر اساس شهر، تاریخ و قیمت فیلتر کنید. روی هر رویداد بزنید تا تاریخ‌ها، سالن و رده‌های بلیت را ببینید.',
      en: 'Use Explore, categories or search. Filter by city, date and price. Open any event to see dates, venue and ticket tiers.',
    },
    icon: 'search',
  },
  {
    title: {fa: 'سانس و صندلی را انتخاب کنید', en: 'Choose a show and seats'},
    body: {
      fa: 'تاریخ و ساعت را انتخاب کنید و روی «خرید بلیت» بزنید. روی نقشه صندلی، صندلی‌های دلخواه را انتخاب کنید یا برای رویدادهای عمومی تعداد بلیت را مشخص کنید. صندلی‌ها ۱۰ دقیقه رزرو می‌مانند.',
      en: 'Select a date and time, then choose “Book tickets.” Pick seats on the map or choose quantities for general admission. Seats are held for 10 minutes.',
    },
    icon: 'seat',
  },
  {
    title: {fa: 'اطلاعات خریدار را وارد کنید', en: 'Enter attendee details'},
    body: {
      fa: 'نام، شماره موبایل و ایمیل خود را وارد کنید. بلیت الکترونیکی و رسید پرداخت به همین ایمیل ارسال می‌شود. اگر کد تخفیف دارید، در همین مرحله اعمال کنید.',
      en: 'Enter your name, mobile number and email. Your e-ticket and receipt will be sent to this email. Apply any promo code at this step.',
    },
    icon: 'user',
  },
  {
    title: {fa: 'امن پرداخت کنید', en: 'Pay securely'},
    body: {
      fa: 'با کارت هر بانک عضو شتاب از طریق درگاه شاپرک پرداخت کنید. پس از تأیید بانک، بلیت‌ها همراه با کد QR برای شما صادر می‌شوند.',
      en: 'Pay with any Shetab member card through Shaparak. Once the bank confirms, your tickets are issued with QR codes.',
    },
    icon: 'card',
  },
  {
    title: {fa: 'دم در اسکن کنید', en: 'Scan at the gate'},
    body: {
      fa: 'کد QR روی گوشی را در ورودی نشان دهید. برای اطمینان، نسخه PDF را ذخیره کنید. هر بلیت یک کد یکتا دارد و فقط یک بار قابل استفاده است.',
      en: 'Show the QR code on your phone at the entrance. Save the PDF as backup. Each ticket has a unique code valid for one entry.',
    },
    icon: 'scan',
  },
];

export const accessibilityPoints = [
  {
    title: {fa: 'دسترسی فیزیکی', en: 'Physical access'},
    body: {
      fa: 'در صفحه هر سالن، امکانات دسترسی مانند ورودی ویلچر، سرویس بهداشتی مناسب و پارکینگ اختصاصی مشخص شده است. برای هماهنگی همراه، حداقل ۴۸ ساعت قبل با پشتیبانی تماس بگیرید.',
      en: 'Each venue page lists access features such as wheelchair entrances, accessible restrooms and designated parking. Contact support at least 48 hours ahead to arrange assistance.',
    },
  },
  {
    title: {fa: 'وب‌سایت قابل استفاده', en: 'A usable website'},
    body: {
      fa: 'آریوتیک با هدف انطباق با WCAG 2.2 سطح AA ساخته شده است: پیمایش کامل با صفحه‌کلید، برچسب‌های خوانده‌شده توسط صفحه‌خوان، تمرکز واضح و کنتراست بالا.',
      en: 'Aryotik is built toward WCAG 2.2 AA: full keyboard navigation, screen-reader labels, clear focus states and high contrast.',
    },
  },
  {
    title: {fa: 'صندلی‌های ویژه', en: 'Accessible seats'},
    body: {
      fa: 'صندلی‌های دارای دسترسی در نقشه با نشانگر آبی مشخص شده‌اند. در صورت نیاز به فضای اضافه برای ویلچر، قبل از خرید با پشتیبانی هماهنگ کنید.',
      en: 'Accessible seats are marked with a blue indicator on the map. If you need extra wheelchair space, coordinate with support before purchasing.',
    },
  },
  {
    title: {fa: 'بازخورد شما', en: 'Your feedback'},
    body: {
      fa: 'اگر در هر بخشی با مانع دسترسی روبه‌رو شدید، به accessibility@aryotik.com بنویسید. بازخورد شما در اولویت بهبود محصول قرار می‌گیرد.',
      en: 'If you encounter an accessibility barrier anywhere, email accessibility@aryotik.com. Your feedback is prioritized in our roadmap.',
    },
  },
];

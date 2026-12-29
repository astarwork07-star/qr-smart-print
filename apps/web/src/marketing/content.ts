// Website copy in English and Hindi. Rules for this file:
// - Only describe what the released product does today (no roadmap items).
// - No testimonials, customer counts or other statistics.
// Prices and limits come from @rules so they can never drift from the backend.
import { brand } from '@brand'
import { formatMoney, MAX_COPIES, MAX_PAGES, PLAN_LIMITS, PRO_PRICE_PAISE } from '@rules'
import type { Lang } from '../lib/i18n'
import type { MarketingPage, UseCaseSlug } from '../lib/routes'

export type IconName =
  | 'qr' | 'printer' | 'shield' | 'trash' | 'upi' | 'phone' | 'globe' | 'code' | 'bolt' | 'file'
  | 'layers' | 'lock' | 'check' | 'users' | 'store' | 'monitor' | 'clock' | 'book' | 'download'

export interface Item { icon: IconName; title: string; text: string }
export interface UseCase {
  slug: UseCaseSlug
  icon: IconName
  name: string
  short: string
  title: string
  intro: string
  pains: string[]
  helps: string[]
}
export interface Plan { name: string; price: string; period?: string; note?: string; features: string[]; featured?: boolean }

const monthly = formatMoney(PRO_PRICE_PAISE.monthly)
const yearly = formatMoney(PRO_PRICE_PAISE.yearly)
const proLimit = PLAN_LIMITS.pro.toLocaleString('en-IN')

const en = {
  nav: {
    features: 'Features',
    how: 'How it works',
    pricing: 'Pricing',
    docs: 'Docs',
    download: 'Download',
    menu: 'Menu',
    close: 'Close menu',
    skip: 'Skip to content',
  },
  hero: {
    eyebrow: brand.tagline as string,
    title: 'Your customers scan. You print.',
    lead: `${brand.name} gives every print shop its own QR code and customer upload page. Customers send PDF or image files from their phones; orders appear in the shopkeeper's secure browser dashboard for manual printing.`,
    primary: 'Open shop dashboard',
    secondary: 'See how it works',
    meta: 'Cloud-based · browser access · no customer account needed',
    customer: 'Customer at a shop? Scan the QR code on the counter to send your document.',
  },
  showcase: {
    eyebrow: 'The real app',
    title: 'What you and your customers actually see',
    deskAlt: `${brand.deskName} on a shop PC, showing the live print queue, monthly plan usage and the shop's QR code`,
    deskCaption: `${brand.deskName} on the shop PC: live queue, plan usage and your QR code.`,
    phoneAlt: 'The customer upload page on a phone, with name, file picker and print options',
    phoneCaption: 'What customers see after scanning: no app, no login.',
    phoneHiAlt: 'The same customer upload page in Hindi',
    phoneHiCaption: 'The customer page in Hindi.',
  },
  steps: {
    eyebrow: 'How it works',
    title: 'Three steps from upload to print',
    items: [
      { icon: 'download', title: `Create your shop dashboard`, text: 'Register in the browser, create your shop and display its unique QR code.' },
      { icon: 'phone', title: 'Customer scans and uploads', text: 'Any phone browser. They pick files and options; no app, no login.' },
      { icon: 'printer', title: 'You press Print', text: 'Review the order, download the document and print it manually using your existing printer.' },
    ] as Item[],
  },
  benefits: {
    eyebrow: 'Features',
    title: 'Built for a busy counter',
    items: [
      { icon: 'bolt', title: 'Instant queue', text: 'New customer orders appear in your browser dashboard, with optional sound alerts.' },
      { icon: 'printer', title: 'Manual printing', text: 'One click prints to your printer with the customer\'s settings. No PDF viewer, no print dialog. Auto-print is optional.' },
      { icon: 'shield', title: 'Private by design', text: 'Documents are stored in private cloud storage, accessible only to the relevant shop, and removed according to the selected 10, 30 or 60-minute retention period.' },
      { icon: 'upi', title: 'Shop-specific QR and upload link', text: 'Each shop gets its own customer upload URL and QR code, which can be copied or printed as an A4 poster.' },
      { icon: 'globe', title: 'Hindi and English', text: 'The customer page switches between Hindi and English with one tap.' },
      { icon: 'code', title: 'Open source', text: 'MIT licensed and self-hostable. Anyone can check how customers\' documents are handled.' },
    ] as Item[],
  },
  options: {
    eyebrow: 'Printing options',
    title: 'Customers choose, you see it before printing',
    items: [
      'PDF, JPG and PNG files',
      'Up to 3 source files per order, maximum 15 MB per file',
      `1 to ${MAX_COPIES} copies`,
      'Black & white or colour, with a separate colour printer if you have one',
      'Single-sided or double-sided print preference',
      'Edit the prepared PDF: rotate, reorder, crop or remove pages',
      'A4 or Legal paper',
      `Combined print-ready PDF is limited to 25 MB`,
      'Choose copies, black-and-white or colour, and paper options',
    ],
  },
  useCasesSection: { eyebrow: 'Who it is for', title: 'Made for Indian print counters', more: 'Learn more' },
  useCases: [
    {
      slug: 'xerox-shops',
      icon: 'printer',
      name: 'Xerox shops',
      short: 'Queues at college gates, courts and markets.',
      title: `${brand.name} for xerox and photocopy shops`,
      intro: 'When the counter is busy, every minute spent searching WhatsApp chats is a customer waiting. Orders appear in a shop-specific browser dashboard with the selected print options.',
      pains: [
        'Your personal WhatsApp fills up with strangers\' documents',
        'Finding, downloading and opening each file takes time',
        'Copies, colour and sides get mixed up when shouted over the counter',
      ],
      helps: [
        'One QR code on the counter instead of your phone number',
        'Every job shows copies, colour, sides, paper and page count',
        'Download the document and print manually; files expire according to the selected retention period',
      ],
    },
    {
      slug: 'csc-centres',
      icon: 'store',
      name: 'CSC centres',
      short: 'Forms, certificates and ID documents every day.',
      title: `${brand.name} for Common Service Centres`,
      intro: 'CSC operators print government forms, certificates and identity documents all day. Documents are held in private cloud storage and removed according to the selected retention period.',
      pains: [
        'Sensitive documents like Aadhaar or PAN stay on your phone and PC',
        'Customers forward files through several apps before they reach you',
        'No clear record of which job belongs to whom',
      ],
      helps: [
        'Documents go to private storage only your centre can open',
        'Document retention can be set to 10, 30 or 60 minutes',
        'Each job carries the customer\'s name, so you can call them',
      ],
    },
    {
      slug: 'cyber-cafes',
      icon: 'monitor',
      name: 'Cyber cafés',
      short: 'Walk-in printing without logging in to customer accounts.',
      title: `${brand.name} for cyber cafés`,
      intro: 'Customers upload documents from their own phones, so they do not need to sign in to personal accounts on a shared shop computer.',
      pains: [
        'Customers sign in to personal accounts on shared PCs',
        'Pen drives bring viruses and get forgotten',
        'Downloads folders fill up with other people\'s files',
      ],
      helps: [
        'Customers upload from their own phones without signing in on a shared shop computer',
        'No pen drives: just a QR code',
        'Cloud documents are removed when their retention period expires',
      ],
    },
    {
      slug: 'stationery-shops',
      icon: 'file',
      name: 'Stationery shops',
      short: 'Add printing to the counter without extra staff.',
      title: `${brand.name} for stationery shops`,
      intro: 'A printer next to the billing counter is easy money, but only if it doesn\'t slow down the shop. Customers choose supported print options before submitting their order.',
      pains: [
        'Printing interrupts billing and other customers',
        'Explaining options takes longer than printing',
        'Payments for small print jobs are fiddly',
      ],
      helps: [
        'Customers choose every option on their phone',
        'Review each order and print it manually from your existing printer',
        'Customers can follow their order status using the queue token',
      ],
    },
  ] as UseCase[],
  trust: {
    eyebrow: 'Security and privacy',
    title: 'Customers trust you with ID documents. We take that seriously.',
    items: [
      { icon: 'lock', title: 'Private storage', text: 'Documents go to a private bucket. Only the shop they were sent to can open them, through short-lived links.' },
      { icon: 'trash', title: 'Automatic deletion', text: 'Files are stored privately and automatically removed after the selected 10, 30 or 60-minute retention period.' },
      { icon: 'shield', title: 'Checked on the server', text: 'Every upload is re-checked: it must be a real PDF, within size and page limits, with rate limits against abuse.' },
      { icon: 'code', title: 'Open source', text: 'The full code is public under the MIT licence, so anyone can audit it or run their own copy.' },
    ] as Item[],
    link: 'Read the security details',
  },
  pricing: {
    eyebrow: 'Pricing',
    title: 'Subscription plans are not available yet',
    plans: [] as Plan[],
    payNote: 'Subscription plans and payment collection are deferred until the core product is stable.',
    footnote: 'No subscription or payment collection is offered in this release.',
    selfHostLink: 'Deployment guide',
    compare: 'Plan comparison',
    tableFeature: 'Feature',
    compareRows: [] as string[][],
  },
  faq: {
    eyebrow: 'FAQ',
    title: 'Questions shop owners ask',
    items: [
      ['Do customers need to install an app?', 'No. They scan your QR code and upload from their phone\'s browser.'],
      ['Do you take a commission on prints?', 'No. Customer payment collection and subscription billing are not part of the first release.'],
      ['Which printers work?', `Use the printer already connected to your shop computer. Printing is started manually from your usual PDF or image viewer.`],
      ['Is my customers\' data safe?', 'Documents are private to the receiving shop and are removed according to the selected retention period. The code is public for review.'],
      ['Does it work without internet?', 'Not yet: both the customer\'s phone and your PC need an internet connection.'],
      ['When will subscriptions be available?', `Subscription plans are deferred. The current development release does not advertise a paid plan or billing workflow.`],
      [`Is QR SMART PRINT a desktop app?`, `No. QR SMART PRINT is a cloud web app. Shopkeepers use a browser dashboard and print manually with their existing printer.`],
    ] as [string, string][],
  },
  cta: {
    title: 'Give your customers a simple way to upload print jobs',
    text: `Free to start. Create your shop dashboard, create your shop and print your poster in minutes.`,
    primary: 'Open shop dashboard',
    secondary: 'Read the docs',
  },
  footer: {
    product: 'Product',
    useCases: 'Use cases',
    resources: 'Resources',
    legal: 'Legal',
    github: 'GitHub',
    releases: 'Release notes',
    selfHost: 'Deployment guide',
    terms: 'Terms',
    privacy: 'Privacy',
    refunds: 'Refunds',
    contact: 'Contact',
    security: 'Security',
    blurb: `${brand.tagline} An open-source print counter for shops, cafés and CSC centres.`,
    copyright: `© 2026 ${brand.name} (formerly ${brand.formerName}). Open source under the MIT licence.`,
  },
  pages: {
    features: {
      title: 'Features',
      lead: 'Cloud tools for shop owners and their customers.',
      deskTitle: 'Shopkeeper browser dashboard',
      desk: [
        'Live queue with sound, and a "Done today" list',
        'One-click silent printing with the customer\'s options',
        'Optional sound alerts, order filters and sorting',
        'Edit prepared PDFs: rotate, reorder, crop or delete pages',
        'Reject with a reason the customer sees',
        'Pause uploads when you close',
        'QR code, printable A4 poster and copyable shop link',
        'Shop QR code, customer upload URL and printable A4 poster',
      ],
      portalTitle: 'Customer page (phone)',
      portal: [
        'No app, no login, no phone number',
        'PDFs and photos; photos become one PDF automatically',
        'Print options and live order status',
        'Live status: waiting, printing, printed or rejected with the reason',
        'Queue token and expiry countdown',
        'Hindi and English',
      ],
    },
    how: {
      title: 'How it works',
      lead: 'From the customer\'s phone to paper in under a minute, without anyone sharing a phone number.',
      shopTitle: 'For the shop',
      shop: [
        `Open the QR SMART PRINT website and register for a shopkeeper account.`,
        'Create an account and your shop. Your shop link is created, for example /s/your-shop.',
        'Open your shop dashboard and display or print your shop's QR poster.',
        'Keep the dashboard open to monitor incoming orders. Open or download a document and print it manually.',
      ],
      customerTitle: 'For the customer',
      customer: [
        'Scan the QR code on the counter with the phone camera.',
        'Enter a name and choose PDFs or photos.',
        'Pick copies, colour, sides, orientation and paper, and send.',
        'Save the queue token and follow the live order status page.',
      ],
      fileTitle: 'What happens to the file',
      file: [
        'It is uploaded straight to private storage through a one-time link.',
        'The upload service validates supported files and enforces file-size and order limits.',
        'Only your shop can download it, through a short-lived link, to print.',
        'The document is removed when its selected 10, 30 or 60-minute retention period expires.',
      ],
    },
    pricing: {
    eyebrow: 'कीमत',
    title: 'सब्सक्रिप्शन प्लान अभी उपलब्ध नहीं हैं',
    plans: [] as Plan[],
    payNote: 'मुख्य सेवा स्थिर होने तक सब्सक्रिप्शन प्लान और भुगतान संग्रह उपलब्ध नहीं होंगे।',
    footnote: 'इस रिलीज़ में सब्सक्रिप्शन या भुगतान संग्रह उपलब्ध नहीं है।',
    selfHostLink: 'डिप्लॉयमेंट गाइड',
    compare: 'प्लान की तुलना',
    tableFeature: 'सुविधा',
    compareRows: [] as string[][],
  },
  faq: {
    eyebrow: 'सवाल-जवाब',
    title: 'दुकानदार जो पूछते हैं',
    items: [
      ['क्या ग्राहकों को ऐप इंस्टॉल करना होगा?', 'नहीं। वे आपका QR कोड स्कैन करके फ़ोन के ब्राउज़र से अपलोड करते हैं।'],
      ['क्या आप प्रिंट पर कमीशन लेते हैं?', 'कभी नहीं। ग्राहक सीधे आपको UPI या नकद देते हैं। आप सिर्फ़ Pro चुनने पर भुगतान करते हैं।'],
      ['मैं अपने प्रिंटर से कैसे प्रिंट करूँ?', `अपने शॉप कंप्यूटर से जुड़े मौजूदा प्रिंटर का इस्तेमाल करें। डॉक्यूमेंट डाउनलोड करके अपने सामान्य PDF या इमेज व्यूअर से मैन्युअल प्रिंट करें।`],
      ['क्या ग्राहकों का डेटा सुरक्षित है?', 'डॉक्यूमेंट निजी हैं, सिर्फ़ आपकी दुकान खोल सकती है, और प्रिंट के बाद या लगभग 24 घंटे में मिट जाते हैं। कोड सबके लिए सार्वजनिक है।'],
      ['क्या यह बिना इंटरनेट चलता है?', 'अभी नहीं: ग्राहक के फ़ोन और आपके PC, दोनों पर इंटरनेट चाहिए।'],
      ['मुफ़्त सीमा पूरी होने पर क्या होता है?', `Free प्लान में महीने में ${PLAN_LIMITS.free} जॉब के बाद नए अपलोड अगले महीने या अपग्रेड तक रुक जाते हैं।`],
      [`क्या क्या QR SMART PRINT डेस्कटॉप ऐप है?`, `नहीं। QR SMART PRINT एक क्लाउड वेब ऐप है। दुकानदार ब्राउज़र डैशबोर्ड इस्तेमाल करते हैं और प्रिंटिंग अपने मौजूदा प्रिंटर से मैन्युअल करते हैं।`],
    ],
  },
  cta: {
    title: 'आज ही अपने काउंटर पर QR कोड लगाएँ',
    text: `शुरुआत मुफ़्त। अपना शॉप डैशबोर्ड बनाएँ, दुकान बनाएँ और कुछ ही मिनट में पोस्टर प्रिंट करें।`,
    primary: 'शॉप डैशबोर्ड खोलें',
    secondary: 'डॉक्स पढ़ें',
  },
  footer: {
    product: 'प्रोडक्ट',
    useCases: 'उपयोग',
    resources: 'संसाधन',
    legal: 'कानूनी',
    github: 'GitHub',
    releases: 'रिलीज़ नोट्स',
    selfHost: 'डिप्लॉयमेंट गाइड',
    terms: 'शर्तें',
    privacy: 'निजता',
    refunds: 'रिफ़ंड',
    contact: 'संपर्क',
    security: 'सुरक्षा',
    blurb: `${brand.taglineHi} दुकानों, कैफ़े और CSC केंद्रों के लिए ओपन-सोर्स प्रिंट काउंटर।`,
    copyright: `© 2026 ${brand.name} (पहले ${brand.formerName})। MIT लाइसेंस में ओपन सोर्स।`,
  },
  pages: {
    features: {
      title: 'फ़ीचर',
      lead: 'दुकानदारों और ग्राहकों के लिए क्लाउड टूल।',
      deskTitle: `${brand.deskName} (दुकान का PC)`,
      desk: ['आवाज़ के साथ लाइव कतार, और "आज पूरे" सूची', 'ऑर्डर खोलें या डाउनलोड करें और मैन्युअल प्रिंट करें', 'साउंड अलर्ट, ऑर्डर फ़िल्टर और सॉर्टिंग', 'PDF पेज घुमाएँ, क्रम बदलें, क्रॉप करें या हटाएँ', 'कारण के साथ अस्वीकार, जो ग्राहक देखता है', 'दुकान बंद होने पर अपलोड रोकें', 'QR कोड, प्रिंट होने वाला A4 पोस्टर और दुकान का लिंक', 'दुकान का QR कोड, ग्राहक अपलोड लिंक और A4 पोस्टर'],
      portalTitle: 'ग्राहक पेज (फ़ोन)',
      portal: ['कोई ऐप, लॉगिन या फ़ोन नंबर नहीं', 'PDF और फ़ोटो; फ़ोटो अपने आप एक PDF बनती हैं', 'प्रिंट विकल्प और लाइव ऑर्डर स्थिति', 'लाइव स्थिति: इंतज़ार, प्रिंट हो रहा, प्रिंट हुआ या कारण के साथ अस्वीकार', 'Queue token और समय समाप्ति काउंटडाउन', 'हिंदी और अंग्रेज़ी'],
    },
    how: {
      title: 'कैसे काम करता है',
      lead: 'ग्राहक फ़ोन से अपलोड करते हैं; दुकानदार ब्राउज़र डैशबोर्ड में ऑर्डर देखकर मैन्युअल प्रिंट करते हैं।',
      shopTitle: 'दुकान के लिए',
      shop: [`QR SMART PRINT वेबसाइट खोलें और दुकानदार अकाउंट बनाएँ।`, 'अकाउंट और दुकान बनाएँ। आपकी दुकान का लिंक बनता है, जैसे /s/your-shop।', 'शॉप डैशबोर्ड खोलें और अपना QR पोस्टर दिखाएँ या प्रिंट करें।', 'नए ऑर्डर देखने के लिए डैशबोर्ड खुला रखें। डॉक्यूमेंट खोलें या डाउनलोड करें और मैन्युअल प्रिंट करें।'],
      customerTitle: 'ग्राहक के लिए',
      customer: ['फ़ोन कैमरे से काउंटर का QR कोड स्कैन करें।', 'नाम लिखें और PDF या फ़ोटो चुनें।', 'कॉपी, रंग, साइड, दिशा और कागज़ चुनकर भेजें।', 'Queue token सेव करें और लाइव ऑर्डर स्थिति देखें।'],
      fileTitle: 'फ़ाइल के साथ क्या होता है',
      file: ['एक बार के लिंक से सीधे निजी स्टोरेज में अपलोड होती है।', 'अपलोड सेवा समर्थित फ़ाइलों की जाँच करती है और फ़ाइल आकार व ऑर्डर सीमाएँ लागू करती है।', 'सिर्फ़ आपकी दुकान कम समय के लिंक से उसे प्रिंट के लिए डाउनलोड कर सकती है।', 'डॉक्यूमेंट चुनी गई 10, 30 या 60 मिनट की अवधि पूरी होने पर हट जाता है।'],
    },
    pricing: { title: 'कीमत', lead: 'पहले मुख्य शॉप वर्कफ़्लो। सब्सक्रिप्शन प्लान बाद में आएँगे।' },
    download: {
      title: `शॉप डैशबोर्ड खोलें`,
      lead: 'Windows 10 और 11 के लिए मुफ़्त। मैन्युअल प्रिंटिंग के लिए सब कुछ शामिल।',
      button: 'शॉप डैशबोर्ड खोलें',
      reqTitle: 'ज़रूरतें',
      req: ['Windows 10 या 11 (64-बिट)', 'Windows में इंस्टॉल प्रिंटर', 'इंटरनेट कनेक्शन', 'लगभग 17 MB जगह; एडमिन अनुमति नहीं चाहिए'],
      stepsTitle: 'चार कदम में इंस्टॉल',
      steps: ['डाउनलोड किया इंस्टॉलर चलाएँ। यह सिर्फ़ आपके Windows यूज़र के लिए इंस्टॉल होता है।', 'अगर Windows "Windows protected your PC" दिखाए, तो More info, फिर Run anyway दबाएँ। इंस्टॉलर अभी कोड-साइन नहीं है।', `${brand.deskName} खोलें, अकाउंट और दुकान बनाएँ।`, 'शॉप डैशबोर्ड खोलें और अपना QR पोस्टर दिखाएँ या प्रिंट करें।'],
      upgradeTitle: `पहले से ${brand.formerName} Desk इस्तेमाल कर रहे हैं?`,
      upgrade: `नया इंस्टॉलर चलाएँ। यह ${brand.formerName} Desk की जगह ले लेता है और आपका लॉगिन व सेटिंग रखता है।`,
      otherTitle: 'दूसरे सिस्टम',
      other: 'अभी सिर्फ़ Windows ऐप प्रकाशित है। आप पूरा सिस्टम अपने सर्वर पर भी चला सकते हैं।',
      includedTitle: 'शामिल',
      included: 'मैन्युअल प्रिंटिंग के लिए SumatraPDF (GPLv3) बिना बदलाव के शामिल है। इसका लाइसेंस और सोर्स लिंक इंस्टॉल फ़ोल्डर में हैं।',
      notes: 'रिलीज़ नोट्स और सभी वर्ज़न',
    },
    security: {
      title: 'सुरक्षा और निजता',
      lead: '${brand.name} मौजूदा क्लाउड सेवा में ग्राहक डॉक्यूमेंट को कैसे संभालता है।',
      sections: [
        { title: 'डॉक्यूमेंट', points: ['डॉक्यूमेंट निजी बकेट में रखे जाते हैं। ग्राहक एक ऑर्डर में PDF, JPG और PNG की अधिकतम 3 फ़ाइलें, हर एक 15 MB तक अपलोड कर सकते हैं।', 'सिर्फ़ वही दुकान कम समय के लिंक से डाउनलोड कर सकती है जिसे भेजा गया।', 'हर ऑर्डर में 10, 30 या 60 मिनट की retention सेटिंग होती है; अवधि पूरी होने पर डॉक्यूमेंट अपने आप हटाए जाते हैं।', 'ऑर्डर की जानकारी प्लेटफ़ॉर्म के अलग डेटा-retention और cleanup नियमों के अनुसार रखी जाती है।'] },
        { title: 'पहुँच नियंत्रण', points: ['ग्राहकों की डेटाबेस तक कोई सीधी पहुँच नहीं है।', 'जॉब की स्थिति के लिए एक गुप्त कोड चाहिए जो सिर्फ़ ग्राहक के फ़ोन में है; यह कभी अनुरोधों में ब्राउज़र से बाहर नहीं जाता।', 'दुकानदार सिर्फ़ अपनी दुकान और उसके ऑर्डर देख सकते हैं।'] },
        { title: 'जाँच और सीमाएँ', points: ['हर अपलोड सर्वर पर जाँचा जाता है: असली PDF, पेज गिनती, आकार, प्रिंट विकल्प।', 'प्रति नेटवर्क और प्रति दुकान दर सीमा, और मासिक प्लान सीमा, सर्वर पर लागू।', 'सारा ट्रैफ़िक HTTPS से जाता है।'] },
        { title: 'भुगतान', points: ['पहले रिलीज़ में ग्राहक भुगतान संग्रह की सुविधा शामिल नहीं है।', 'मुख्य ऑर्डर प्रक्रिया स्थिर होने के बाद सब्सक्रिप्शन बिलिंग जोड़ी जाएगी।'] },
        { title: 'ब्राउज़र डैशबोर्ड', points: ['दुकानदार ब्राउज़र डैशबोर्ड में लॉगिन करते हैं; ग्राहक डॉक्यूमेंट निजी क्लाउड स्टोरेज में रहते हैं।', 'दुकानदार डॉक्यूमेंट डाउनलोड करते हैं और अपने मौजूदा प्रिंटर सॉफ़्टवेयर से मैन्युअल प्रिंट करते हैं।'] },
        { title: 'ओपन सोर्स', points: ['डेटाबेस नियमों सहित पूरा कोड MIT लाइसेंस में सार्वजनिक है।', 'कोई सुरक्षा समस्या मिली? सार्वजनिक पोस्ट के बजाय हमें ईमेल करें।'] },
      ],
      limitsTitle: 'QR SMART PRINT क्या नहीं करता',
      limits: 'डॉक्यूमेंट एंड-टू-एंड एन्क्रिप्टेड नहीं हैं: दुकान पढ़ने योग्य फ़ाइल प्रिंट करती है, और हमारा क्लाउड स्टोरेज उसे ऊपर बताए अनुसार मिटने तक रखता है।',
    },
    docs: {
      title: 'डॉक्यूमेंटेशन',
      lead: 'दुकानदारों, खुद होस्ट करने वालों और योगदानकर्ताओं के लिए गाइड। पूरे डॉक्स ओपन-सोर्स रिपॉज़िटरी में हैं (अंग्रेज़ी में)।',
      quickTitle: 'दुकानों के लिए जल्दी शुरुआत',
      quick: ['वेबसाइट खोलें और दुकानदार अकाउंट बनाएँ।', 'अपनी दुकान का प्रोफ़ाइल बनाएँ।', 'दुकान का QR पोस्टर दिखाएँ या प्रिंट करें।', 'ग्राहक QR स्कैन करके डॉक्यूमेंट अपलोड कर सकते हैं।'], 
      cards: [
        { icon: 'book', title: 'प्रोडक्ट गाइड', text: 'इंस्टॉल, रोज़ का उपयोग, प्लान, UPI भुगतान और ग्राहक का तरीका।', path: 'docs/02-product-guide.md' },
        { icon: 'shield', title: 'आर्किटेक्चर और सुरक्षा', text: 'सिस्टम डिज़ाइन, प्रिंट जॉब का सफ़र और सुरक्षा मॉडल।', path: 'docs/03-architecture-and-security.md' },
        { icon: 'monitor', title: 'डिप्लॉयमेंट गाइड', text: 'अपने Supabase अकाउंट पर क्लाउड सेवा चलाने की जानकारी।', path: 'docs/NETLIFY-DEPLOYMENT.md' },
        { icon: 'users', title: 'समस्या और बाज़ार', text: 'QR से डॉक्यूमेंट लेने का तरीका व्यस्त प्रिंट काउंटर की कैसे मदद करता है।', path: 'docs/01-problem-and-market.md' },
      ],
      all: 'GitHub पर सारे डॉक्स देखें',
    },
    notFound: { title: 'पेज नहीं मिला', lead: 'यह पेज मौजूद नहीं है। अगर आपने दुकान का QR कोड स्कैन किया था, तो कृपया फिर से स्कैन करें।', home: 'होम पेज पर जाएँ' },
  },
  meta: {
    home: { title: `${brand.name}: ${brand.taglineHi}`, description: 'ग्राहक दुकान का QR कोड स्कैन करके फ़ोन से डॉक्यूमेंट अपलोड करते हैं। दुकानदार ब्राउज़र डैशबोर्ड में ऑर्डर संभालते हैं।' },
    features: { title: `फ़ीचर · ${brand.name}`, description: 'दुकान-विशिष्ट QR अपलोड, ब्राउज़र ऑर्डर कतार, निजी डॉक्यूमेंट स्टोरेज, retention नियंत्रण और हिंदी/अंग्रेज़ी ग्राहक पेज।' },
    'how-it-works': { title: `कैसे काम करता है · ${brand.name}`, description: 'ब्राउज़र डैशबोर्ड में दुकान बनाएँ, QR कोड साझा करें और ग्राहक डॉक्यूमेंट प्राप्त करें।' },
    pricing: { title: `कीमत · ${brand.name}`, description: `क्लाउड आधारित शॉप ऑर्डर मैनेजमेंट, ग्राहक QR अपलोड, निजी डॉक्यूमेंट स्टोरेज और ब्राउज़र डैशबोर्ड।` },
    download: { title: 'शॉप डैशबोर्ड', description: 'दुकानदारों और ग्राहकों के लिए क्लाउड-आधारित प्रिंट ऑर्डर प्रबंधन।' },
    security: { title: `सुरक्षा और निजता · ${brand.name}`, description: 'निजी स्टोरेज, अपने आप मिटना, सर्वर पर जाँच और ओपन-सोर्स कोड।' },
    docs: { title: `डॉक्स · ${brand.name}`, description: 'प्रोडक्ट गाइड, आर्किटेक्चर, सुरक्षा मॉडल और खुद होस्ट करने के डॉक्स।' },
    notFound: { title: `पेज नहीं मिला · ${brand.name}`, description: 'यह पेज मौजूद नहीं है।' },
  },
  useCaseCta: 'शॉप डैशबोर्ड खोलें',
  useCasePains: 'आज की समस्या',
  useCaseHelps: 'QR SMART PRINT कैसे मदद करता है',
}

export const content: Record<Lang, SiteContent> = { en, hi }

export const repoDoc = (path: string) => `https://github.com/astarwork07-star/qr-smart-print/blob/qr-smart-print-dev/${path}`

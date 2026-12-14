// Content for the "Services, Prices & Areas" page (/services) and the site-wide SEO defaults.
//
// Edit prices and wording here. Everything is written as normal sentences for people first:
// Google ranks pages that answer the search, and penalises pages that repeat keywords.
// "best", "low budget", "trusted", "high quality" appear where they are true and read naturally.

export const SERVICES_PATH = '/services';

export type SeoService = {
  id: string;            // anchor on the page: /services#video-editing
  name: string;
  short: string;         // one line, used in cards and structured data
  body: string;          // the paragraph on the page
  price: string;         // "from" price shown on the page ('' = ask us)
  lowPrice?: number;     // numeric starting price for structured data (INR)
  keywords: string[];    // phrases this section answers (also used for the meta keywords list)
};

export const SEO_SERVICES: SeoService[] = [
  {
    id: 'video-editing', name: 'Video Editing',
    short: 'Reels, YouTube videos, ads, wedding and event edits with colour, captions and sound.',
    body: 'Professional video editing for Instagram reels, YouTube videos, business ads, weddings and events: clean cuts, colour correction, captions in English, Tamil or Tanglish, music and sound design. Low-budget per-video pricing with high-quality output and on-time delivery.',
    price: 'From ₹550 per video', lowPrice: 550,
    keywords: ['video editing in Thanjavur', 'video editor in Trichy', 'video editing services Coimbatore', 'best video editor Tamil Nadu', 'low budget video editing', 'reels editing service', 'YouTube video editing'],
  },
  {
    id: 'videography', name: 'Videography',
    short: 'iPhone and DSLR shoots for shops, brands, products, interviews and events.',
    body: 'On-location videography with iPhone or DSLR for shops, restaurants, clinics, products, interviews and promotional shoots. You get a planned shot list, good light and sound, and footage ready for editing.',
    price: 'iPhone shoots from ₹300 · DSLR from ₹1,900 (depends on shoot type and hours)', lowPrice: 300,
    keywords: ['videographer in Thanjavur', 'videography in Trichy', 'videographer Coimbatore', 'affordable videography', 'product shoot', 'business promo video shoot'],
  },
  {
    id: 'event-shoot', name: 'Event Shoot & Edit',
    short: 'Weddings, birthdays, engagements, functions and corporate events — shot and edited.',
    body: 'Complete event coverage for weddings, engagements, birthdays, baby showers, puberty functions, school and college events and corporate programmes, followed by a highlight film and full edit. Book online and confirm the date on WhatsApp.',
    price: 'Quoted per event — share your date and venue', lowPrice: undefined,
    keywords: ['wedding videography Thanjavur', 'event shoot Trichy', 'birthday video shoot Coimbatore', 'low budget wedding video', 'event videographer near me'],
  },
  {
    id: 'website-development', name: 'Website Development',
    short: 'Fast, modern websites with WhatsApp enquiry, admin panel and Google sign-in.',
    body: 'Modern, mobile-first websites with animations, basic SEO and Google Business Profile setup or one month of maintenance included. Choose a landing page, a landing page with WhatsApp enquiry, or a full-stack site with customer, admin and registration panels and Google sign-in. We build for clients in Tamil Nadu, Kerala and worldwide.',
    price: 'Landing page ₹2,999 · with WhatsApp enquiry ₹3,299 · full stack ₹7,999–₹9,999', lowPrice: 2999,
    keywords: ['website development Thanjavur', 'web design Trichy', 'website designer Coimbatore', 'low cost website design', 'business website Tamil Nadu', 'best web developer Thanjavur'],
  },
  {
    id: 'digital-marketing', name: 'Digital Marketing',
    short: 'Content, posting and campaigns that bring local customers to your business.',
    body: 'Digital marketing for local businesses: a monthly content plan, posting, reels, and campaigns that bring enquiries from your own area. Plans are built around your budget — message us on WhatsApp for a quote.',
    price: 'Plan on request — message us on WhatsApp',
    keywords: ['digital marketing agency Thanjavur', 'digital marketing Trichy', 'digital marketing Coimbatore', 'trusted digital marketing agency', 'social media marketing Tamil Nadu'],
  },
  {
    id: 'meta-google-ads', name: 'Meta & Google Ads',
    short: 'Facebook, Instagram and Google ads set up, run and reported in plain words.',
    body: 'Facebook and Instagram (Meta) ads and Google Ads for leads, calls and WhatsApp messages: audience and location targeting, ad creatives, budget control and simple reports.',
    price: 'Plan on request',
    keywords: ['Facebook ads Thanjavur', 'Instagram ads Trichy', 'Google Ads Coimbatore', 'Meta ads agency Tamil Nadu'],
  },
  {
    id: 'seo', name: 'SEO',
    short: 'Local SEO so customers in your town find you on Google.',
    body: 'Search engine optimisation focused on local customers: page titles and descriptions, site speed, structured data, location pages and Google Business Profile work, so your business appears when people nearby search for it.',
    price: 'Basic SEO included with every website · ongoing plans on request',
    keywords: ['SEO services Thanjavur', 'SEO expert Trichy', 'local SEO Coimbatore', 'affordable SEO Tamil Nadu'],
  },
  {
    id: 'google-business-profile', name: 'Google Business Profile',
    short: 'Set up and maintain your Google Maps listing — photos, posts and reviews.',
    body: 'Google Business Profile setup and maintenance: correct category, hours and service areas, photos, regular posts and help with replying to reviews, so you show up on Google Maps.',
    price: 'Included with websites · maintenance plans on request',
    keywords: ['Google Business Profile setup Thanjavur', 'Google Maps listing Trichy', 'GMB setup Coimbatore'],
  },
  {
    id: 'graphic-design', name: 'Graphic Design',
    short: 'Posters, social media creatives, flyers, menus and visiting cards.',
    body: 'Graphic design for posters, Instagram and Facebook creatives, offers, flyers, menus, banners and visiting cards — on-brand and ready to print or post.',
    price: 'From ₹399 per design', lowPrice: 399,
    keywords: ['graphic designer Thanjavur', 'poster design Trichy', 'social media creatives Coimbatore', 'cheap poster design'],
  },
  {
    id: 'ai-video', name: 'AI Video Creation',
    short: 'AI-generated ads, explainers and voiceover videos in English and Tamil.',
    body: 'AI video creation for ads, explainers and announcements, with natural English and Tamil voiceovers — a fast, budget-friendly way to make regular video content.',
    price: 'Under 1 minute ₹899–₹949 · longer ₹1,000–₹1,999', lowPrice: 899,
    keywords: ['AI video creation Tamil', 'AI ad video Thanjavur', 'AI voiceover video'],
  },
  {
    id: 'social-media-creatives', name: 'Social Media Creatives',
    short: 'Reels, posts and stories designed to stop the scroll.',
    body: 'Ready-to-post reels, carousel posts and stories for Instagram, Facebook and YouTube Shorts, designed around your offers and your audience.',
    price: 'Packages on request',
    keywords: ['social media creatives Thanjavur', 'Instagram reels creator Trichy', 'social media content Coimbatore'],
  },
  {
    id: 'branding', name: 'Branding & Promotional Content',
    short: 'Logos, brand look, promo videos, theatre ads and product shoots.',
    body: 'Branding and promotional content: logo and brand look, promotional videos, theatre ads, product shoots and launch content — one team from idea to delivery.',
    price: 'Quoted per project',
    keywords: ['branding agency Thanjavur', 'promo video Trichy', 'theatre ad Coimbatore', 'logo design Tamil Nadu'],
  },
];

export type SeoCity = { id: string; name: string; tamil: string; heading: string; body: string; areas: string[] };

// The three main cities, each with its own paragraph (not the same text with the city name swapped —
// Google treats copy-paste location text as spam).
export const SEO_CITIES: SeoCity[] = [
  {
    id: 'thanjavur', name: 'Thanjavur', tamil: 'தஞ்சாவூர்',
    heading: 'Video editing, videography & websites in Thanjavur',
    body: 'Thanjavur is home base. We shoot and edit for shops, clinics, restaurants, schools and families across the town — from the Big Temple area and Medical College Road to New Bus Stand — and across the district in Kumbakonam, Pattukkottai, Orathanadu, Thiruvaiyaru and Papanasam. Local businesses also get websites with Google Business Profile setup, so customers nearby find them on Google Maps.',
    areas: ['Kumbakonam', 'Pattukkottai', 'Orathanadu', 'Thiruvaiyaru', 'Papanasam', 'Vallam', 'Budalur', 'Peravurani'],
  },
  {
    id: 'trichy', name: 'Trichy (Tiruchirappalli)', tamil: 'திருச்சி',
    heading: 'Video editing, event shoots & digital marketing in Trichy',
    body: 'In Trichy we work with businesses and families in Srirangam, Thillai Nagar, Cantonment, Woraiyur, KK Nagar and Thiruverumbur, and around Lalgudi, Manapparai, Musiri and Thuraiyur. For Trichy clients we offer wedding and function videography, reels for shops and showrooms, low-budget business websites, and Meta ads that bring WhatsApp enquiries from Trichy customers.',
    areas: ['Srirangam', 'Lalgudi', 'Manapparai', 'Musiri', 'Thuraiyur', 'Thiruverumbur'],
  },
  {
    id: 'coimbatore', name: 'Coimbatore', tamil: 'கோயம்புத்தூர்',
    heading: 'Website design, ads & video production in Coimbatore',
    body: 'Coimbatore businesses — from RS Puram, Gandhipuram, Peelamedu, Saibaba Colony and Saravanampatti to Pollachi and Mettupalayam — use us for product and promo videos, full-stack websites with admin panels, Google Ads and social media content. Shoots come with a clear quote up front, and editing, design and websites are delivered online.',
    areas: ['Pollachi', 'Mettupalayam', 'Saravanampatti', 'Sulur', 'Annur', 'Valparai'],
  },
];

/** Other cities with regular clients — a sentence each, no separate sections. */
export const SEO_MORE_CITIES = ['Madurai', 'Tiruppur', 'Chennai', 'Salem', 'Erode', 'Karur', 'Pudukkottai', 'Thiruvarur', 'Nagapattinam', 'Ariyalur', 'Perambalur', 'Dindigul'];

export const TN_DISTRICTS = [
  'Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore', 'Dharmapuri', 'Dindigul', 'Erode', 'Kallakurichi', 'Kanchipuram',
  'Kanyakumari', 'Karur', 'Krishnagiri', 'Madurai', 'Mayiladuthurai', 'Nagapattinam', 'Namakkal', 'Nilgiris', 'Perambalur', 'Pudukkottai',
  'Ramanathapuram', 'Ranipet', 'Salem', 'Sivaganga', 'Tenkasi', 'Thanjavur', 'Theni', 'Thoothukudi', 'Tiruchirappalli', 'Tirunelveli',
  'Tirupathur', 'Tiruppur', 'Tiruvallur', 'Tiruvannamalai', 'Tiruvarur', 'Vellore', 'Viluppuram', 'Virudhunagar',
];
export const KERALA_DISTRICTS = [
  'Alappuzha', 'Ernakulam', 'Idukki', 'Kannur', 'Kasaragod', 'Kollam', 'Kottayam', 'Kozhikode', 'Malappuram', 'Palakkad',
  'Pathanamthitta', 'Thiruvananthapuram', 'Thrissur', 'Wayanad',
];

export const SEO_FAQS: { question: string; answer: string }[] = [
  { question: 'Which areas do you serve?', answer: 'We are based in Thanjavur and work across all 38 districts of Tamil Nadu and all 14 districts of Kerala, mainly Thanjavur, Trichy and Coimbatore. Editing, design, websites and marketing are delivered online, so we also work with clients across India and abroad.' },
  { question: 'How much does video editing cost?', answer: 'Video editing starts from ₹550 per video and depends on length, style and turnaround. Send us your footage details on WhatsApp for an exact price.' },
  { question: 'How much does a business website cost?', answer: 'A landing page is ₹2,999, a landing page with WhatsApp enquiry is ₹3,299, and a full-stack website with customer, admin and registration panels and Google sign-in is ₹7,999–₹9,999. Every website includes a modern design, animations, basic SEO and Google Business Profile setup or one month of maintenance.' },
  { question: 'Do you shoot weddings and events outside Thanjavur?', answer: 'Yes. We cover weddings, birthdays, engagements and corporate events in Trichy, Coimbatore and other districts. Share your date and venue and we will send a clear quote before you book.' },
  { question: 'Are you good for low-budget projects?', answer: 'Yes. Our aim is low price, high quality and on-time delivery, with clear starting prices for editing, design, AI videos and websites and plans built around your budget.' },
  { question: 'How fast is delivery?', answer: 'The delivery date is agreed when you book, and timely delivery is one of our three promises, along with low price and high quality.' },
];

/** Search phrases the site should rank for. Used for the meta keywords tag (Bing reads it; Google ignores it) and as a checklist. */
export const RECOMMENDED_KEYWORDS: string[] = Array.from(new Set([
  'Medwin Montage',
  'best video editing in Thanjavur', 'best videographer in Thanjavur', 'video editing Trichy', 'video editing Coimbatore',
  'low budget video editing Tamil Nadu', 'affordable videography Thanjavur', 'high quality video editing', 'trusted digital marketing agency Thanjavur',
  'website development Thanjavur', 'website design Trichy', 'web design Coimbatore', 'low cost website Tamil Nadu',
  'wedding videography Thanjavur', 'event shoot Trichy', 'event videographer Coimbatore',
  'digital marketing Thanjavur', 'digital marketing Trichy', 'digital marketing Coimbatore',
  'SEO services Thanjavur', 'Google Business Profile setup', 'Meta ads Tamil Nadu', 'Google Ads Thanjavur',
  'graphic design Thanjavur', 'AI video creation Tamil', 'social media creatives Tamil Nadu', 'reels editing Tamil Nadu',
  'video editing Kerala', 'website development Kerala',
  'தஞ்சாவூர் வீடியோ எடிட்டிங்', 'திருச்சி வீடியோகிராபி', 'கோயம்புத்தூர் வெப்சைட் டிசைன்',
]));

/** Built-in values used where Admin → SEO Settings is left empty. */
export const SEO_DEFAULTS = {
  seoTitle: 'Video Editing, Videography & Websites in Thanjavur, Trichy, Coimbatore | Medwin Montage',
  metaDescription: 'Affordable, high-quality video editing, videography, websites and digital marketing in Thanjavur, Trichy & Coimbatore. Trusted across Tamil Nadu & Kerala.',
  city: 'Thanjavur',
  state: 'Tamil Nadu',
  serviceAreas: ['Trichy', 'Coimbatore', 'Madurai', 'Tiruppur', 'Kumbakonam'],
  priceRange: '₹300 – ₹9,999',
};

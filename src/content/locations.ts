import type { Faq } from './services';
// The words on /locations and /locations/<slug>. We have one base, Thanjavur. Every other page
// says so plainly: a page must never suggest an office that does not exist.
export type LocationPage = {
  slug: string; name: string; type: 'City' | 'State' | 'Country' | 'Place';
  title: string; description: string; h1: string; intro: string[];
  work: { service: string; text: string }[]; // service slug + why it fits this place
  how: { name: string; text: string }[];
  nearby?: string[]; faqs: Faq[]; place: string; keywords: string[];
};

export const LOCATIONS: LocationPage[] = [
  {
    slug: 'thanjavur', name: 'Thanjavur', type: 'City', place: 'Thanjavur',
    title: 'Video, Design & Digital Marketing in Thanjavur',
    description: 'Medwin Montage is based in Thanjavur. Video shoots, editing, posters, websites, SEO and social media for shops, clinics, schools, hotels and families in the delta.',
    h1: 'Creative and digital services in Thanjavur, our home town',
    intro: [
      'This is where Medwin Montage began and where the team works. If your shop is near the Big Temple, the Old Bus Stand or on Medical College Road, we can come and look at the space before we plan a shoot.',
      'Thanjavur has its own rhythm: Pongal and the Sadhaya Vizha, muhurtham dates, tourist months, school admissions. We plan content around the dates your customers care about.',
    ],
    work: [
      { service: 'event-coverage', text: 'Weddings, receptions and family functions in mandapams across the city and nearby villages.' },
      { service: 'videography', text: 'Shoots for Tanjore painting, bronze and art plate makers, jewellers, sweet shops and hotels.' },
      { service: 'social-media-management', text: 'Monthly reels and posts for restaurants, clinics and showrooms.' },
      { service: 'website-development', text: 'Websites for schools, hospitals, travel operators and handicraft sellers who want orders from outside the city.' },
    ],
    how: [
      { name: 'We can meet in person', text: 'A short visit to your place often answers more than a long call.' },
      { name: 'Shoots are easy to arrange', text: 'No long travel, so more of the budget goes into the video.' },
      { name: 'We know the area', text: 'Light, traffic, crowd and temple timings are part of planning a shoot here.' },
    ],
    nearby: ['Kumbakonam', 'Papanasam', 'Thiruvaiyaru', 'Vallam', 'Orathanadu', 'Pattukkottai', 'Mannargudi', 'Thiruvarur'],
    faqs: [
      { q: 'Where is Medwin Montage in Thanjavur?', a: 'We are a freelance team based in Thanjavur. Call or message first and we will come to you or fix a place to meet.' },
      { q: 'Do you cover Kumbakonam and Pattukkottai?', a: 'Yes, these are regular distances for us. Tell us the venue and date and we will confirm.' },
      { q: 'Can you film near the Big Temple?', a: 'Filming inside protected monuments needs permission from the authorities. We can shoot in permitted areas around it and will tell you what a location needs.' },
    ],
    keywords: ['video editor in Thanjavur', 'videographer Thanjavur', 'digital marketing agency Thanjavur', 'website design Thanjavur', 'Tanjore wedding videographer', 'Kumbakonam videographer'],
  },
  {
    slug: 'trichy', name: 'Trichy', type: 'City', place: 'Tiruchirappalli',
    title: 'Video & Digital Marketing Services in Trichy',
    description: 'Video shoots, event coverage, websites, SEO and social media for businesses in Tiruchirappalli, from a freelance team about an hour away in Thanjavur.',
    h1: 'Video, websites and marketing for Trichy businesses',
    intro: [
      'Trichy is roughly an hour from our base in Thanjavur, close enough for a shoot in the morning and an edit the same week.',
      'It is a city of colleges, hospitals, fabrication units and busy shopping streets around Chathiram and Thillai Nagar. Each needs something different: admissions films, doctor introductions, factory walkthroughs, festival offers.',
    ],
    work: [
      { service: 'videography', text: 'Factory, showroom and hospital shoots planned to avoid your busy hours.' },
      { service: 'ads-management', text: 'Admissions and offer campaigns aimed at Trichy and the towns that travel in to shop there.' },
      { service: 'event-coverage', text: 'Weddings, college culturals and inaugurations in the city and Srirangam.' },
      { service: 'seo', text: 'Help clinics, coaching centres and dealers get found on Google Maps.' },
    ],
    how: [
      { name: 'One planned visit', text: 'We finish the shot list by phone first, so the shoot day is not spent deciding.' },
      { name: 'Travel is in the quote', text: 'You see it before you say yes.' },
      { name: 'Everything else is online', text: 'Edits, designs and approvals are shared on WhatsApp and Drive.' },
    ],
    nearby: ['Srirangam', 'Thiruverumbur', 'Lalgudi', 'Manapparai', 'Pudukkottai', 'Karur', 'Perambalur'],
    faqs: [
      { q: 'Do you have an office in Trichy?', a: 'No. We are based in Thanjavur and travel to Trichy for shoots and meetings.' },
      { q: 'Can you shoot in Srirangam?', a: 'Yes, for homes, mandapams and businesses. Temple premises have their own filming rules, so permission must be arranged first.' },
      { q: 'How soon can you come?', a: 'It depends on the calendar. Send the date you want and a second choice, and we will confirm by phone.' },
    ],
    keywords: ['videographer in Trichy', 'digital marketing Trichy', 'website design Tiruchirappalli', 'video editing Trichy', 'wedding videographer Srirangam'],
  },
  {
    slug: 'coimbatore', name: 'Coimbatore', type: 'City', place: 'Coimbatore',
    title: 'Video Editing, Websites & Ads for Coimbatore',
    description: 'Remote video editing, product videos, websites, SEO and ads for Coimbatore manufacturers, clinics, colleges and stores, with shoots by appointment.',
    h1: 'Digital work for Coimbatore’s makers and shops',
    intro: [
      'Coimbatore builds things: pumps, motors, machine parts, textiles, wet grinders. Good products often sit behind a poor website and a few phone photos, and buyers in other states never see how well they are made.',
      'Most of our Coimbatore work can be done online. You send footage, photos and product details, and we send back videos, catalogues and web pages. Larger shoots are planned as a visit from Thanjavur.',
    ],
    work: [
      { service: 'website-development', text: 'Product catalogues and enquiry sites for manufacturers and dealers.' },
      { service: 'video-editing', text: 'Factory, demo and training footage turned into clear product videos.' },
      { service: 'seo', text: 'Pages that buyers find when they search for a part, not only for your company name.' },
      { service: 'ads-management', text: 'Lead campaigns for colleges, hospitals, builders and showrooms.' },
    ],
    how: [
      { name: 'Online first', text: 'Calls, files and approvals happen remotely, which keeps the price down.' },
      { name: 'Shoots by appointment', text: 'We group a day of filming so the travel is worth it.' },
      { name: 'Your team can film too', text: 'We send a simple shot list and your staff record on a phone.' },
    ],
    nearby: ['Pollachi', 'Mettupalayam', 'Sulur', 'Annur', 'Palladam'],
    faqs: [
      { q: 'Can you make a product video without visiting?', a: 'Yes, if you can record the product on a phone in good light. We send a shot list and edit what you send.' },
      { q: 'Do you make English and Hindi versions?', a: 'We can edit versions in different languages. Please have someone on your side check technical words before it is published.' },
      { q: 'Is there a Coimbatore office?', a: 'No, our base is Thanjavur. We work with Coimbatore clients online and travel for booked shoots.' },
    ],
    keywords: ['video editing Coimbatore', 'product video Coimbatore', 'website design Coimbatore', 'SEO services Coimbatore', 'industrial video Tamil Nadu'],
  },
  {
    slug: 'madurai', name: 'Madurai', type: 'City', place: 'Madurai',
    title: 'Event Videos & Social Media in Madurai',
    description: 'Wedding and event videos, food reels, posters and social media management for Madurai families, restaurants and stores, from a Thanjavur-based team.',
    h1: 'Reels, event films and design for Madurai',
    intro: [
      'Madurai does not do small celebrations. Big weddings, temple festivals, late-night food streets and textile shopping all give a camera plenty to work with.',
      'We take event bookings in Madurai when the date allows and handle editing, design and social media from Thanjavur throughout the year.',
    ],
    work: [
      { service: 'event-coverage', text: 'Weddings, ear-piercing functions and receptions, with a highlight film for the family.' },
      { service: 'social-media-management', text: 'Food reels and offer posts for restaurants, parotta shops and sweet stalls.' },
      { service: 'graphic-design', text: 'Festival offers, shop banners and invitations in Tamil and English.' },
      { service: 'video-editing', text: 'If you already have a photographer, send us the raw files for editing only.' },
    ],
    how: [
      { name: 'Book events early', text: 'Popular muhurtham dates fill first, and we need time to plan travel.' },
      { name: 'Editing only is fine', text: 'Local studios and photographers can send us their footage.' },
      { name: 'Tamil done properly', text: 'Titles and captions are checked for spelling before delivery.' },
    ],
    nearby: ['Dindigul', 'Theni', 'Sivaganga', 'Virudhunagar', 'Karaikudi', 'Melur'],
    faqs: [
      { q: 'Can you cover a two-day wedding in Madurai?', a: 'Yes, subject to dates. Travel and stay for the team are included in the quote so you can see the full cost.' },
      { q: 'I have a photographer. Can you only edit?', a: 'Yes. Share the original files by Drive and tell us the length you want.' },
      { q: 'Do you make reels for food shops?', a: 'Yes. Food looks best filmed fresh, so we plan the shoot around the kitchen’s quieter hour.' },
    ],
    keywords: ['wedding videographer Madurai', 'video editor Madurai', 'food reels Madurai', 'social media management Madurai', 'poster design Madurai'],
  },
  {
    slug: 'tiruppur', name: 'Tiruppur', type: 'City', place: 'Tiruppur',
    title: 'Garment Videos, Catalogues & Websites, Tiruppur',
    description: 'Product videos, model reels, catalogues and export-ready websites for Tiruppur knitwear makers and garment brands. Online work, with shoots by appointment.',
    h1: 'Show Tiruppur’s garments the way buyers want to see them',
    intro: [
      'Buyers want to see fabric move. They want the stitch, the stretch, the fall and the colour, and they want to see it before they ask for a sample.',
      'We help knitwear units, exporters and new clothing brands with product reels, catalogues and websites that work for a buyer in Bengaluru or in Berlin.',
    ],
    work: [
      { service: 'videography', text: 'Fabric, stitching and packing shots that show how the garment is made.' },
      { service: 'website-development', text: 'Catalogue and enquiry sites for exporters, and online shops for brands.' },
      { service: 'ai-video', text: 'Quick colour and offer videos made from your real garment photos.' },
      { service: 'branding', text: 'Labels, tags, packaging and a logo for a brand of your own.' },
    ],
    how: [
      { name: 'Send samples or photos', text: 'Many jobs can be done from good photos or samples sent to Thanjavur.' },
      { name: 'Batches cost less', text: 'Shooting a full collection in one day is cheaper per style.' },
      { name: 'Sized for every channel', text: 'One shoot gives you reels, catalogue images and marketplace pictures.' },
    ],
    nearby: ['Avinashi', 'Kangeyam', 'Dharapuram', 'Udumalpet', 'Erode'],
    faqs: [
      { q: 'Can you arrange models?', a: 'Tell us the look you need when you ask for a quote. Model fees are listed separately, and every model must agree in writing to how the pictures are used.' },
      { q: 'Can the website take export enquiries?', a: 'Yes. An enquiry form can ask for quantity, country and product, and send it to your email.' },
      { q: 'Do you photograph garments without models?', a: 'Yes, flat or on a mannequin, which suits catalogues and marketplaces.' },
    ],
    keywords: ['garment product video Tiruppur', 'knitwear website', 'fashion catalogue Tiruppur', 'clothing brand logo', 'textile exporter website'],
  },
  {
    slug: 'tamil-nadu', name: 'Tamil Nadu', type: 'State', place: 'Tamil Nadu',
    title: 'Video, Design & Websites Across Tamil Nadu',
    description: 'Video shoots, editing, design, websites, SEO and social media for all 38 districts of Tamil Nadu. Find your district and see how we work there.',
    h1: 'All 38 districts of Tamil Nadu, from one team in Thanjavur',
    intro: [
      'Find your district below. Districts near Thanjavur can usually have a same-day shoot. For the rest we plan the visit in advance, and everything done on a computer needs no visit at all.',
      'We write and design in Tamil and English, so a flex banner in Sivakasi and a website in Chennai get the same care.',
    ],
    work: [
      { service: 'event-coverage', text: 'Weddings, school days and inaugurations, booked by date and district.' },
      { service: 'video-editing', text: 'Send footage from any town and receive the finished video online.' },
      { service: 'graphic-design', text: 'Tamil and English posters, banners and invitations, ready for your local printer.' },
      { service: 'website-development', text: 'Business websites built and handed over online, wherever your shop is.' },
    ],
    how: [
      { name: 'Near Thanjavur', text: 'Same-day shoots are usually possible in the delta and central districts.' },
      { name: 'Further away', text: 'We fix the date first and include travel in the quote.' },
      { name: 'Online work', text: 'Editing, design, websites, SEO and ads run on WhatsApp, calls and Drive.' },
    ],
    faqs: [
      { q: 'Is there an office in my district?', a: 'No. Our only base is Thanjavur. We travel for booked shoots and do the rest online.' },
      { q: 'How is travel charged?', a: 'It depends on distance, the number of people and whether an overnight stay is needed. You see it in the quote before you agree.' },
      { q: 'Can you work with a photographer from my town?', a: 'Yes. They can film and we can edit, which often saves the cost of travel.' },
    ],
    keywords: ['video editing Tamil Nadu', 'videographer Tamil Nadu districts', 'website design Tamil Nadu', 'digital marketing Tamil Nadu', 'Tamil poster design'],
  },
  {
    slug: 'kerala', name: 'Kerala', type: 'State', place: 'Kerala',
    title: 'Video Editing, Websites & Marketing for Kerala',
    description: 'Online video editing, websites, SEO and social media for resorts, clinics, homestays, shops and creators across Kerala, from a team in neighbouring Tamil Nadu.',
    h1: 'Editing, websites and marketing for Kerala businesses',
    intro: [
      'Kerala already looks good on camera. What homestays, Ayurveda centres, cafés and creators usually need is someone to edit regularly, keep the page active and build a website that takes bookings.',
      'We work with Kerala clients online from Tamil Nadu. For Malayalam videos, you give us the script or captions and check the final words, and we handle the edit.',
    ],
    work: [
      { service: 'video-editing', text: 'Travel, food and wedding footage from Kochi to Kasaragod, edited remotely.' },
      { service: 'website-development', text: 'Booking and enquiry sites for resorts, homestays, houseboats and clinics.' },
      { service: 'seo', text: 'Help travellers find you directly instead of only through booking sites.' },
      { service: 'social-media-management', text: 'A steady monthly calendar through monsoon, Onam and the winter season.' },
    ],
    how: [
      { name: 'Fully online', text: 'You film or already have footage, and we do the rest.' },
      { name: 'Your language, your check', text: 'We work in Tamil and English. Malayalam text comes from you and is approved by you.' },
      { name: 'Shoots on request', text: 'Ask us early for a location shoot in Kerala and we will quote with travel.' },
    ],
    nearby: ['Kochi', 'Thiruvananthapuram', 'Kozhikode', 'Thrissur', 'Palakkad', 'Munnar', 'Alappuzha', 'Kollam'],
    faqs: [
      { q: 'Do you edit Malayalam videos?', a: 'Yes, when you provide the script or captions in Malayalam and someone on your side approves the final text.' },
      { q: 'Can you build a booking website for my homestay?', a: 'Yes. It can take enquiries by form and WhatsApp, or connect to a payment service if you want advance payment.' },
      { q: 'How do we stay in touch?', a: 'One WhatsApp group for your project, plus calls when something is easier to say than type.' },
    ],
    keywords: ['video editor Kerala', 'website design Kochi', 'homestay website', 'resort video editing', 'digital marketing Kerala', 'Malayalam reels editing'],
  },
  {
    slug: 'india', name: 'All India', type: 'Country', place: 'India',
    title: 'Freelance Video Editing & Websites Across India',
    description: 'Hire a freelance team for video editing, design, websites, SEO and ads anywhere in India. Work online, pay by UPI or bank transfer, get a clear quote first.',
    h1: 'A creative team for businesses anywhere in India',
    intro: [
      'Editing, design, websites, SEO and ads do not need us in the same city. If you are in Chennai, Bengaluru, Hyderabad, Mumbai or a town nobody has built a website in yet, the process is the same.',
      'Being based in Thanjavur, and not a metro, helps us keep prices friendly. You still get a proper brief, a written quote and an agreed delivery date.',
    ],
    work: [
      { service: 'video-editing', text: 'For creators, coaches, studios and brands with regular content.' },
      { service: 'website-development', text: 'Business sites, shops and booking pages, built and handed over online.' },
      { service: 'ads-management', text: 'Campaigns set to your city, state or the whole country.' },
      { service: 'ai-video', text: 'Promos and explainers when a shoot is not possible.' },
    ],
    how: [
      { name: 'Tell us the job', text: 'Use the booking form, or send a WhatsApp voice note if that is easier.' },
      { name: 'Get a written quote', text: 'What is included, the price and the delivery date, before any work.' },
      { name: 'Review and approve', text: 'You see a draft, ask for changes and receive the final files.' },
    ],
    faqs: [
      { q: 'How do I pay?', a: 'Payment details and the advance, if any, are written in your quote. Please confirm them on our official number before you transfer money.' },
      { q: 'Which languages do you work in?', a: 'Tamil and English. For Hindi and other languages, you provide or approve the text and we edit the video.' },
      { q: 'Can you travel for a shoot in another state?', a: 'Sometimes, for larger projects booked early. For most clients it is cheaper to film locally and let us edit.' },
    ],
    keywords: ['freelance video editor India', 'website developer India', 'affordable video editing India', 'remote creative agency India', 'digital marketing freelancer India'],
  },
  {
    slug: 'worldwide', name: 'Worldwide', type: 'Place', place: 'Outside India',
    title: 'Remote Video Editing & Web Development Worldwide',
    description: 'Remote video editing, website development, design and AI video for clients outside India. English communication, clear quotes and an agreed delivery date.',
    h1: 'Remote editing, design and web development, worldwide',
    intro: [
      'If your work can be sent as a file or a link, we can do it from here. We edit videos, build websites, design brands and make AI videos for clients in other countries.',
      'India Standard Time is UTC+5:30. For Europe and the Gulf our working day overlaps with yours. For the Americas, work can move forward while you sleep and be waiting in the morning.',
    ],
    work: [
      { service: 'video-editing', text: 'Podcasts, YouTube channels, shorts and course videos, edited every week.' },
      { service: 'website-development', text: 'Fast, mobile-first websites with an admin panel you control.' },
      { service: 'branding', text: 'Logos, colours and guidelines for new companies.' },
      { service: 'ai-video', text: 'Explainers and promos with AI presenters and voiceover.' },
    ],
    how: [
      { name: 'Written in English', text: 'Brief, scope and feedback stay in writing, so nothing is lost between time zones.' },
      { name: 'One small job first', text: 'Try a single video or page before agreeing to monthly work.' },
      { name: 'You own the result', text: 'Final files, website and accounts are handed over to you when the work is paid for.' },
    ],
    faqs: [
      { q: 'How do international payments work?', a: 'We agree the currency and payment method in the quote, before starting.' },
      { q: 'What about time zones?', a: 'Tell us your city and we will suggest a call time. Most projects need one call at the start and written updates after that.' },
      { q: 'Can we sign an agreement?', a: 'Yes. Send your contract or NDA and we will read it before work begins.' },
    ],
    keywords: ['remote video editor', 'hire video editor India', 'outsource website development India', 'YouTube editor for hire', 'offshore creative team'],
  },
];
export const locationBySlug = (slug: string) => LOCATIONS.find((l) => l.slug === slug);

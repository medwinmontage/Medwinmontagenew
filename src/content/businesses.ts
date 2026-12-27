// Kinds of business and creator, in groups, for the finder on /industries.
// `page` is the written page that fits the group best; `services` are the ones it usually starts with.
export type BusinessGroup = { name: string; help: string; page?: string; services: string[]; types: string[] };

export const BUSINESS_GROUPS: BusinessGroup[] = [
  { name: 'Creators and media', help: 'Regular editing, thumbnails and a page that sends viewers to your work.', page: 'content-creators', services: ['video-editing', 'graphic-design', 'ai-video'],
    types: ['Content creators', 'YouTubers', 'Instagram influencers', 'Podcasters', 'Vloggers', 'Gaming streamers', 'Musicians and bands', 'Short film makers', 'Photographers', 'Authors and speakers', 'News and local media pages', 'Meme and fan pages'] },
  { name: 'Food and drink', help: 'Food reels, menus and an easy-to-find Google Maps listing.', page: 'restaurants-and-cafes', services: ['videography', 'social-media-management', 'graphic-design'],
    types: ['Restaurants', 'Cafés and tea shops', 'Biryani shops', 'Bakeries and cake makers', 'Sweet shops', 'Juice and ice cream shops', 'Caterers', 'Cloud kitchens', 'Food trucks', 'Packaged food brands', 'Masala and pickle makers', 'Supermarkets and groceries'] },
  { name: 'Health and care', help: 'Doctor introductions, clear explainers and appointment pages.', page: 'clinics-and-hospitals', services: ['website-development', 'seo', 'videography'],
    types: ['Hospitals', 'Dental clinics', 'Eye clinics', 'Skin clinics', 'Physiotherapy centres', 'Siddha and Ayurveda centres', 'Diagnostic labs and scan centres', 'Pharmacies', 'Veterinary clinics', 'Elder care homes', 'Opticians', 'Counselling centres'] },
  { name: 'Education and academies', help: 'Admissions films, class reels and enquiry pages.', page: 'academies', services: ['videography', 'website-development', 'ads-management'],
    types: ['Schools', 'Colleges', 'Coaching and tuition centres', 'NEET and JEE academies', 'TNPSC and bank exam academies', 'Computer training centres', 'Spoken English classes', 'Dance academies', 'Music academies', 'Sports academies', 'Driving schools', 'Playschools and day care', 'Online course creators', 'Libraries and study halls'] },
  { name: 'Shopping and retail', help: 'Offer posters, product reels and an online catalogue.', page: 'textile-and-fashion', services: ['graphic-design', 'social-media-management', 'website-development'],
    types: ['Textile showrooms', 'Boutiques and tailoring', 'Jewellery shops', 'Mobile phone shops', 'Electronics and appliances', 'Furniture shops', 'Home décor', 'Footwear shops', 'Gift and toy shops', 'Book and stationery shops', 'Pet shops', 'Flower shops', 'Online sellers and D2C brands'] },
  { name: 'Beauty and wellness', help: 'Transformation reels, price lists and booking pages.', page: 'salons-and-beauty', services: ['social-media-management', 'video-editing', 'graphic-design'],
    types: ['Salons', 'Beauty parlours', 'Bridal makeup artists', 'Mehendi artists', 'Spas', 'Tattoo studios', 'Nail and lash studios', 'Cosmetic brands'] },
  { name: 'Sports, clubs and community', help: 'Match highlights, event posters, member sign-ups and registration pages.', page: 'clubs', services: ['event-coverage', 'graphic-design', 'website-development'],
    types: ['Gyms', 'Yoga studios', 'Turfs and sports courts', 'Cricket and football clubs', 'Badminton clubs', 'E-sports teams', 'Rotary, Lions and service clubs', 'College clubs', 'Riding clubs', 'Residents’ associations', 'Trusts and NGOs', 'Temples, churches and mosques'] },
  { name: 'Apps, software and startups', help: 'App demo videos, landing pages and launch campaigns.', page: 'apps-and-startups', services: ['ai-video', 'website-development', 'ads-management'],
    types: ['Mobile apps', 'SaaS products', 'Booking platforms', 'Delivery apps', 'Education apps', 'Fintech apps', 'Games', 'IT companies', 'AI startups', 'Agencies and freelancers'] },
  { name: 'Property and construction', help: 'Walkthrough videos, project pages and enquiry ads.', page: 'real-estate', services: ['videography', 'ads-management', 'website-development'],
    types: ['Builders and promoters', 'Real estate agents', 'Plot sellers', 'Architects', 'Interior designers', 'Civil contractors', 'Hardware and paint shops', 'Tiles and sanitaryware', 'Steel and cement dealers', 'Solar installers', 'Borewell and plumbing services', 'PG hostels and rentals'] },
  { name: 'Travel and vehicles', help: 'Trip reels, vehicle videos and direct booking pages.', page: 'hotels-and-travel', services: ['website-development', 'videography', 'seo'],
    types: ['Hotels and lodges', 'Resorts and homestays', 'Tours and travels', 'Cab and van rentals', 'Bus operators', 'Car showrooms', 'Bike showrooms', 'Used car dealers', 'Garages and detailing', 'Tyre and spare parts shops', 'Packers and movers', 'Visa and ticketing agents'] },
  { name: 'Events and weddings', help: 'Coverage, highlight films and décor or hall tours.', page: 'weddings-and-events', services: ['event-coverage', 'video-editing', 'graphic-design'],
    types: ['Wedding planners', 'Mandapams and party halls', 'Decorators', 'Photo and video studios', 'DJ, sound and lighting', 'Stage and tent rentals', 'Invitation makers', 'Event organisers', 'Anchors and performers'] },
  { name: 'Factories, trade and farming', help: 'Factory and product videos, catalogues and enquiry websites.', services: ['videography', 'website-development', 'seo'],
    types: ['Manufacturers', 'Garment and knitwear units', 'Exporters', 'Wholesalers and distributors', 'Rice mills', 'Farms and nurseries', 'Dairy', 'Agri equipment dealers', 'Printing presses', 'Packaging units', 'Handicrafts and Tanjore paintings', 'Machine shops'] },
  { name: 'Professional and local services', help: 'A clear website, a Google Business Profile and a steady page.', services: ['website-development', 'seo', 'branding'],
    types: ['Chartered accountants and auditors', 'Law offices', 'Insurance advisors', 'Finance and loan consultants', 'Recruitment agencies', 'Security agencies', 'Cleaning services', 'Laundry services', 'Electricians and AC service', 'Courier services', 'E-sevai and xerox centres', 'Astrologers'] },
];

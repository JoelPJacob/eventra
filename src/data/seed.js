/*
 * Dummy data for the demo. All names, venues, artists and organisers are fictional.
 * Images are loaded from Unsplash; if any fails to load, <Img> shows a gradient fallback.
 */
import { addDays, findCoupon, priceBreakdown, slugify, startOfDay, toISODate } from '../lib/utils';
import { defaultSettings } from './settings';
import { DEFAULT_CITY } from '../config';

export const img = (id, w = 1200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const CITIES = ['Kochi', 'Bengaluru', 'Mumbai', 'Delhi NCR', 'Chennai', 'Hyderabad'];
export const LANGUAGES = ['English', 'Malayalam', 'Hindi', 'Tamil', 'Malayalam & English', 'Multi-language'];
export const AGE_LIMITS = ['All ages', '5+', '12+', '16+', '18+', '21+'];

const P = {
  festival: 'photo-1501281668745-f7f57925c3b4',
  crowd: 'photo-1540039155733-5bb30b53aa14',
  lights: 'photo-1470229722913-7c0e2dbbafd3',
  stage: 'photo-1493225457124-a3eb161ffa5f',
  indie: 'photo-1514525253161-7a46d19cd819',
  concert: 'photo-1459749411175-04bf5292ceea',
  party: 'photo-1492684223066-81342ee5ff30',
  club: 'photo-1517457373958-b7bdd4587205',
  mic: 'photo-1516450360452-9312f5e86fc7',
  confetti: 'photo-1533174072545-7a4b6ad7a6c3',
  conference: 'photo-1540575467063-178a50c2df87',
  talk: 'photo-1475721027785-f74eccf877e2',
  hall: 'photo-1505373877841-8d25f7d46678',
  food: 'photo-1555939594-58d7cb561ad1',
  feast: 'photo-1504674900247-0877df9cc836',
  theatre: 'photo-1503095396549-807759245b35',
  art: 'photo-1460661419201-fd4cecdf8a8b',
  craft: 'photo-1513364776144-60967b0f800f',
  run: 'photo-1461896836934-ffe607ba8211',
  football: 'photo-1574629810360-7efbbe195018',
  jazz: 'photo-1415201364774-f6f0bb35f28f',
  outdoor: 'photo-1506157786151-b8491531f063',
  arena: 'photo-1429962714451-bb934ecdc4ec',
  event: 'photo-1511578314322-379afb476865',
  yoga: 'photo-1544367567-0f2fcb009e0b',
  gym: 'photo-1517836357463-d25dfeac3438',
};

// Free stock trailers (Mixkit free licence) for a few events. Replace with real event videos.
const V = (id) => `https://assets.mixkit.co/videos/${id}/${id}-720.mp4`;
const A = {
  m1: 'photo-1500648767791-00dcc994a43e',
  w1: 'photo-1494790108377-be9c29b29330',
  m2: 'photo-1507003211169-0a1dd7228f2d',
  w2: 'photo-1438761681033-6461ffad8d80',
  w3: 'photo-1534528741775-53994a69daeb',
  m3: 'photo-1506794778202-cad84cf45f1d',
};
const artist = (name, role, key) => ({ name, role, image: img(A[key], 300) });

/** Default categories. Also used to fill in `art` for categories saved by older versions. */
export const DEFAULT_CATEGORIES = [
  { id: 'music', name: 'Music', icon: 'Music', art: 'speaker-high-volume', color: '#8b5cf6' },
  { id: 'nightlife', name: 'Nightlife', icon: 'PartyPopper', art: 'mirror-ball', color: '#f59e0b' },
  { id: 'comedy', name: 'Comedy', icon: 'Mic', art: 'face-with-tears-of-joy', color: '#eab308' },
  { id: 'theatre', name: 'Performances', icon: 'Drama', art: 'performing-arts', color: '#ef4444' },
  { id: 'fitness', name: 'Fitness', icon: 'Dumbbell', art: 'running-shoe', color: '#a855f7' },
  { id: 'sports', name: 'Sports', icon: 'Trophy', art: 'trophy', color: '#10b981' },
  { id: 'food', name: 'Food & Drinks', icon: 'UtensilsCrossed', art: 'tropical-drink', color: '#f97316' },
  { id: 'workshops', name: 'Workshops', icon: 'Lightbulb', art: 'light-bulb', color: '#06b6d4' },
  { id: 'conferences', name: 'Conferences', icon: 'Presentation', art: 'microphone', color: '#3b82f6' },
  { id: 'art', name: 'Art & Exhibitions', icon: 'Palette', art: 'artist-palette', color: '#d946ef' },
];

const GENERIC =
  'Gates open 45 minutes before the start time. Please carry a valid government ID along with your e-ticket. Re-entry is not permitted once you leave the venue. Food and beverages will be available for purchase inside.';

export function createSeed() {
  const today = startOfDay();
  const d = (n) => toISODate(addDays(today, n));
  const nextDow = (dow, from = 0) => {
    for (let i = from; i < from + 7; i++) if (addDays(today, i).getDay() === dow) return toISODate(addDays(today, i));
  };
  const nye = () => {
    const x = new Date(today.getFullYear(), 11, 31);
    return toISODate(x < today ? new Date(today.getFullYear() + 1, 11, 31) : x);
  };
  const t = (id, name, price, total, sold, description = '') => ({ id, name, price, total, sold, description });

  // `art` = 3D illustration key (components/CategoryArt.jsx); `icon` = small line icon.
  const categories = DEFAULT_CATEGORIES.map((c) => ({ ...c }));

  const venues = [
    { id: 'v1', name: 'Marine Drive Open Arena', city: 'Kochi', address: 'Marine Drive Walkway, Ernakulam, Kochi 682031', capacity: 8000, image: img(P.arena, 800) },
    { id: 'v2', name: 'Harbour Hall', city: 'Kochi', address: 'Princess Street, Fort Kochi 682001', capacity: 600, image: img(P.theatre, 800) },
    { id: 'v3', name: 'The Courtyard', city: 'Kochi', address: 'Main Avenue, Panampilly Nagar, Kochi 682036', capacity: 400, image: img(P.indie, 800) },
    { id: 'v4', name: 'Kochi Trade & Convention Centre', city: 'Kochi', address: 'Infopark Road, Kakkanad, Kochi 682030', capacity: 3000, image: img(P.hall, 800) },
    { id: 'v5', name: 'Backwater Jetty Deck', city: 'Kochi', address: 'Mulavukad Island, Kochi 682504', capacity: 250, image: img(P.party, 800) },
    { id: 'v6', name: 'Skyline Amphitheatre', city: 'Bengaluru', address: 'Outer Ring Road, Bellandur, Bengaluru 560103', capacity: 5000, image: img(P.outdoor, 800) },
    { id: 'v7', name: 'The Brew Room', city: 'Bengaluru', address: '100 Feet Road, Indiranagar, Bengaluru 560038', capacity: 300, image: img(P.club, 800) },
    { id: 'v8', name: 'Seaface Arena', city: 'Mumbai', address: 'Worli Sea Face, Mumbai 400018', capacity: 6000, image: img(P.lights, 800) },
    { id: 'v9', name: 'Riverside Stadium', city: 'Chennai', address: 'Adyar, Chennai 600020', capacity: 12000, image: img(P.football, 800) },
    { id: 'v10', name: 'Cyber Convention Hall', city: 'Hyderabad', address: 'Hitech City Road, Madhapur, Hyderabad 500081', capacity: 2500, image: img(P.talk, 800) },
    { id: 'v11', name: 'Garden Pavilion', city: 'Delhi NCR', address: 'Lodhi Road, New Delhi 110003', capacity: 1200, image: img(P.jazz, 800) },
    { id: 'v12', name: 'Studio Kala', city: 'Mumbai', address: 'Hill Road, Bandra West, Mumbai 400050', capacity: 60, image: img(P.craft, 800) },
  ];

  const raw = [
    {
      id: 'e1', title: 'Neon Tides Music Festival', categoryId: 'music', venueId: 'v1', date: d(9), time: '16:00', video: V(11942),
      duration: '8 hours', language: 'Multi-language', ageLimit: '18+', image: img(P.festival), featured: true,
      organizer: 'Tidewave Live', tags: ['Festival', 'EDM', 'Outdoor'],
      description: 'The coast lights up as Neon Tides returns for its biggest edition yet. Three stages, twenty-plus artists and a sunset-to-midnight line-up spanning electronic, indie and Malayalam pop.\n\nExpect immersive light installations, a dedicated food village, chill-out zones by the water and a closing set you will be talking about all year.',
      highlights: ['3 stages, 20+ artists', 'Sunset-to-midnight line-up', 'Food village with 30+ stalls', 'Free water refill stations'],
      artists: [artist('DJ Nova Kaur', 'Headliner', 'w3'), artist('The Monsoon Project', 'Live band', 'm2'), artist('Aarav Sen', 'Producer', 'm1')],
      tickets: [t('eb', 'Early Bird', 1499, 500, 500, 'General access – limited release'), t('ga', 'General Access', 1999, 3000, 1840, 'Entry to all stages'), t('vip', 'VIP Lounge', 4999, 400, 210, 'Lounge, fast-lane entry, 2 drinks')],
    },
    {
      id: 'e2', title: 'Laugh Out Loud ft. Arjun Menon', categoryId: 'comedy', venueId: 'v2', date: d(2), time: '19:30',
      duration: '90 minutes', language: 'Malayalam & English', ageLimit: '16+', image: img(P.mic), featured: true,
      organizer: 'Punchline Collective', tags: ['Stand-up', 'Bilingual'],
      description: 'Arjun Menon brings his brand-new hour of observational comedy home to Kochi. From joint-family WhatsApp groups to the chaos of Kochi traffic, nothing is safe.\n\nThe show includes a 15-minute opening act by rising local comics. ' + GENERIC,
      highlights: ['Brand-new hour of material', 'Opening act by local comics', 'Bilingual set'],
      artists: [artist('Arjun Menon', 'Comedian', 'm1'), artist('Riya Thomas', 'Opening act', 'w1')],
      tickets: [t('sil', 'Silver', 499, 200, 142), t('gold', 'Gold', 799, 150, 98), t('front', 'Front Row', 1199, 40, 36)],
    },
    {
      id: 'e3', title: 'Backwater Beats: Sunset Boat Party', categoryId: 'nightlife', venueId: 'v5', date: nextDow(6, 1), time: '17:30', video: V(46896),
      duration: '5 hours', language: 'English', ageLimit: '21+', image: img(P.party), featured: true,
      organizer: 'Island Social', tags: ['Boat party', 'House music'],
      description: 'Dance across the backwaters as the sun goes down. A double-decker cruise, deep-house DJs, a craft cocktail bar and the best skyline views in the city.\n\nBoarding starts 30 minutes before departure from the Jetty Deck. Late boarding is not possible as the boat departs on time.',
      highlights: ['Double-decker cruise', 'Sunset views', 'Live DJ sets', 'Craft cocktail bar'],
      artists: [artist('DJ Kaveri', 'Resident DJ', 'w2')],
      tickets: [t('stag', 'Stag', 1799, 100, 61), t('couple', 'Couple', 2999, 60, 44), t('ladies', 'Ladies', 999, 60, 30)],
    },
    {
      id: 'e4', title: 'Kochi Indie Collective: Live Unplugged', categoryId: 'music', venueId: 'v3', date: d(1), time: '19:00', video: V(472),
      duration: '3 hours', language: 'Malayalam', ageLimit: 'All ages', image: img(P.indie),
      organizer: 'Courtyard Sessions', tags: ['Indie', 'Acoustic'],
      description: 'An intimate evening with four of the city\'s most exciting independent acts, stripped back and unplugged under the open sky.\n\n' + GENERIC,
      highlights: ['4 indie acts', 'Open-air courtyard', 'Limited seating'],
      artists: [artist('Pallavi & The Strings', 'Folk-pop', 'w1'), artist('Kaayal', 'Indie band', 'm3')],
      tickets: [t('entry', 'Entry', 399, 250, 133), t('table', 'Table for 2', 1299, 40, 22)],
    },
    {
      id: 'e5', title: 'Malabar Food & Spice Carnival', categoryId: 'food', venueId: 'v1', date: d(15), time: '12:00',
      duration: '10 hours', language: 'Multi-language', ageLimit: 'All ages', image: img(P.food),
      organizer: 'Spice Route Events', tags: ['Food festival', 'Family'],
      description: 'Sixty stalls, one giant feast. Taste your way through Malabar biryanis, coastal seafood, street-style snacks and desserts from across Kerala.\n\nLive cooking demos, a kids\' zone and evening music make it a full day out for the family.',
      highlights: ['60+ food stalls', 'Live cooking demos', 'Kids\' play zone', 'Evening live music'],
      artists: [artist('Chef Nidhi Rao', 'Celebrity chef', 'w3')],
      tickets: [t('day', 'Day Pass', 249, 3000, 980), t('family', 'Family Pass (4)', 799, 500, 140), t('tasting', 'Tasting Pass', 899, 300, 112, 'Includes 8 tasting coupons')],
    },
    {
      id: 'e6', title: 'Coastline Tech Summit 2027', categoryId: 'conferences', venueId: 'v4', date: d(34), time: '09:30', video: V(13192),
      duration: '2 days', language: 'English', ageLimit: '16+', image: img(P.conference), featured: true,
      organizer: 'Coastline Ventures', tags: ['Startups', 'AI', 'Networking'],
      description: 'Two days of keynotes, workshops and investor meet-ups for founders, engineers and product people. This year\'s tracks: applied AI, climate tech, fintech and building for Bharat.\n\nAll passes include lunch, the expo floor and access to the evening networking mixer.',
      highlights: ['40+ speakers', '4 tracks', 'Investor speed-dating', 'Evening networking mixer'],
      artists: [artist('Dr. Kavya Iyer', 'Keynote speaker', 'w2'), artist('Rohan Mathew', 'Founder, Finlo', 'm2'), artist('Sana Qureshi', 'Partner, Bluewave VC', 'w1')],
      tickets: [t('student', 'Student', 999, 300, 120, 'Valid student ID required'), t('delegate', 'Delegate', 3499, 1200, 540), t('founder', 'Founder Pass', 7999, 150, 66, 'Includes investor meet-ups')],
    },
    {
      id: 'e7', title: 'Kathakali Reimagined: The Monsoon Saga', categoryId: 'theatre', venueId: 'v2', date: d(6), time: '18:30',
      duration: '2 hours', language: 'Malayalam', ageLimit: 'All ages', image: img(P.theatre),
      organizer: 'Rangam Theatre Co.', tags: ['Classical', 'Dance-drama'],
      description: 'A contemporary retelling of a classic tale, blending traditional Kathakali with live percussion, projection art and modern staging.\n\nEnglish surtitles will be displayed throughout the performance.',
      highlights: ['Live percussion ensemble', 'English surtitles', 'Post-show artist talk'],
      artists: [artist('Rangam Ensemble', 'Performing troupe', 'm3')],
      tickets: [t('balcony', 'Balcony', 350, 200, 88), t('stalls', 'Stalls', 650, 300, 171)],
    },
    {
      id: 'e8', title: 'Fort Kochi Street Art Walk', categoryId: 'art', venueId: 'v2', date: nextDow(0, 1), time: '07:00',
      duration: '3 hours', language: 'English', ageLimit: '12+', image: img(P.art),
      organizer: 'Walk & Wander', tags: ['Walking tour', 'Murals'],
      description: 'Discover the murals, hidden galleries and colonial-era lanes of Fort Kochi with a local artist as your guide. The walk ends with breakfast at a heritage café.\n\nWear comfortable shoes. Meeting point: Harbour Hall entrance.',
      highlights: ['Guided by a local artist', '20+ murals', 'Breakfast included'],
      artists: [artist('Meera Pillai', 'Guide & muralist', 'w1')],
      tickets: [t('walk', 'Walk + Breakfast', 599, 30, 19)],
    },
    {
      id: 'e9', title: 'Coastal Run 10K', categoryId: 'fitness', venueId: 'v1', date: d(23), time: '05:30',
      duration: '4 hours', language: 'English', ageLimit: 'All ages', image: img(P.run),
      organizer: 'RunKochi Club', tags: ['Running', 'Fitness'],
      description: 'Run along the waterfront at sunrise. Choose from a 5K fun run, a timed 10K or the half marathon. Every finisher gets a medal, a race T-shirt and breakfast.\n\nBib collection happens at the venue the day before the race.',
      highlights: ['Timed chip for 10K & 21K', 'Finisher medal', 'Hydration every 2 km'],
      artists: [],
      tickets: [t('5k', '5K Fun Run', 499, 1000, 412), t('10k', '10K Timed', 899, 800, 377), t('21k', 'Half Marathon', 1499, 400, 160)],
    },
    {
      id: 'e10', title: 'Pottery & Chill Workshop', categoryId: 'workshops', venueId: 'v3', date: d(5), time: '15:00',
      duration: '3 hours', language: 'English', ageLimit: '12+', image: img(P.craft),
      organizer: 'Clay Club', tags: ['Hands-on', 'Beginner friendly'],
      description: 'Get your hands dirty! Learn wheel-throwing and hand-building basics in a relaxed session with music and coffee. Take home what you make once it is fired.\n\nAll materials and aprons are provided.',
      highlights: ['All materials provided', 'Take home your creation', 'Beginner friendly'],
      artists: [artist('Ananya Krishnan', 'Ceramic artist', 'w2')],
      tickets: [t('seat', 'Workshop Seat', 1499, 20, 14)],
    },
    {
      id: 'e11', title: 'Retro Bollywood Night', categoryId: 'nightlife', venueId: 'v7', date: nextDow(5, 0), time: '21:00',
      duration: '4 hours', language: 'Hindi', ageLimit: '21+', image: img(P.club), featured: true,
      organizer: 'Brew Room Nights', tags: ['Bollywood', 'Party'],
      description: 'Dust off your dancing shoes for the ultimate retro Bollywood party. Classics from the 70s to the 2000s, a photo booth and a best-dressed contest.\n\n' + GENERIC,
      highlights: ['Retro dress code', 'Photo booth', 'Best-dressed prizes'],
      artists: [artist('DJ Bunty', 'DJ', 'm2')],
      tickets: [t('entry', 'Entry + 1 drink', 899, 250, 160)],
    },
    {
      id: 'e12', title: 'Symphony Under the Stars', categoryId: 'music', venueId: 'v8', date: d(12), time: '19:00',
      duration: '2.5 hours', language: 'English', ageLimit: '5+', image: img(P.lights),
      organizer: 'Seaface Live', tags: ['Orchestra', 'Open-air'],
      description: 'A 60-piece orchestra performs film scores and timeless classics by the sea. Bring a blanket for the lawn or book a reserved seat up front.',
      highlights: ['60-piece orchestra', 'Film score medley', 'Lawn & reserved seating'],
      artists: [artist('Maestro Vikram Rao', 'Conductor', 'm3')],
      tickets: [t('lawn', 'Lawn', 799, 3000, 1203), t('reserved', 'Reserved Seat', 2499, 1000, 540)],
    },
    {
      id: 'e13', title: 'Open Mic Saturdays', categoryId: 'comedy', venueId: 'v7', date: nextDow(6, 0), time: '20:00',
      duration: '2 hours', language: 'English', ageLimit: '18+', image: img(P.stage),
      organizer: 'Brew Room Nights', tags: ['Open mic', 'New comics'],
      description: 'Ten fresh comics, five minutes each, one very forgiving audience. The best act of the night gets a paid spot next month.',
      highlights: ['10 new comics', 'Audience-voted winner'],
      artists: [],
      tickets: [t('entry', 'Entry', 299, 120, 58)],
    },
    {
      id: 'e14', title: 'City Five-a-Side Football Finals', categoryId: 'sports', venueId: 'v9', date: d(18), time: '17:00',
      duration: '4 hours', language: 'Tamil', ageLimit: 'All ages', image: img(P.football),
      organizer: 'Chennai Turf League', tags: ['Football', 'Finals'],
      description: 'The top eight teams from a season of turf football battle it out under the lights. Half-time shows, food trucks and a fan zone.',
      highlights: ['Final 8 teams', 'Fan zone', 'Food trucks'],
      artists: [],
      tickets: [t('stand', 'General Stand', 199, 8000, 2104), t('pavilion', 'Pavilion', 599, 1500, 410)],
    },
    {
      id: 'e15', title: 'Design Matters Conference', categoryId: 'conferences', venueId: 'v10', date: d(27), time: '10:00',
      duration: '1 day', language: 'English', ageLimit: '16+', image: img(P.talk),
      organizer: 'Pixel Guild', tags: ['UX', 'Product design'],
      description: 'A one-day gathering for designers who build products people love. Talks on design systems, AI-assisted workflows and research that actually changes roadmaps.',
      highlights: ['12 talks', 'Portfolio reviews', 'Design-systems workshop'],
      artists: [artist('Leena Joseph', 'Head of Design', 'w3'), artist('Karthik S', 'Design Engineer', 'm1')],
      tickets: [t('std', 'Standard', 2499, 600, 210), t('pro', 'Pro + Workshop', 4499, 120, 64)],
    },
    {
      id: 'e16', title: 'Jazz & Wine Evening', categoryId: 'music', venueId: 'v11', date: d(8), time: '19:30',
      duration: '3 hours', language: 'English', ageLimit: '21+', image: img(P.jazz),
      organizer: 'Pavilion Sessions', tags: ['Jazz', 'Wine tasting'],
      description: 'Smooth jazz from a live quartet paired with a curated tasting of six wines in a lantern-lit garden.',
      highlights: ['Live jazz quartet', '6-wine tasting', 'Garden setting'],
      artists: [artist('The Lodhi Quartet', 'Jazz quartet', 'm2')],
      tickets: [t('std', 'Standard', 1999, 200, 120), t('table', 'Table for 4', 7499, 25, 12)],
    },
    {
      id: 'e17', title: 'Watercolour Masterclass', categoryId: 'workshops', venueId: 'v12', date: d(11), time: '11:00',
      duration: '4 hours', language: 'English', ageLimit: '12+', image: img(P.art),
      organizer: 'Studio Kala', tags: ['Painting', 'Masterclass'],
      description: 'Learn loose, expressive watercolour landscapes with a practising artist. Small batch of 20 for personal attention. All supplies included.',
      highlights: ['Max 20 participants', 'Supplies included', 'Certificate of participation'],
      artists: [artist('Farah Siddiqui', 'Artist', 'w2')],
      tickets: [t('seat', 'Seat', 2199, 20, 9)],
    },
    {
      id: 'e18', title: 'Deccan Food Trail', categoryId: 'food', venueId: 'v10', date: d(4), time: '18:00',
      duration: '4 hours', language: 'Multi-language', ageLimit: 'All ages', image: img(P.feast),
      organizer: 'Hungry Hyderabad', tags: ['Food walk', 'Biryani'],
      description: 'A guided trail through the city\'s most loved kitchens: biryani, haleem, kebabs and Irani chai, finishing with dessert.',
      highlights: ['6 food stops', 'Local food expert', 'All tastings included'],
      artists: [],
      tickets: [t('trail', 'Trail Pass', 1299, 40, 27)],
    },
    {
      id: 'e19', title: "New Year's Eve Countdown Bash", categoryId: 'nightlife', venueId: 'v1', date: nye(), time: '20:00', video: V(14116),
      duration: '6 hours', language: 'Multi-language', ageLimit: '18+', image: img(P.confetti), featured: true,
      organizer: 'Tidewave Live', tags: ['NYE', 'Fireworks'],
      description: 'Ring in the new year by the sea with three DJs, a live band, fireworks at midnight and an unlimited dinner buffet for VIPs.',
      highlights: ['Midnight fireworks', '3 DJs + live band', 'VIP dinner buffet'],
      artists: [artist('DJ Nova Kaur', 'DJ', 'w3'), artist('The Monsoon Project', 'Live band', 'm2')],
      tickets: [t('ga', 'General', 1499, 4000, 1720), t('vip', 'VIP + Dinner', 3999, 600, 288), t('couple', 'Couple', 2599, 800, 402)],
    },
    {
      id: 'e20', title: 'Sufi Night at the Fort', categoryId: 'music', venueId: 'v2', date: d(40), time: '19:00',
      duration: '3 hours', language: 'Hindi', ageLimit: 'All ages', image: img(P.concert), status: 'draft',
      organizer: 'Rangam Theatre Co.', tags: ['Sufi', 'Qawwali'],
      description: 'An evening of soulful Sufi music and qawwali in a heritage hall. (Draft – details to be confirmed.)',
      highlights: ['Live qawwali ensemble'],
      artists: [],
      tickets: [t('std', 'Standard', 599, 400, 0)],
    },
    {
      id: 'e21', title: 'Sunrise Beach Yoga', categoryId: 'fitness', venueId: 'v1', date: nextDow(0, 0), time: '06:00',
      duration: '90 minutes', language: 'English & Malayalam', ageLimit: 'All ages', image: img(P.yoga), featured: true,
      organizer: 'Prana Collective', tags: ['Yoga', 'Outdoor', 'Wellness'],
      description: 'Start your Sunday with a guided flow by the sea. Suitable for beginners and regulars, with breathwork, a gentle vinyasa sequence and a closing sound bath.\n\nMats are provided. Wear comfortable clothes and bring a water bottle.',
      highlights: ['All levels welcome', 'Mats provided', 'Sound bath finale', 'Herbal tea after class'],
      artists: [artist('Meera Nair', 'Lead instructor', 'w1')],
      tickets: [t('drop', 'Drop-in', 349, 80, 51), t('duo', 'Bring a Friend (2)', 599, 30, 12)],
    },
    {
      id: 'e22', title: 'HIIT Bootcamp in the Park', categoryId: 'fitness', venueId: 'v3', date: d(3), time: '07:00',
      duration: '60 minutes', language: 'English', ageLimit: '16+', image: img(P.gym),
      organizer: 'Sweat Social', tags: ['HIIT', 'Group workout'],
      description: 'A high-energy group workout: intervals, bodyweight circuits and partner drills, led by certified coaches. Scaled options for every fitness level.\n\n' + GENERIC,
      highlights: ['Certified coaches', 'Scaled for all levels', 'Free protein shake'],
      artists: [artist('Rahul Varghese', 'Head coach', 'm3')],
      tickets: [t('single', 'Single Session', 299, 60, 33)],
    },
  ];

  const createdAt = addDays(today, -40).toISOString();
  const events = raw.map((e) => ({
    status: 'published', featured: false, createdAt, ...e,
    slug: slugify(e.title),
    city: venues.find((v) => v.id === e.venueId).city,
    tickets: e.tickets.map((tk) => ({ ...tk, id: `${e.id}-${tk.id}` })),
  }));

  /* ---------- Generate dummy bookings (deterministic) ---------- */
  const settings = defaultSettings();
  let s = 20261211;
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const names = ['Aditya Nair', 'Meera Pillai', 'Rahul Menon', 'Sneha Iyer', 'Arjun Das', 'Fathima Rasheed', 'Vikram Rao', 'Ananya Sharma', 'Kiran Thomas', 'Neha Gupta', 'Joel Mathew', 'Priya Krishnan', 'Siddharth Varma', 'Aisha Khan', 'Rohan Joseph', 'Divya Suresh', 'Nikhil Kurian', 'Lakshmi Menon'];
  const live = events.filter((e) => e.status === 'published');
  const bookings = [];
  for (let i = 0; i < 64; i++) {
    const ev = live[Math.floor(rand() * live.length)];
    const tier = ev.tickets[Math.floor(rand() * ev.tickets.length)];
    const qty = 1 + Math.floor(rand() * 4);
    if (tier.total - tier.sold < qty) continue;
    const name = names[Math.floor(rand() * names.length)];
    const r = rand();
    const status = r < 0.86 ? 'confirmed' : r < 0.94 ? 'cancelled' : 'pending';
    const items = [{ ticketId: tier.id, name: tier.name, price: tier.price, qty }];
    const coupon = rand() < 0.2 ? 'EVENTRA20' : '';
    const when = addDays(today, -Math.floor(rand() * 30));
    when.setHours(8 + Math.floor(rand() * 14), Math.floor(rand() * 60));
    if (status !== 'cancelled') tier.sold += qty;
    bookings.push({
      id: 'EVT' + (482910 + i * 137),
      eventId: ev.id,
      name,
      email: name.toLowerCase().replace(/[^a-z]+/g, '.') + '@example.com',
      phone: '9' + String(Math.floor(rand() * 1e9)).padStart(9, '0'),
      items, coupon, paymentMethod: ['UPI', 'Card', 'Net Banking'][Math.floor(rand() * 3)],
      ...priceBreakdown(items, findCoupon(settings.coupons, coupon), settings.booking.feeRate),
      payment: { gateway: 'demo', mode: 'test', paymentId: status === 'pending' ? '' : 'pay_demo' + (482910 + i * 137) },
      status,
      createdAt: when.toISOString(),
    });
  }
  bookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  // Customer accounts are created on first OTP login (see store/UserContext.jsx).
  // Staff accounts (admins) are created by the Super Admin in Admin → Team.
  return { version: 1, city: DEFAULT_CITY, categories, venues, events, bookings, users: [], admins: [], settings };
}

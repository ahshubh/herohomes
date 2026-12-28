/**
 * Every project fact on the page. Sources: the supplied price list and
 * highlights images, and the client brief. See docs/PROJECT-FACTS.md before
 * changing or adding a claim.
 */

export const brand = {
  name: 'Hero Homes',
};

/** The message a visitor finds ready to send. WhatsApp shows *text* in bold. */
const whatsappMessage =
  'Hello, I am interested in the *Hero Homes project at Global Business City, Greater Noida*. I would like to know more about the project, including its offerings, pricing, and availability. Kindly get in touch with me at your earliest convenience.';
export const whatsapp = `https://wa.me/919999972004?text=${encodeURIComponent(whatsappMessage)}`;

export const nav = [
  {label: 'Overview', href: '#overview'},
  {label: 'Residences', href: '#residences'},
  {label: 'Amenities', href: '#amenities'},
  {label: 'Location', href: '#location'},
  {label: 'Price & Plans', href: '#pricing'},
];

export type Residence = {name: string; sizes: number[]; config: '2 BHK' | '3 BHK'};

export const residences: Residence[] = [
  {name: '2 BHK / 2 BHK + Study', sizes: [1225, 1440], config: '2 BHK'},
  // The supplied price list repeats the unit name where this size should be.
  {name: '3 BHK + 3 Toilets', sizes: [], config: '3 BHK'},
  {name: '3 BHK + Study', sizes: [1925], config: '3 BHK'},
  {name: '3 BHK + Servant', sizes: [2100], config: '3 BHK'},
];

export const sizeLabel = (r: Residence) =>
  r.sizes.length ? `${r.sizes.map((s) => s.toLocaleString('en-IN')).join(' / ')} sq. ft.` : 'Size on request';

/** From the campaign guide supplied on 28 December 2026. */
export const price = {preLaunch: '₹9,500', launch: '₹14,000', from: '₹1.15 crore'};

export const glance = [
  {value: price.preLaunch, label: 'per sq. ft. pre-launch price'},
  {value: price.launch, label: 'per sq. ft. stated launch price'},
  {value: '17', label: 'acres of development'},
  {value: '8', label: 'residential towers'},
  {value: 'G+30', label: 'floors per tower'},
  {value: '80%', label: 'open green space'},
  {value: '2 & 3', label: 'BHK apartments'},
  {value: '50+', label: 'lifestyle amenities'},
];

export const amenityIndex = [
  {group: 'Clubhouse and pools', items: ['Grand clubhouse', 'Swimming pool', 'Kids’ pool', 'Jacuzzi']},
  {group: 'Gardens', items: ['Butterfly garden', 'Hammock garden', 'Reflexology path']},
  {group: 'Sport', items: ['Pickleball court', 'Basketball court', 'Squash court', 'Cricket pitch', 'Cycle tracks']},
  {group: 'Everyday', items: ['EV charging']},
];

/** The airport time is the client's, 28 December 2026. The guide's 20 minutes was too short for a 48 km road. */
export const travelTimes = [
  {place: 'Eastern Peripheral Expressway', minutes: 1},
  {place: 'Boraki Multi-Modal Hub', minutes: 5},
  {place: 'Yamuna Expressway', minutes: 10},
  {place: 'Pari Chowk', minutes: 10},
  {place: 'Noida International Airport, Jewar', minutes: 40},
];

export const amenities = [
  {name: 'Gym', image: 'gym', alt: 'Bright gym with mats, treadmill and free weights beside tall windows'},
  {name: 'Gardens', image: 'gardens', alt: 'Formal garden with clipped hedges, flower beds and a fountain'},
  {name: 'Outdoor games', image: 'outdoor-games', alt: 'Players contesting a basketball on an outdoor court'},
  {name: 'Indoor games', image: 'indoor-games', alt: 'Children playing board games and cards at a table'},
  {name: 'Parking', image: 'parking', alt: 'Cars parked in a covered car park'},
  {name: 'Security', image: 'security', alt: 'Security guard with a radio watching a wall of monitors'},
  {name: 'CCTV', image: 'cctv', alt: 'White CCTV camera mounted on a wall'},
  {name: 'Wi-Fi', image: 'wi-fi', alt: ''},
];

export const gallery = [
  {image: 'towers', w: 1672, h: 941, alt: 'Residential towers above a clubhouse, pool and lawn at sunset', caption: 'Towers and gardens'},
  {image: 'clubhouse', w: 1679, h: 937, alt: 'Glass-walled clubhouse glowing beside a curved pool at dusk', caption: 'Clubhouse and pool'},
];

/**
 * Close crops of the two gallery images, unretouched. `full` is the gallery
 * index each one opens. `drift` is how far it moves, in screen heights.
 */
export const details = [
  {image: 'balconies', w: 500, h: 625, full: 0, from: 'bottom', drift: 0.22, caption: 'Stacked balconies', ratio: 'aspect-[4/5]', place: 'col-span-5 lg:col-span-4 lg:col-start-8'},
  {image: 'glazing', w: 710, h: 290, full: 0, from: 'left', drift: 0.06, caption: 'Clubhouse glazing at sunset', ratio: 'aspect-[9/4]', place: 'col-span-6 lg:col-span-7'},
  {image: 'loungers', w: 600, h: 560, full: 1, from: 'top', drift: 0.3, caption: 'Poolside terrace', ratio: 'aspect-[15/14]', place: 'col-span-5 col-start-2 lg:col-span-4 lg:col-start-9'},
  {image: 'pool', w: 860, h: 467, full: 1, from: 'right', drift: 0.12, caption: 'Evening reflections', ratio: 'aspect-[11/6]', place: 'col-span-6 lg:col-span-6 lg:col-start-2'},
  {image: 'garden', w: 772, h: 341, full: 0, from: 'left', drift: 0.2, caption: 'Garden paths', ratio: 'aspect-[9/4]', place: 'col-span-6 lg:col-span-5 lg:col-start-8'},
] as const;

/** Answers repeat facts already on the page. Nothing here may go further than they do. */
export const questions = [
  {q: 'What is Hero Homes DMIC?', a: 'Hero Homes DMIC is another name people use for Hero Homes at Global Business City: a planned residential project of 2 and 3 BHK apartments on about 17 acres in Greater Noida. DMIC stands for Delhi-Mumbai Industrial Corridor.'},
  {q: 'Where is Hero Homes Global Business City?', a: 'It is in the 747-acre DMIC Integrated Industrial Township Greater Noida (IITGN), Uttar Pradesh, near Boraki, Dadri and the Eastern Peripheral Expressway. Pari Chowk is about 10 minutes away by road and Noida International Airport at Jewar about 40 minutes.'},
  {q: 'Who is the developer?', a: 'Hero Homes is the residential brand of Hero Realty. Hero Realty announced this Greater Noida project in July 2026.'},
  {q: 'Is this the only Hero Homes project in Greater Noida?', a: 'No. Hero Homes also lists Leafsong Retreat in Sector MU, Greater Noida. That is a separate project. This website is about the DMIC project at Global Business City, so check which one a price or floor plan belongs to.'},
  {q: 'What is the price at Hero Homes DMIC, Greater Noida?', a: 'The indicative pre-launch price is ₹9,500 per sq. ft., with homes from about ₹1.15 crore. The stated launch price is ₹14,000 per sq. ft. Prices can change, so have the price of your apartment confirmed in writing.'},
  {q: 'Which 2 BHK and 3 BHK flats are planned?', a: 'The 2 BHK is 1,225 sq. ft. and the 2 BHK + Study is 1,440 sq. ft. The 3 BHK + Study is 1,925 sq. ft. and the 3 BHK + Servant is 2,100 sq. ft. A 3 BHK with three toilets is also planned; ask us for its size.'},
  {q: 'Can I get the brochure, floor plan, price list and payment plan?', a: 'Ask us with the enquiry form or on WhatsApp and tell us which apartment you want. We will share the price list, and the brochure, floor plan and payment plan once the developer has released them.'},
  {q: 'What amenities are planned at Hero Homes DMIC?', a: 'More than 50 amenities are planned, including a clubhouse, swimming pools, a gym, gardens, outdoor and indoor games, parking, security and CCTV. The plan is for eight G+30 towers with about 80% open green space.'},
  {q: 'When is possession?', a: 'We have no confirmed possession date for the Hero Homes project in Greater Noida. The date to rely on is the one in its UP RERA registration.'},
  {q: 'Is the project registered with UP RERA?', a: 'Ask for the project’s UP RERA registration number and check it yourself at up-rera.in before you book or pay anything.'},
  {q: 'How do I arrange a site visit?', a: 'Send the enquiry form below or message us on WhatsApp. We are an independent marketing partner, not the developer.'},
];

export const interests = ['Price List', 'Apartment Details', 'Priority EOI', 'Site Visit', 'Callback'] as const;
export type Interest = (typeof interests)[number];

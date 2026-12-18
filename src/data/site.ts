// Single source of truth for Olmah Concrete Services.
// Every fact here comes from the business's own Yelp profile
// (yelp.com/biz/olmah-concrete-services-charlotte-2, read 2026-12-17).
// Do not add claims (licenses, warranties, prices, reviews) until the owner confirms them.

import drivewayPour from '../assets/work/driveway-pour.jpg';
import finishedResult from '../assets/work/finished-result.jpg';
import gastoniaDriveway from '../assets/work/gastonia-driveway.jpg';
import parkingDeckRebar from '../assets/work/parking-deck-rebar.jpg';
import quickPour from '../assets/work/quick-pour.jpg';
import siteSlab from '../assets/work/site-grading.jpg';
import slabPour from '../assets/work/slab-pour.jpg';
import southparkSidewalk from '../assets/work/southpark-sidewalk.png';
import walkwayProgress from '../assets/work/walkway-progress.jpg';

export const business = {
  name: 'Olmah Concrete Services',
  phoneDisplay: '(704) 858-5797',
  phoneE164: '+17048585797',
  area: 'Charlotte area',
  city: 'Charlotte',
  region: 'NC',
  // Owner's own words from Yelp "Specialties" (lightly punctuated).
  ownerIntro:
    'We have more than 20 years of experience in the industry. Whether it’s patios, slabs, or driveway repairs, we offer a variety of concrete finishes: brushed, stamped, and trowel.',
  yelpUrl: 'https://www.yelp.com/biz/olmah-concrete-services-charlotte-2',
  // Optional: paste a form endpoint (Formspree, Basin, Netlify, your own API) to
  // receive quote requests by email. Left empty, the form opens a pre-filled text
  // message to the phone number above instead.
  formEndpoint: '',
};

export const photos = {
  stampedPatio: { src: finishedResult, alt: 'Stamped concrete driveway with a flagstone pattern in front of a two-car garage' },
  gastoniaDriveway: { src: gastoniaDriveway, alt: 'Newly poured concrete driveway running alongside a brick home in Gastonia, NC' },
  southparkSidewalk: { src: southparkSidewalk, alt: 'Finished concrete sidewalk with tooled control joints near SouthPark, Charlotte' },
  walkway: { src: walkwayProgress, alt: 'Curving concrete walkway connecting a sidewalk to a parking area' },
  carportSlab: { src: drivewayPour, alt: 'Fresh broom-finished slab under a carport' },
  formedSlab: { src: quickPour, alt: 'Fresh slab inside wood forms beside a house with green siding' },
  rebar: { src: parkingDeckRebar, alt: 'Rebar and mesh laid out as prep work for a parking deck pour' },
  commercialPour: { src: slabPour, alt: 'Concrete being placed inside forms at a commercial job site' },
  broomSlab: { src: siteSlab, alt: 'Large broom-finished slab with an excavator working in the background' },
};

export type PhotoKey = keyof typeof photos;

// Quote form project options: the owner's Yelp specialties.
export const projectOptions = ['Driveway', 'Driveway repair', 'Patio', 'Slab', 'Something else'];

export const finishes = [
  {
    name: 'Brushed',
    texture: 'brushed',
    text: 'A broom is dragged across the wet surface, leaving fine ridges that give traction. The usual choice for driveways, sidewalks, and anything that gets wet.',
  },
  {
    name: 'Stamped',
    texture: 'stamped',
    text: 'Patterned mats are pressed into the concrete while it sets, giving the look of stone, slate, or brick in one piece. Popular for patios and showpiece driveways.',
  },
  {
    name: 'Trowel',
    texture: 'trowel',
    text: 'The surface is worked flat and smooth with a steel trowel. A clean look suited to covered areas, garages, and interior slabs.',
  },
];

export const process = [
  {
    name: 'Call or text',
    text: 'Tell us what you want built or fixed. Photos of the area help us give you a quicker answer.',
    photo: null,
  },
  {
    name: 'Forms and reinforcement',
    text: 'We prepare the base, set the forms, and place rebar or mesh where the job calls for it.',
    photo: 'formedSlab' as PhotoKey,
  },
  {
    name: 'Pour',
    text: 'Concrete goes in, gets spread and leveled, and is worked while it is still wet.',
    photo: 'commercialPour' as PhotoKey,
  },
  {
    name: 'Finish',
    text: 'Brushed, stamped, or trowel. Control joints are cut so any cracking happens where it should.',
    photo: 'broomSlab' as PhotoKey,
  },
];

export const faqs: { q: string; a: string; schema?: boolean }[] = [
  {
    q: 'What areas do you serve?',
    a: 'The Charlotte area. Recent jobs include a driveway in Gastonia and a sidewalk near SouthPark. If you’re nearby, call or text and ask.',
  },
  {
    q: 'Do you fix existing driveways, or only pour new ones?',
    a: 'Both. Driveway repairs are one of our specialties, along with patios and slabs.',
  },
  {
    q: 'Which finish should I choose?',
    a: 'Brushed is best where you need grip, like driveways and walkways. Stamped is for when looks matter most, like a patio. Trowel gives a smooth, clean surface for covered spaces.',
  },
  {
    // General guidance, not a Yelp fact: shown on the page, left out of FAQ schema.
    schema: false,
    q: 'How soon can I use new concrete?',
    a: 'As a general rule, light foot traffic after a day or two and cars after about a week. Concrete keeps gaining strength for roughly a month. We’ll give you exact timing for your job and the weather.',
  },
  {
    q: 'Do you take credit cards?',
    a: 'Yes, we accept credit cards.',
  },
  {
    q: 'When can I reach you?',
    a: 'Call or text any time, day or night, at (704) 858-5797.',
  },
];

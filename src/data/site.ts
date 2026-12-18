// Single source of truth for Olmah Concrete Company.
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
  // Matches the Google Business Profile name. (Yelp still lists 'Olmah Concrete Services'.)
  name: 'Olmah Concrete Company',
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

// Google Business Profile ("Olmah Concrete Company", same phone number), read 2026-12-17.
// All 10 reviews are 5 stars. Topics are the ones Google lists for the profile.
export const googleReviews = {
  rating: '5.0',
  count: 10,
  url: 'https://maps.google.com/?cid=5733481900634648814',
  topics: ['Attentive team', 'On-time arrival', 'Driveway repair', 'Patio construction'],
};

// Reviewers' own words. Long reviews are excerpted; '…' marks every cut.
// Names are shortened to first name + last initial.
export const reviews = [
  {
    name: 'Diana R.',
    text: 'Olmah concrete did an amazing job with fixing up my driveway and doing my patio with stamped concrete!! Definitely recommend',
  },
  {
    name: 'Carmen B.',
    text: 'They were professional, showed up on time, and communicated clearly throughout the entire process. The crew took the time to properly prepare the area before pouring, and the final result turned out smooth, level, and high quality. … they cleaned up the site when the job was done, which I really appreciated.',
  },
  {
    name: 'Yarel',
    text: 'They showed up on time, communicated clearly, and made sure everything was done right. The concrete turned out smooth, strong, and looks amazing. You can tell they take pride in their work and pay attention to the small details.',
  },
  {
    name: 'Google reviewer',
    text: 'Really impressed with the quality of work they did. The crew was professional, respectful, and worked hard to get everything done on time. … They kept me updated throughout the job and answered all my questions.',
  },
  {
    name: 'Roldan H.',
    text: 'Got a patio installed in my back yard. And it turned out great!',
  },
  {
    name: 'Wendy P.',
    text: 'Excellent work on a driveway repair they did for me.',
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

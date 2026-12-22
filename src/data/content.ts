import heelsImg from '../assets/heels.avif';
import flatsImg from '../assets/flats.jpg';

export const BRAND_NAME = 'SOLSTICE';

export const NAV_LINKS = [
  { label: 'Shop', href: '/shop' },
  { label: 'Collections', href: '/services' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

export interface HeroSlide {
  id: number;
  theme: string;
  headlineTop: string;
  headlineEmphasis: string;
  subheading: string;
  description: string;
  image: string;
  alt: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 1,
    theme: 'Everyday Comfort',
    headlineTop: 'EVERY STEP BEGINS',
    headlineEmphasis: 'WITH THE RIGHT CHOICE.',
    subheading: 'Footwear Designed for Comfort, Style & Everyday Performance.',
    description:
      "Discover footwear that brings together modern design, thoughtful craftsmanship, and everyday comfort. Find the right pair for your lifestyle, whether you're heading to work, exploring the outdoors, or enjoying your everyday moments.",
    image:
      'https://images.pexels.com/photos/631988/pexels-photo-631988.jpeg?auto=compress&cs=tinysrgb&w=1920',
    alt: 'A person walking on a wooden park path in casual sneakers and jeans.',
  },
  {
    id: 2,
    theme: 'Sports & Active Living',
    headlineTop: 'BUILT TO MOVE,',
    headlineEmphasis: 'MADE TO PERFORM.',
    subheading: 'Footwear Designed for Comfort, Style & Everyday Performance.',
    description:
      'From morning runs to training sessions, our performance-inspired pairs support every stride with responsive cushioning, secure fits, and durable materials that keep up with active lifestyles.',
    image:
      'https://images.pexels.com/photos/8454904/pexels-photo-8454904.jpeg?auto=compress&cs=tinysrgb&w=1920',
    alt: 'An athlete tying sneakers on a running track during the day.',
  },
  {
    id: 3,
    theme: 'Premium Sneakers',
    headlineTop: 'CONTEMPORARY STYLE,',
    headlineEmphasis: 'CRAFTED FOR THE STREET.',
    subheading: 'Footwear Designed for Comfort, Style & Everyday Performance.',
    description:
      'Elevated silhouettes, refined materials, and considered detailing. Our premium sneaker edits bring contemporary fashion sensibility to the everyday rotation.',
    image:
      'https://images.pexels.com/photos/18155790/pexels-photo-18155790.jpeg?auto=compress&cs=tinysrgb&w=1920',
    alt: 'Close-up of designer sneakers in a studio setting.',
  },
];

export interface AboutImage {
  src: string;
  alt: string;
}

export const ABOUT_IMAGES: AboutImage[] = [
  {
    src: 'https://images.pexels.com/photos/40290857/pexels-photo-40290857.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'A shoemaker crafting leather shoes in a classic workshop.',
  },
  {
    src: 'https://images.pexels.com/photos/5894283/pexels-photo-5894283.jpeg?auto=compress&cs=tinysrgb&w=800',
    alt: 'Top view of a leather artisan at work on shoe crafting.',
  },
];

export interface ServiceCategory {
  id: string;
  title: string;
  description: string;
  image: string;
  alt: string;
}

export const SERVICES: ServiceCategory[] = [
  {
    id: 'casual',
    title: 'Casual Footwear',
    description:
      'Everyday pairs designed for easy movement and all-day comfort, from laid-back weekends to daily commutes.',
    image:
      'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=1000&q=80',
    alt: 'Classic casual low-top shoes styled in warm aesthetic lighting.',
  },
  {
    id: 'sports',
    title: 'Sports & Active Footwear',
    description:
      'Performance-driven designs with supportive fits and cushioning that keep pace with training and active days.',
    image:
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=80',
    alt: 'Dynamic athletic running shoe captured in bold studio lighting.',
  },
  {
    id: 'sneakers',
    title: 'Sneakers',
    description:
      'Contemporary silhouettes and lifestyle edits that bring modern street style to every rotation.',
    image:
      'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1000&q=80',
    alt: 'Neutral-toned modern sneakers styled in clean studio lighting.',
  },
  {
    id: 'formal',
    title: 'Formal Footwear',
    description:
      'Refined dress shoes and polished classics crafted for professional settings and special occasions.',
    image:
      'https://images.pexels.com/photos/38638151/pexels-photo-38638151.jpeg?auto=compress&cs=tinysrgb&w=1000',
    alt: 'Polished black leather formal dress shoes being laced.',
  },
  {
    id: 'heels',
    title: 'Heels',
    description:
      'Sculpted silhouettes and poised profiles that elevate evening looks, celebrations, and statement dressing.',
    image: heelsImg,
    alt: 'Aesthetic women heels styled for evening and occasion wear.',
  },
  {
    id: 'flats',
    title: 'Flats',
    description:
      'Effortless ballet flats, mules, and low-profile essentials tailored for all-day grace and comfort.',
    image: flatsImg,
    alt: 'Tan strapped flat sandals with gold toe-ring detail.',
  },
];

export interface Feature {
  id: string;
  title: string;
  description: string;
}

export const FEATURES: Feature[] = [
  {
    id: 'comfort',
    title: 'Comfort-Focused Approach',
    description:
      'Every pair starts with how it feels — cushioning, fit, and support designed around real movement.',
  },
  {
    id: 'design',
    title: 'Modern Designs',
    description:
      'Contemporary silhouettes and thoughtful detailing that keep your rotation current without chasing fads.',
  },
  {
    id: 'quality',
    title: 'Quality Materials',
    description:
      'Carefully selected leathers, knits, and soles chosen for durability, breathability, and feel.',
  },
  {
    id: 'selection',
    title: 'Wide Product Selection',
    description:
      'From casual to formal, active to lifestyle — a full spectrum of footwear for every occasion.',
  },
  {
    id: 'satisfaction',
    title: 'Customer Satisfaction',
    description:
      'Helpful guidance at every step, so finding the right pair is simple, quick, and satisfying.',
  },
  {
    id: 'support',
    title: 'Reliable Business Support',
    description:
      'Dedicated assistance for retail partners and bulk enquiries, from first conversation to delivery.',
  },
];

export interface ShowcaseSlide {
  id: number;
  image: string;
  alt: string;
  caption: string;
  tag: string;
}

export const SHOWCASE_SLIDES: ShowcaseSlide[] = [
  {
    id: 1,
    image:
      'https://images.pexels.com/photos/35070982/pexels-photo-35070982.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Black leather loafers accented with polished gold hardware.',
    tag: 'Smart Casual',
    caption: 'Tailored ease, from desk to dinner',
  },
  {
    id: 2,
    image:
      'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=1200&q=80',
    alt: 'Sleek pointed-toe stiletto heels photographed in editorial lighting.',
    tag: 'Evening Edit',
    caption: 'Sculpted silhouettes for after hours',
  },
  {
    id: 3,
    image:
      'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=1200&q=80',
    alt: 'Rich tan leather boots with warm tonal texture and sturdy soles.',
    tag: 'Rugged Craft',
    caption: 'Built with character, worn with intent',
  },
  {
    id: 4,
    image:
      'https://images.unsplash.com/photo-1543954789-fafd22de81a0?auto=format&fit=crop&w=1200&q=80',
    alt: 'Minimalist grey suede mules styled on urban pavement.',
    tag: 'Effortless Flats',
    caption: 'Slip-on poise for unhurried days',
  },
  {
    id: 5,
    image:
      'https://images.pexels.com/photos/12659352/pexels-photo-12659352.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Performance running shoes poised on an outdoor track.',
    tag: 'Active Series',
    caption: 'Responsive stride, mile after mile',
  },
  {
    id: 6,
    image:
      'https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=1200&q=80',
    alt: 'Hand-finished brown leather loafers in warm natural light.',
    tag: 'Artisan Edit',
    caption: 'Supple leather, timeless form',
  },
];

export const CONTACT_INFO = {
  address: '142 FC Road, Shivajinagar, Pune, Maharashtra 411004, India',
  phone: '+91 20 2553 0194',
  email: 'hello@solsticefootwear.com',
  hours: 'Mon – Sat: 9:00 AM – 7:00 PM',
};

export const CONTACT_DETAILS = [
  {
    label: 'Address',
    value: CONTACT_INFO.address,
    icon: 'mapPin' as const,
  },
  { label: 'Phone', value: CONTACT_INFO.phone, icon: 'phone' as const },
  { label: 'Email', value: CONTACT_INFO.email, icon: 'mail' as const },
  {
    label: 'Business Hours',
    value: CONTACT_INFO.hours,
    icon: 'clock' as const,
  },
];

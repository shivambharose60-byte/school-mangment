import heroSmartClassroom from '../assets/images/hero_smart_classroom_1798015401751.jpg';
import heroStudentsStudying from '../assets/images/hero_students_studying_1798015402125.jpg';
import heroSchoolBuilding from '../assets/images/hero_school_building_1798015403723.jpg';
import facilityComputerLab from '../assets/images/facility_computer_lab_1798015403146.jpg';
import facilityScienceLab from '../assets/images/facility_science_lab_1798015402833.jpg';
import facilitySportsPlayground from '../assets/images/facility_sports_playground_1798015403018.jpg';
import {
  HomeSlide,
  PublicGalleryPhoto,
  SchoolFacility,
  SiteSettings,
} from '../types/publicSite';

/**
 * Maps stable preset keys stored in Firestore to Vite-bundled local Indian school photos.
 * Using preset keys avoids broken external URLs and survives content-hashed production builds.
 */
export const PRESET_MEDIA_MAP: Record<string, string> = {
  'preset:classroom': heroSmartClassroom,
  'preset:studying': heroStudentsStudying,
  'preset:building': heroSchoolBuilding,
  'preset:computer-lab': facilityComputerLab,
  'preset:science-lab': facilityScienceLab,
  'preset:sports': facilitySportsPlayground,
};

export function resolveSiteMediaUrl(url: string): string {
  if (!url) return '';
  if (url in PRESET_MEDIA_MAP) {
    return PRESET_MEDIA_MAP[url];
  }
  return url;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  schoolName: 'Vidya Prime',
  tagline: 'Modern CBSE Education · Pune',
  aboutHeading: 'Building confident thinkers with values, curiosity & modern learning',
  aboutBody:
    'Vidya Prime School blends strong academic foundations with interactive smart classrooms, hands-on science and computer laboratories, sports coaching, and safe GPS-enabled campus transport. Every child is guided closely by caring educators in a joyful, disciplined environment.',
  principalQuote:
    'Education is not only about scoring well in exams — it is about nurturing curiosity, empathy, and the courage to build a better tomorrow.',
  principalName: 'Dr. Meera Deshmukh, Principal',
  address: 'Survey No. 42, Baner–Pashan Link Road, Pune, Maharashtra 411045',
  phone: '+91 20 6724 8900',
  email: 'admissions@vidyaprime.edu.in',
  officeHours: 'Mon – Sat · 8:30 AM – 3:30 PM IST',
  slidesInitialized: false,
  facilitiesInitialized: false,
  galleryInitialized: false,
};

export const DEFAULT_HOME_SLIDES: HomeSlide[] = [
  {
    id: 'slide-1',
    title: 'Interactive Smart Classrooms for Every Learner',
    subtitle:
      'Digital learning boards, joyful teachers, and personal mentorship from Nursery to Grade 10.',
    ctaLabel: 'Admission Enquiry',
    imageUrl: 'preset:classroom',
    alt: 'Indian teacher explaining a science lesson on an interactive smart board to engaged students',
    order: 1,
    hidden: false,
  },
  {
    id: 'slide-2',
    title: 'Inspiring Students to Study, Discover & Grow',
    subtitle:
      'Sunlit reading halls, collaborative study circles, and strong foundational academics.',
    ctaLabel: 'Admission Enquiry',
    imageUrl: 'preset:studying',
    alt: 'Indian school students studying happily together in a bright school library',
    order: 2,
    hidden: false,
  },
  {
    id: 'slide-3',
    title: 'A Safe, Green & Modern School Campus',
    subtitle:
      'Lush gardens, spacious playgrounds, science labs, and live GPS-tracked school buses.',
    ctaLabel: 'Admission Enquiry',
    imageUrl: 'preset:building',
    alt: 'Modern Indian school building campus with green lawns and students arriving in morning sunlight',
    order: 3,
    hidden: false,
  },
];

export const DEFAULT_FACILITIES: SchoolFacility[] = [
  {
    id: 'fac-smart-classrooms',
    slug: 'smart-classrooms',
    title: 'Smart Classrooms',
    description:
      'Bright, airy rooms fitted with interactive digital boards for visual concept learning.',
    icon: 'monitor',
    accent: 'blue',
    imageUrl: 'preset:classroom',
    order: 1,
    hidden: false,
  },
  {
    id: 'fac-computer-lab',
    slug: 'computer-lab',
    title: 'Computer Lab',
    description:
      'Modern desktop workstations introducing coding, robotics basics, and digital literacy.',
    icon: 'laptop',
    accent: 'indigo',
    imageUrl: 'preset:computer-lab',
    order: 2,
    hidden: false,
  },
  {
    id: 'fac-science-lab',
    slug: 'science-lab',
    title: 'Science Lab',
    description:
      'Safe, supervised physics, chemistry, and biology setups for hands-on experiments.',
    icon: 'flask',
    accent: 'violet',
    imageUrl: 'preset:science-lab',
    order: 3,
    hidden: false,
  },
  {
    id: 'fac-library',
    slug: 'library',
    title: 'Library',
    description:
      'Over 8,000 English, Marathi, and Hindi books in a quiet, sunlit reading hall.',
    icon: 'book',
    accent: 'amber',
    imageUrl: 'preset:studying',
    order: 4,
    hidden: false,
  },
  {
    id: 'fac-sports',
    slug: 'playground-sports',
    title: 'Playground & Sports',
    description:
      'Expansive green field for cricket, football, athletics, yoga, and annual sports meets.',
    icon: 'trophy',
    accent: 'emerald',
    imageUrl: 'preset:sports',
    order: 5,
    hidden: false,
  },
  {
    id: 'fac-bus-gps',
    slug: 'school-bus-gps',
    title: 'School Bus with GPS',
    description:
      'Live GPS-tracked buses with trained drivers, conductors, and instant parent alerts.',
    icon: 'bus',
    accent: 'sky',
    imageUrl: '',
    order: 6,
    hidden: false,
  },
  {
    id: 'fac-cctv',
    slug: 'cctv-security',
    title: 'CCTV Security',
    description:
      '24×7 campus camera coverage, verified visitor gates, and attentive floor staff.',
    icon: 'shield',
    accent: 'coral',
    imageUrl: '',
    order: 7,
    hidden: false,
  },
  {
    id: 'fac-water',
    slug: 'clean-drinking-water',
    title: 'Clean Drinking Water',
    description:
      'RO-purified, chilled, hygienically tested drinking water stations on every floor.',
    icon: 'droplets',
    accent: 'teal',
    imageUrl: '',
    order: 8,
    hidden: false,
  },
  {
    id: 'fac-music-art',
    slug: 'music-art-room',
    title: 'Music & Art Room',
    description:
      'Creative studio for classical music, keyboard, drawing, painting, and stage arts.',
    icon: 'music',
    accent: 'pink',
    imageUrl: '',
    order: 9,
    hidden: false,
  },
];

export const DEFAULT_PUBLIC_GALLERY: PublicGalleryPhoto[] = [
  {
    id: 'gal-1',
    title: 'Interactive Science Class',
    caption: 'Grade 8 students learning human anatomy with our digital smart board.',
    category: 'Classroom',
    imageUrl: 'preset:classroom',
    order: 1,
  },
  {
    id: 'gal-2',
    title: 'Morning Library Circle',
    caption: 'Group study and storytelling session inside the sunlit campus library.',
    category: 'Classroom',
    imageUrl: 'preset:studying',
    order: 2,
  },
  {
    id: 'gal-3',
    title: 'Inter-House Sports Day',
    caption: 'Cricket, football, and sprint practice on the green campus ground.',
    category: 'Sports',
    imageUrl: 'preset:sports',
    order: 3,
  },
  {
    id: 'gal-4',
    title: 'Practical Chemistry Lab',
    caption: 'Supervised hands-on experiments and microscopy for senior students.',
    category: 'Labs',
    imageUrl: 'preset:science-lab',
    order: 4,
  },
  {
    id: 'gal-5',
    title: 'Coding & IT Workshop',
    caption: 'Students building foundational programming skills in the computer lab.',
    category: 'Labs',
    imageUrl: 'preset:computer-lab',
    order: 5,
  },
  {
    id: 'gal-6',
    title: 'Welcome Morning Assembly',
    caption: 'Students arriving across the campus gardens on Foundation Day morning.',
    category: 'Events',
    imageUrl: 'preset:building',
    order: 6,
  },
];

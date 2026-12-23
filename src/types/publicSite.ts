export type SiteLang = 'en' | 'mr' | 'hi';

export type PublicGalleryCategory = 'Classroom' | 'Sports' | 'Events' | 'Labs';

export type FacilityIconKey =
  | 'monitor'
  | 'laptop'
  | 'flask'
  | 'book'
  | 'trophy'
  | 'bus'
  | 'shield'
  | 'droplets'
  | 'music'
  | 'sparkles';

export type FacilityAccent =
  | 'blue'
  | 'violet'
  | 'emerald'
  | 'amber'
  | 'sky'
  | 'pink'
  | 'coral'
  | 'teal'
  | 'indigo';

export type EnquiryStatus = 'New' | 'Contacted' | 'Scheduled' | 'Closed';

export interface HomeSlide {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  imageUrl: string;
  alt: string;
  order: number;
  hidden: boolean;
}

export interface SchoolFacility {
  id: string;
  slug: string;
  title: string;
  description: string;
  icon: FacilityIconKey;
  accent: FacilityAccent;
  imageUrl: string;
  order: number;
  hidden: boolean;
}

export interface PublicGalleryPhoto {
  id: string;
  title: string;
  caption: string;
  category: PublicGalleryCategory;
  imageUrl: string;
  order: number;
}

export interface SiteSettings {
  schoolName: string;
  tagline: string;
  aboutHeading: string;
  aboutBody: string;
  principalQuote: string;
  principalName: string;
  address: string;
  phone: string;
  email: string;
  officeHours: string;
  slidesInitialized: boolean;
  facilitiesInitialized: boolean;
  galleryInitialized: boolean;
}

export interface AdmissionEnquiry {
  id: string;
  parentName: string;
  studentName: string;
  classApplying: string;
  phone: string;
  email: string;
  message: string;
  status: EnquiryStatus;
  createdAtLabel?: string;
}

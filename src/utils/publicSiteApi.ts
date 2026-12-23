import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_FACILITIES,
  DEFAULT_HOME_SLIDES,
  DEFAULT_PUBLIC_GALLERY,
  DEFAULT_SITE_SETTINGS,
} from '../data/publicSiteDefaults';
import { OperationType, db, handleFirestoreError } from '../firebase';
import {
  AdmissionEnquiry,
  EnquiryStatus,
  HomeSlide,
  PublicGalleryPhoto,
  SchoolFacility,
  SiteSettings,
} from '../types/publicSite';

export interface PublicSiteData {
  settings: SiteSettings;
  slides: HomeSlide[];
  facilities: SchoolFacility[];
  gallery: PublicGalleryPhoto[];
}

function makeDocId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now()}-${random}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function formatTimestampLabel(value: unknown): string {
  try {
    if (value && typeof value === 'object' && 'toDate' in value) {
      const date = (value as { toDate: () => Date }).toDate();
      return date.toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  } catch {
    // Ignore formatting failure
  }
  return '';
}

export async function fetchPublicSiteData(): Promise<PublicSiteData> {
  let settings: SiteSettings = { ...DEFAULT_SITE_SETTINGS };
  let slides: HomeSlide[] = DEFAULT_HOME_SLIDES;
  let facilities: SchoolFacility[] = DEFAULT_FACILITIES;
  let gallery: PublicGalleryPhoto[] = DEFAULT_PUBLIC_GALLERY;

  try {
    const [settingsSnap, slidesSnap, facSnap, galSnap] = await Promise.all([
      getDoc(doc(db, 'siteSettings', 'home')),
      getDocs(query(collection(db, 'homeSlides'), limit(20))),
      getDocs(query(collection(db, 'schoolFacilities'), limit(50))),
      getDocs(query(collection(db, 'publicGallery'), limit(60))),
    ]);

    if (settingsSnap.exists()) {
      const raw = settingsSnap.data() as Partial<SiteSettings>;
      settings = {
        ...DEFAULT_SITE_SETTINGS,
        ...raw,
      };
    }

    if (settings.slidesInitialized || !slidesSnap.empty) {
      slides = slidesSnap.docs
        .map((d) => d.data() as HomeSlide)
        .sort((a, b) => a.order - b.order);
    }

    if (settings.facilitiesInitialized || !facSnap.empty) {
      facilities = facSnap.docs
        .map((d) => d.data() as SchoolFacility)
        .sort((a, b) => a.order - b.order);
    }

    if (settings.galleryInitialized || !galSnap.empty) {
      gallery = galSnap.docs
        .map((d) => d.data() as PublicGalleryPhoto)
        .sort((a, b) => a.order - b.order);
    }
  } catch (error) {
    // Gracefully show bundled defaults on public landing if offline or rules not yet deployed
    console.warn('Public site data fell back to bundled defaults:', error);
  }

  return { settings, slides, facilities, gallery };
}

export async function uploadSiteImageFile(file: File, idToken: string): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a PNG, JPG, WebP, or GIF image file.');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('Image must be 15 MB or smaller.');
  }

  const base64Data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read the selected image.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  const resp = await fetch('/api/media/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      mimeType: file.type,
      base64Data,
    }),
  });
  const data = (await resp.json()) as { mediaUrl?: string; error?: string };
  if (!resp.ok || !data.mediaUrl) {
    throw new Error(data.error || 'Image upload failed.');
  }
  return data.mediaUrl;
}

export async function saveSiteSettings(next: SiteSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'siteSettings', 'home'), {
      schoolName: next.schoolName.trim().slice(0, 120) || 'Vidya Prime',
      tagline: next.tagline.trim().slice(0, 160),
      aboutHeading: next.aboutHeading.trim().slice(0, 200),
      aboutBody: next.aboutBody.trim().slice(0, 1500),
      principalQuote: next.principalQuote.trim().slice(0, 500),
      principalName: next.principalName.trim().slice(0, 120),
      address: next.address.trim().slice(0, 300),
      phone: next.phone.trim().slice(0, 40),
      email: next.email.trim().slice(0, 160),
      officeHours: next.officeHours.trim().slice(0, 120),
      slidesInitialized: Boolean(next.slidesInitialized),
      facilitiesInitialized: Boolean(next.facilitiesInitialized),
      galleryInitialized: Boolean(next.galleryInitialized),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'siteSettings/home');
  }
}

export async function ensureCollectionInitialized(
  target: 'slides' | 'facilities' | 'gallery',
  currentSettings: SiteSettings
): Promise<SiteSettings> {
  const already =
    (target === 'slides' && currentSettings.slidesInitialized) ||
    (target === 'facilities' && currentSettings.facilitiesInitialized) ||
    (target === 'gallery' && currentSettings.galleryInitialized);

  if (already) return currentSettings;

  const batch = writeBatch(db);
  if (target === 'slides') {
    for (const s of DEFAULT_HOME_SLIDES) {
      batch.set(doc(db, 'homeSlides', s.id), { ...s, updatedAt: serverTimestamp() });
    }
  } else if (target === 'facilities') {
    for (const f of DEFAULT_FACILITIES) {
      batch.set(doc(db, 'schoolFacilities', f.id), { ...f, updatedAt: serverTimestamp() });
    }
  } else if (target === 'gallery') {
    for (const g of DEFAULT_PUBLIC_GALLERY) {
      batch.set(doc(db, 'publicGallery', g.id), { ...g, updatedAt: serverTimestamp() });
    }
  }

  const nextSettings: SiteSettings = {
    ...currentSettings,
    slidesInitialized: target === 'slides' ? true : currentSettings.slidesInitialized,
    facilitiesInitialized: target === 'facilities' ? true : currentSettings.facilitiesInitialized,
    galleryInitialized: target === 'gallery' ? true : currentSettings.galleryInitialized,
  };

  batch.set(doc(db, 'siteSettings', 'home'), {
    schoolName: nextSettings.schoolName,
    tagline: nextSettings.tagline,
    aboutHeading: nextSettings.aboutHeading,
    aboutBody: nextSettings.aboutBody,
    principalQuote: nextSettings.principalQuote,
    principalName: nextSettings.principalName,
    address: nextSettings.address,
    phone: nextSettings.phone,
    email: nextSettings.email,
    officeHours: nextSettings.officeHours,
    slidesInitialized: nextSettings.slidesInitialized,
    facilitiesInitialized: nextSettings.facilitiesInitialized,
    galleryInitialized: nextSettings.galleryInitialized,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `siteInit/${target}`);
  }
  return nextSettings;
}

export async function saveHomeSlide(slide: Omit<HomeSlide, 'id'> & { id?: string }): Promise<HomeSlide> {
  const id = slide.id && /^[a-zA-Z0-9_-]+$/.test(slide.id) ? slide.id : makeDocId('slide');
  const payload: HomeSlide = {
    id,
    title: slide.title.trim().slice(0, 140),
    subtitle: slide.subtitle.trim().slice(0, 300),
    ctaLabel: slide.ctaLabel.trim().slice(0, 60) || 'Admission Enquiry',
    imageUrl: slide.imageUrl.trim().slice(0, 500),
    alt: slide.alt.trim().slice(0, 200) || slide.title.trim().slice(0, 140),
    order: Math.max(0, Math.min(500, Math.round(slide.order))),
    hidden: Boolean(slide.hidden),
  };
  try {
    await setDoc(doc(db, 'homeSlides', id), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `homeSlides/${id}`);
  }
  return payload;
}

export async function removeHomeSlide(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'homeSlides', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `homeSlides/${id}`);
  }
}

export async function saveSchoolFacility(
  facility: Omit<SchoolFacility, 'id'> & { id?: string }
): Promise<SchoolFacility> {
  const id =
    facility.id && /^[a-zA-Z0-9_-]+$/.test(facility.id) ? facility.id : makeDocId('fac');
  const rawSlug = (facility.slug || facility.title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
  const payload: SchoolFacility = {
    id,
    slug: rawSlug || id,
    title: facility.title.trim().slice(0, 100),
    description: facility.description.trim().slice(0, 260),
    icon: facility.icon,
    accent: facility.accent,
    imageUrl: facility.imageUrl.trim().slice(0, 500),
    order: Math.max(0, Math.min(500, Math.round(facility.order))),
    hidden: Boolean(facility.hidden),
  };
  try {
    await setDoc(doc(db, 'schoolFacilities', id), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `schoolFacilities/${id}`);
  }
  return payload;
}

export async function removeSchoolFacility(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'schoolFacilities', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `schoolFacilities/${id}`);
  }
}

export async function savePublicGalleryPhoto(
  photo: Omit<PublicGalleryPhoto, 'id'> & { id?: string }
): Promise<PublicGalleryPhoto> {
  const id = photo.id && /^[a-zA-Z0-9_-]+$/.test(photo.id) ? photo.id : makeDocId('gal');
  const payload: PublicGalleryPhoto = {
    id,
    title: photo.title.trim().slice(0, 120),
    caption: photo.caption.trim().slice(0, 300),
    category: photo.category,
    imageUrl: photo.imageUrl.trim().slice(0, 500),
    order: Math.max(0, Math.min(1000, Math.round(photo.order))),
  };
  try {
    await setDoc(doc(db, 'publicGallery', id), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `publicGallery/${id}`);
  }
  return payload;
}

export async function removePublicGalleryPhoto(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'publicGallery', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `publicGallery/${id}`);
  }
}

export async function submitAdmissionEnquiry(input: {
  parentName: string;
  studentName: string;
  classApplying: string;
  phone: string;
  email: string;
  message: string;
}): Promise<string> {
  const id = makeDocId('enq');
  try {
    await setDoc(doc(db, 'admissionEnquiries', id), {
      id,
      parentName: input.parentName.trim().slice(0, 120),
      studentName: input.studentName.trim().slice(0, 120),
      classApplying: input.classApplying.trim().slice(0, 60),
      phone: input.phone.trim().slice(0, 24),
      email: input.email.trim().slice(0, 160),
      message: input.message.trim().slice(0, 1000),
      status: 'New',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `admissionEnquiries/${id}`);
  }
  return id;
}

export async function fetchAdmissionEnquiries(): Promise<AdmissionEnquiry[]> {
  try {
    const snap = await getDocs(query(collection(db, 'admissionEnquiries'), limit(100)));
    return snap.docs
      .map((d) => {
        const raw = d.data() as Record<string, unknown>;
        return {
          id: String(raw.id || d.id),
          parentName: String(raw.parentName || ''),
          studentName: String(raw.studentName || ''),
          classApplying: String(raw.classApplying || ''),
          phone: String(raw.phone || ''),
          email: String(raw.email || ''),
          message: String(raw.message || ''),
          status: (raw.status as EnquiryStatus) || 'New',
          createdAtLabel: formatTimestampLabel(raw.createdAt),
        };
      })
      .sort((a, b) => b.id.localeCompare(a.id));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'admissionEnquiries');
  }
}

export async function updateAdmissionEnquiryStatus(
  id: string,
  status: EnquiryStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, 'admissionEnquiries', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `admissionEnquiries/${id}`);
  }
}

export async function removeAdmissionEnquiry(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admissionEnquiries', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `admissionEnquiries/${id}`);
  }
}

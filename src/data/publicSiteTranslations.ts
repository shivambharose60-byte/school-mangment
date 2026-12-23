import { PublicGalleryCategory, SiteLang } from '../types/publicSite';

export interface SiteStrings {
  nav: {
    about: string;
    facilities: string;
    gallery: string;
    admissions: string;
    login: string;
  };
  hero: {
    enquiryBtn: string;
    exploreFacilities: string;
    prevSlide: string;
    nextSlide: string;
  };
  slideCopy: Record<string, { title: string; subtitle: string; cta: string }>;
  about: {
    kicker: string;
    stats: Array<{ value: string; label: string }>;
  };
  facilities: {
    kicker: string;
    heading: string;
    subtitle: string;
  };
  facilityCopy: Record<string, { title: string; description: string }>;
  gallery: {
    kicker: string;
    heading: string;
    subtitle: string;
    filters: Record<'All' | PublicGalleryCategory, string>;
    empty: string;
    close: string;
  };
  enquiry: {
    kicker: string;
    heading: string;
    subtitle: string;
    parentName: string;
    studentName: string;
    classApplying: string;
    phone: string;
    email: string;
    message: string;
    submit: string;
    submitting: string;
    successTitle: string;
    successBody: string;
    sendAnother: string;
    validationError: string;
    contactTitle: string;
    addressLabel: string;
    phoneLabel: string;
    emailLabel: string;
    hoursLabel: string;
  };
  footer: {
    note: string;
    portalLink: string;
  };
}

export const SITE_TRANSLATIONS: Record<SiteLang, SiteStrings> = {
  en: {
    nav: {
      about: 'About',
      facilities: 'Facilities',
      gallery: 'Gallery',
      admissions: 'Admissions',
      login: 'Login',
    },
    hero: {
      enquiryBtn: 'Admission Enquiry',
      exploreFacilities: 'Explore Facilities',
      prevSlide: 'Previous slide',
      nextSlide: 'Next slide',
    },
    slideCopy: {
      'slide-1': {
        title: 'Interactive Smart Classrooms for Every Learner',
        subtitle:
          'Digital learning boards, joyful teachers, and personal mentorship from Nursery to Grade 10.',
        cta: 'Admission Enquiry',
      },
      'slide-2': {
        title: 'Inspiring Students to Study, Discover & Grow',
        subtitle:
          'Sunlit reading halls, collaborative study circles, and strong foundational academics.',
        cta: 'Admission Enquiry',
      },
      'slide-3': {
        title: 'A Safe, Green & Modern School Campus',
        subtitle:
          'Lush gardens, spacious playgrounds, science labs, and live GPS-tracked school buses.',
        cta: 'Admission Enquiry',
      },
    },
    about: {
      kicker: 'About Our School',
      stats: [
        { value: '18+ Years', label: 'Academic Excellence' },
        { value: '22 : 1', label: 'Student–Teacher Ratio' },
        { value: '9+ Labs', label: 'Modern Facilities & Studios' },
        { value: '100% GPS', label: 'Tracked Campus Bus Fleet' },
      ],
    },
    facilities: {
      kicker: 'Campus Infrastructure',
      heading: 'School Facilities',
      subtitle:
        'Purpose-built spaces designed for joyful learning, safety, creativity, and holistic growth.',
    },
    facilityCopy: {
      'smart-classrooms': {
        title: 'Smart Classrooms',
        description:
          'Bright, airy rooms fitted with interactive digital boards for visual concept learning.',
      },
      'computer-lab': {
        title: 'Computer Lab',
        description:
          'Modern desktop workstations introducing coding, robotics basics, and digital literacy.',
      },
      'science-lab': {
        title: 'Science Lab',
        description:
          'Safe, supervised physics, chemistry, and biology setups for hands-on experiments.',
      },
      library: {
        title: 'Library',
        description:
          'Over 8,000 English, Marathi, and Hindi books in a quiet, sunlit reading hall.',
      },
      'playground-sports': {
        title: 'Playground & Sports',
        description:
          'Expansive green field for cricket, football, athletics, yoga, and annual sports meets.',
      },
      'school-bus-gps': {
        title: 'School Bus with GPS',
        description:
          'Live GPS-tracked buses with trained drivers, conductors, and instant parent alerts.',
      },
      'cctv-security': {
        title: 'CCTV Security',
        description:
          '24×7 campus camera coverage, verified visitor gates, and attentive floor staff.',
      },
      'clean-drinking-water': {
        title: 'Clean Drinking Water',
        description:
          'RO-purified, chilled, hygienically tested drinking water stations on every floor.',
      },
      'music-art-room': {
        title: 'Music & Art Room',
        description:
          'Creative studio for classical music, keyboard, drawing, painting, and stage arts.',
      },
    },
    gallery: {
      kicker: 'Campus Life',
      heading: 'Photo Gallery',
      subtitle: 'Glimpses from our classrooms, sports ground, events, and laboratories.',
      filters: {
        All: 'All Photos',
        Classroom: 'Classroom',
        Sports: 'Sports',
        Events: 'Events',
        Labs: 'Labs',
      },
      empty: 'No photos in this category yet.',
      close: 'Close photo viewer',
    },
    enquiry: {
      kicker: 'Admissions 2027–28',
      heading: 'Admission Enquiry',
      subtitle:
        'Share your child’s details and our admissions team will contact you for a campus visit.',
      parentName: 'Parent / Guardian Name',
      studentName: 'Student Name',
      classApplying: 'Class Applying For',
      phone: 'Mobile Number',
      email: 'Email Address (optional)',
      message: 'Message or Questions',
      submit: 'Submit Enquiry',
      submitting: 'Submitting...',
      successTitle: 'Enquiry Received!',
      successBody:
        'Thank you for reaching out to Vidya Prime. Our admissions coordinator will contact you shortly.',
      sendAnother: 'Submit Another Enquiry',
      validationError: 'Please enter parent name, student name, and a valid phone number.',
      contactTitle: 'Visit Our Campus',
      addressLabel: 'Address',
      phoneLabel: 'Phone',
      emailLabel: 'Email',
      hoursLabel: 'Office Hours',
    },
    footer: {
      note: 'Vidya Prime School · Shaping curious minds with strong values.',
      portalLink: 'Staff, Parent & Student Login',
    },
  },
  mr: {
    nav: {
      about: 'आमच्याबद्दल',
      facilities: 'सुविधा',
      gallery: 'गॅलरी',
      admissions: 'प्रवेश',
      login: 'लॉगिन',
    },
    hero: {
      enquiryBtn: 'प्रवेश चौकशी',
      exploreFacilities: 'सुविधा पहा',
      prevSlide: 'मागील छायाचित्र',
      nextSlide: 'पुढील छायाचित्र',
    },
    slideCopy: {
      'slide-1': {
        title: 'प्रत्येक विद्यार्थ्यासाठी स्मार्ट वर्गखोल्या',
        subtitle: 'डिजिटल बोर्ड, अनुभवी शिक्षक आणि नर्सरी ते इयत्ता १० वी पर्यंत वैयक्तिक मार्गदर्शन.',
        cta: 'प्रवेश चौकशी',
      },
      'slide-2': {
        title: 'अभ्यास, जिज्ञासा आणि सर्वांगीण विकास',
        subtitle: 'प्रशस्त वाचनालय, सहकार्यात्मक अभ्यास आणि मजबूत शैक्षणिक पाया.',
        cta: 'प्रवेश चौकशी',
      },
      'slide-3': {
        title: 'सुरक्षित, हिरवेगार आणि आधुनिक शाळा परिसर',
        subtitle: 'सुंदर उद्याने, क्रीडांगण, प्रयोगशाळा आणि जीपीएस ट्रॅक केलेल्या स्कूल बस.',
        cta: 'प्रवेश चौकशी',
      },
    },
    about: {
      kicker: 'आमच्या शाळेबद्दल',
      stats: [
        { value: '१८+ वर्षे', label: 'शैक्षणिक उत्कृष्टता' },
        { value: '२२ : १', label: 'विद्यार्थी–शिक्षक प्रमाण' },
        { value: '९+ सुविधा', label: 'आधुनिक प्रयोगशाळा व कक्ष' },
        { value: '१००% जीपीएस', label: 'सुरक्षित स्कूल बस सेवा' },
      ],
    },
    facilities: {
      kicker: 'शाळेतील पायाभूत सुविधा',
      heading: 'शाळेच्या सुविधा',
      subtitle: 'आनंददायी शिक्षण, सुरक्षितता, कला आणि सर्वांगीण विकासासाठी सुसज्ज कक्ष.',
    },
    facilityCopy: {
      'smart-classrooms': {
        title: 'स्मार्ट वर्गखोल्या',
        description: 'संकल्पना सहज समजण्यासाठी इंटरअॅक्टिव्ह डिजिटल बोर्डसह हवेशीर वर्गखोल्या.',
      },
      'computer-lab': {
        title: 'संगणक प्रयोगशाळा',
        description: 'कोडिंग, डिजिटल कौशल्य आणि तंत्रज्ञान शिक्षणासाठी आधुनिक संगणक.',
      },
      'science-lab': {
        title: 'विज्ञान प्रयोगशाळा',
        description: 'भौतिकशास्त्र, रसायनशास्त्र व जीवशास्त्र प्रयोगांसाठी सुरक्षित सुसज्ज प्रयोगशाळा.',
      },
      library: {
        title: 'वाचनालय',
        description: 'शांत व प्रकाशीत कक्षात मराठी, हिंदी व इंग्रजीतील ८,००० हून अधिक पुस्तके.',
      },
      'playground-sports': {
        title: 'क्रीडांगण व खेळ',
        description: 'क्रिकेट, फुटबॉल, अॅथलेटिक्स आणि योगासनांसाठी प्रशस्त हिरवेगार मैदान.',
      },
      'school-bus-gps': {
        title: 'जीपीएस स्कूल बस',
        description: 'प्रशिक्षित चालक व वाहकांसह लाईव्ह जीपीएस ट्रॅकिंग आणि पालकांना त्वरित सूचना.',
      },
      'cctv-security': {
        title: 'सीसीटीव्ही सुरक्षा',
        description: 'संपूर्ण परिसरात २४×७ कॅमेरे, सुरक्षित प्रवेशद्वार व दक्ष सुरक्षा रक्षक.',
      },
      'clean-drinking-water': {
        title: 'शुद्ध पिण्याचे पाणी',
        description: 'प्रत्येक मजल्यावर आरओ शुद्धीकरण आणि नियमित तपासलेले थंड पिण्याचे पाणी.',
      },
      'music-art-room': {
        title: 'संगीत व कला कक्ष',
        description: 'गायन, कीबोर्ड, चित्रकला, रंगकाम आणि नाट्यकलेसाठी स्वतंत्र स्टुडिओ.',
      },
    },
    gallery: {
      kicker: 'परिसर जीवन',
      heading: 'छायाचित्र गॅलरी',
      subtitle: 'वर्गखोल्या, क्रीडांगण, उपक्रम आणि प्रयोगशाळांमधील काही खास क्षण.',
      filters: {
        All: 'सर्व फोटो',
        Classroom: 'वर्गखोल्या',
        Sports: 'क्रीडा',
        Events: 'कार्यक्रम',
        Labs: 'प्रयोगशाळा',
      },
      empty: 'या विभागात अद्याप फोटो नाहीत.',
      close: 'फोटो बंद करा',
    },
    enquiry: {
      kicker: 'प्रवेश २०२७–२८',
      heading: 'प्रवेश चौकशी अर्ज',
      subtitle: 'आपल्या पाल्याची माहिती पाठवा; आमचा प्रवेश विभाग आपल्याशी त्वरित संपर्क साधेल.',
      parentName: 'पालकाचे पूर्ण नाव',
      studentName: 'विद्यार्थ्याचे पूर्ण नाव',
      classApplying: 'प्रवेशासाठी इयत्ता',
      phone: 'मोबाईल क्रमांक',
      email: 'ईमेल पत्ता (ऐच्छिक)',
      message: 'संदेश किंवा प्रश्न',
      submit: 'चौकशी पाठवा',
      submitting: 'पाठवत आहे...',
      successTitle: 'चौकशी प्राप्त झाली!',
      successBody:
        'विद्या प्राईमशी संपर्क साधल्याबद्दल धन्यवाद. आमचा प्रवेश विभाग लवकरच संपर्क साधेल.',
      sendAnother: 'नवीन चौकशी पाठवा',
      validationError: 'कृपया पालकाचे नाव, विद्यार्थ्याचे नाव आणि वैध मोबाईल क्रमांक भरा.',
      contactTitle: 'शाळेला भेट द्या',
      addressLabel: 'पत्ता',
      phoneLabel: 'फोन',
      emailLabel: 'ईमेल',
      hoursLabel: 'कार्यालयीन वेळ',
    },
    footer: {
      note: 'विद्या प्राईम स्कूल · मूल्ये आणि आधुनिक ज्ञानाची सुसंगत जोड.',
      portalLink: 'शिक्षक, पालक व विद्यार्थी लॉगिन',
    },
  },
  hi: {
    nav: {
      about: 'हमारे बारे में',
      facilities: 'सुविधाएँ',
      gallery: 'गैलरी',
      admissions: 'प्रवेश',
      login: 'लॉगिन',
    },
    hero: {
      enquiryBtn: 'प्रवेश पूछताछ',
      exploreFacilities: 'सुविधाएँ देखें',
      prevSlide: 'पिछली तस्वीर',
      nextSlide: 'अगली तस्वीर',
    },
    slideCopy: {
      'slide-1': {
        title: 'हर विद्यार्थी के लिए स्मार्ट क्लासरूम',
        subtitle: 'डिजिटल बोर्ड, अनुभवी शिक्षक और नर्सरी से कक्षा 10 तक व्यक्तिगत मार्गदर्शन।',
        cta: 'प्रवेश पूछताछ',
      },
      'slide-2': {
        title: 'पढ़ाई, जिज्ञासा और समग्र विकास की प्रेरणा',
        subtitle: 'उजाला पुस्तकालय, सहयोगात्मक अध्ययन और मजबूत शैक्षणिक नींव।',
        cta: 'प्रवेश पूछताछ',
      },
      'slide-3': {
        title: 'सुरक्षित, हरा-भरा और आधुनिक स्कूल परिसर',
        subtitle: 'खुले मैदान, आधुनिक प्रयोगशालाएँ और लाइव जीपीएस स्कूल बस सेवा।',
        cta: 'प्रवेश पूछताछ',
      },
    },
    about: {
      kicker: 'हमारे विद्यालय के बारे में',
      stats: [
        { value: '18+ वर्ष', label: 'शैक्षणिक उत्कृष्टता' },
        { value: '22 : 1', label: 'छात्र–शिक्षक अनुपात' },
        { value: '9+ सुविधाएँ', label: 'आधुनिक लैब व स्टूडियो' },
        { value: '100% जीपीएस', label: 'ट्रैक की गई स्कूल बसें' },
      ],
    },
    facilities: {
      kicker: 'परिसर अवसंरचना',
      heading: 'विद्यालय की सुविधाएँ',
      subtitle: 'आनंददायक शिक्षा, सुरक्षा, रचनात्मकता और सर्वांगीण विकास के लिए सुसज्जित परिसर।',
    },
    facilityCopy: {
      'smart-classrooms': {
        title: 'स्मार्ट क्लासरूम',
        description: 'दृश्य और सरल शिक्षा के लिए इंटरैक्टिव डिजिटल बोर्ड से युक्त हवादार कमरे।',
      },
      'computer-lab': {
        title: 'कंप्यूटर लैब',
        description: 'कोडिंग, डिजिटल साक्षरता और तकनीक सीखने के लिए आधुनिक डेस्कटॉप कंप्यूटर।',
      },
      'science-lab': {
        title: 'विज्ञान प्रयोगशाला',
        description: 'भौतिकी, रसायन व जीव विज्ञान के सुरक्षित प्रायोगिक कार्य हेतु आधुनिक लैब।',
      },
      library: {
        title: 'पुस्तकालय',
        description: 'शांत और रोशन हॉल में अंग्रेजी, हिंदी और मराठी की 8,000 से अधिक पुस्तकें।',
      },
      'playground-sports': {
        title: 'खेल मैदान व खेलकूद',
        description: 'क्रिकेट, फुटबॉल, एथलेटिक्स, योग और वार्षिक खेल आयोजनों के लिए हरा मैदान।',
      },
      'school-bus-gps': {
        title: 'जीपीएस स्कूल बस',
        description: 'प्रशिक्षित चालक व परिचालक के साथ लाइव जीपीएस ट्रैकिंग और तुरंत सूचना।',
      },
      'cctv-security': {
        title: 'सीसीटीवी सुरक्षा',
        description: 'पूरे परिसर में 24×7 कैमरे, सुरक्षित प्रवेश द्वार और सतर्क कर्मचारी।',
      },
      'clean-drinking-water': {
        title: 'स्वच्छ पेयजल',
        description: 'हर मंजिल पर आरओ शुद्धिकरण और नियमित जांच किया हुआ ठंडा पेयजल।',
      },
      'music-art-room': {
        title: 'संगीत व कला कक्ष',
        description: 'शास्त्रीय संगीत, कीबोर्ड, चित्रकला, पेंटिंग और मंच कला हेतु स्टूडियो।',
      },
    },
    gallery: {
      kicker: 'परिसर जीवन',
      heading: 'फोटो गैलरी',
      subtitle: 'हमारी कक्षाओं, खेल मैदान, आयोजनों और प्रयोगशालाओं की झलकियाँ।',
      filters: {
        All: 'सभी फोटो',
        Classroom: 'कक्षाएँ',
        Sports: 'खेल',
        Events: 'आयोजन',
        Labs: 'प्रयोगशालाएँ',
      },
      empty: 'इस श्रेणी में अभी कोई फोटो नहीं है।',
      close: 'फोटो व्यूअर बंद करें',
    },
    enquiry: {
      kicker: 'प्रवेश 2027–28',
      heading: 'प्रवेश पूछताछ',
      subtitle: 'अपने बच्चे की जानकारी साझा करें; हमारी प्रवेश टीम आपसे शीघ्र संपर्क करेगी।',
      parentName: 'अभिभावक का नाम',
      studentName: 'विद्यार्थी का नाम',
      classApplying: 'प्रवेश हेतु कक्षा',
      phone: 'मोबाइल नंबर',
      email: 'ईमेल पता (वैकल्पिक)',
      message: 'संदेश या प्रश्न',
      submit: 'पूछताछ भेजें',
      submitting: 'भेजा जा रहा है...',
      successTitle: 'पूछताछ प्राप्त हुई!',
      successBody:
        'विद्या प्राइम से संपर्क करने के लिए धन्यवाद। हमारी प्रवेश टीम जल्द ही आपसे संपर्क करेगी।',
      sendAnother: 'नई पूछताछ भेजें',
      validationError: 'कृपया अभिभावक का नाम, विद्यार्थी का नाम और सही मोबाइल नंबर दर्ज करें।',
      contactTitle: 'हमारे परिसर पधारें',
      addressLabel: 'पता',
      phoneLabel: 'फोन',
      emailLabel: 'ईमेल',
      hoursLabel: 'कार्यालय समय',
    },
    footer: {
      note: 'विद्या प्राइम स्कूल · मूल्यों और आधुनिक शिक्षा का संगम।',
      portalLink: 'स्टाफ, अभिभावक व छात्र लॉगिन',
    },
  },
};

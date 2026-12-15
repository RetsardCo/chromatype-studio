import type {
  AnnouncementSection,
  BenefitsBentoSection,
  CtaBannerSection,
  EventsStripSection,
  FeatureCardsSection,
  FooterSection,
  HeroCenteredSection,
  HeroSplitSection,
  MockupSection,
  MockupSectionType,
  NavbarSection,
  TestimonialsSection,
  WebsiteMockup,
} from '../types/mockup';

let sectionCounter = 0;

export function makeSectionId(prefix: string): string {
  sectionCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${sectionCounter}`;
}

export interface SectionCatalogItem {
  type: MockupSectionType;
  name: string;
  category: 'Navigation' | 'Hero' | 'Content' | 'Social Proof' | 'Conversion' | 'Footer';
  description: string;
}

export const SECTION_CATALOG: SectionCatalogItem[] = [
  {
    type: 'announcement',
    name: 'Announcement Ribbon',
    category: 'Navigation',
    description: 'Slim top bar for dates, admissions status, or campus notices.',
  },
  {
    type: 'navbar',
    name: 'Navigation Header',
    category: 'Navigation',
    description: 'Brand mark, 4–5 nav links, and secondary/primary action buttons.',
  },
  {
    type: 'hero-split',
    name: 'Split Hero + Media',
    category: 'Hero',
    description: 'Two-column hero with eyebrow, headline, dual CTAs, and showcase card.',
  },
  {
    type: 'hero-centered',
    name: 'Centered Hero',
    category: 'Hero',
    description: 'Centered display headline, concise pitch, dual CTAs, and wide visual frame.',
  },
  {
    type: 'feature-cards',
    name: '3-Column Feature Cards',
    category: 'Content',
    description: 'Visual cards with preview art, track/feature tags, and learn-more links.',
  },
  {
    type: 'benefits-bento',
    name: 'Benefits & 2×2 Stats Bento',
    category: 'Content',
    description: 'Checklist + faculty/user quote paired with 4 bold metric tiles.',
  },
  {
    type: 'events-strip',
    name: 'Calendar / Events Strip',
    category: 'Content',
    description: 'Horizontal 3-card schedule with date badges, categories, and venues.',
  },
  {
    type: 'testimonials',
    name: 'Quotes & Testimonials',
    category: 'Social Proof',
    description: '3-column quote grid for student, user, or stakeholder feedback.',
  },
  {
    type: 'cta-banner',
    name: 'Call-to-Action Banner',
    category: 'Conversion',
    description: 'High-contrast rounded banner with dual conversion buttons.',
  },
  {
    type: 'footer',
    name: 'Multi-Column Footer',
    category: 'Footer',
    description: 'Dark footer with brand summary, 3 link columns, and legal bar.',
  },
];

export function createDefaultSection(type: MockupSectionType): MockupSection {
  switch (type) {
    case 'announcement': {
      const s: AnnouncementSection = {
        id: makeSectionId('announcement'),
        type: 'announcement',
        visible: true,
        surfaceTone: 'accent',
        leftText: 'New Cohort Open (AY 2026–2027) • HCI Prototype Showcase: October 18',
        rightText: 'Student Portal • Naga City Campus',
      };
      return s;
    }
    case 'navbar': {
      const s: NavbarSection = {
        id: makeSectionId('navbar'),
        type: 'navbar',
        visible: true,
        surfaceTone: 'surface',
        brandMark: 'CT',
        brandName: 'Studio Project',
        brandSubtitle: 'HCI • USER-CENTERED DESIGN',
        links: ['Overview', 'Features', 'Research', 'Schedule', 'Contact'],
        secondaryCta: 'Demo',
        primaryCta: 'Get Started',
      };
      return s;
    }
    case 'hero-split': {
      const s: HeroSplitSection = {
        id: makeSectionId('hero-split'),
        type: 'hero-split',
        visible: true,
        surfaceTone: 'canvas',
        eyebrow: 'HUMAN-COMPUTER INTERACTION • PROTOTYPE',
        headline: 'Design Clear Interfaces & Ship Real User Flows',
        description:
          'Craft accessible color systems, legible typography scales, and structured page layouts tested directly with real users.',
        primaryCta: 'Explore Prototype',
        secondaryCta: 'View Case Study',
        highlights: ['WCAG AA Verified', 'Responsive Grid', 'Interactive Flow'],
        media: {
          illustration: 'lab-monitors',
          caption: 'Usability Testing Lab — Room 204',
          badgeText: 'Sprint 01 →',
        },
      };
      return s;
    }
    case 'hero-centered': {
      const s: HeroCenteredSection = {
        id: makeSectionId('hero-centered'),
        type: 'hero-centered',
        visible: true,
        surfaceTone: 'canvas',
        eyebrow: 'DESIGN SYSTEM • COMPONENT ARCHITECTURE',
        headline: 'Every Screen Built from Verified Tokens',
        description:
          'Turn your palette, modular type scale, and spacing grid into consistent product pages without guesswork.',
        primaryCta: 'Launch Workspace',
        secondaryCta: 'Read Documentation',
        media: {
          illustration: 'ui-dashboard',
          caption: 'Interactive Component Preview',
          badgeText: 'Live Tokens',
        },
      };
      return s;
    }
    case 'feature-cards': {
      const s: FeatureCardsSection = {
        id: makeSectionId('feature-cards'),
        type: 'feature-cards',
        visible: true,
        surfaceTone: 'surface',
        eyebrow: 'CORE CAPABILITIES',
        heading: 'Three Pillars of Great UX',
        subheading:
          'From visual hierarchy and contrast checking to rapid wireframing, each stage builds on measurable usability.',
        cards: [
          {
            id: makeSectionId('card'),
            tag: 'PILLAR 01 • SYSTEMS',
            title: 'Structured Color & Contrast',
            description:
              'Balance 60/30/10 surface hierarchy with WCAG AA/AAA verified ink combinations.',
            linkText: 'Inspect Tokens →',
            media: { illustration: 'code-editor' },
          },
          {
            id: makeSectionId('card'),
            tag: 'PILLAR 02 • VISUAL',
            title: 'Expressive Type & Media',
            description:
              'Pair clear display headings with comfortable reading measure and focal visuals.',
            linkText: 'View Specimen →',
            media: { illustration: 'scene-3d' },
          },
          {
            id: makeSectionId('card'),
            tag: 'PILLAR 03 • TESTING',
            title: 'Wireframes & Prototyping',
            description:
              'Iterate layout order fast before locking final copy, imagery, and interaction states.',
            linkText: 'Open Flow →',
            media: { illustration: 'wireframe-sketch' },
          },
        ],
      };
      return s;
    }
    case 'benefits-bento': {
      const s: BenefitsBentoSection = {
        id: makeSectionId('benefits-bento'),
        type: 'benefits-bento',
        visible: true,
        surfaceTone: 'canvas',
        eyebrow: 'WHY THIS APPROACH WORKS',
        heading: 'Learn by Building Real Tested Interfaces',
        benefits: [
          {
            id: makeSectionId('ben'),
            title: 'Accessible by Default',
            description: 'Contrast ratios and readable type sizes are enforced before handoff.',
          },
          {
            id: makeSectionId('ben'),
            title: 'Consistent Component Rhythm',
            description: 'Shared radius, shadow, and 4px grid spacing keep every card cohesive.',
          },
          {
            id: makeSectionId('ben'),
            title: 'Portfolio-Ready Artifacts',
            description: 'Export crisp vector SVGs and 2× PNGs directly for class critiques.',
          },
        ],
        quoteText:
          '"Good interface design makes the user\'s next action effortless before they even read the instructions."',
        quoteAuthor: '— HCI Studio Critique Rubric',
        stats: [
          {
            id: makeSectionId('stat'),
            value: '4.5:1+',
            title: 'WCAG AA Target',
            description: 'Minimum contrast across primary body text and buttons.',
            tone: 'accent',
          },
          {
            id: makeSectionId('stat'),
            value: '60/30/10',
            title: 'Color Ratio',
            description: 'Balanced neutral canvas, card surface, and brand accent.',
            tone: 'surface',
          },
          {
            id: makeSectionId('stat'),
            value: '100%',
            title: 'Token Linked',
            description: 'Every section updates live when you tweak your design sheet.',
            tone: 'surface',
          },
          {
            id: makeSectionId('stat'),
            value: 'SVG + PNG',
            title: 'Instant Export',
            description: 'Ready for slides, documentation, and peer review.',
            tone: 'secondary',
          },
        ],
      };
      return s;
    }
    case 'events-strip': {
      const s: EventsStripSection = {
        id: makeSectionId('events'),
        type: 'events-strip',
        visible: true,
        surfaceTone: 'surface',
        eyebrow: 'UPCOMING MILESTONES',
        heading: 'Workshops, Critiques & Demos',
        actionLabel: 'View Full Calendar',
        events: [
          {
            id: makeSectionId('ev'),
            month: 'OCT',
            day: '18',
            tag: 'WORKSHOP',
            title: 'Design System & Palette Critique',
            meta: 'Fri • 9:00 AM • Innovation Lab',
          },
          {
            id: makeSectionId('ev'),
            month: 'NOV',
            day: '06',
            tag: 'USABILITY',
            title: 'Think-Aloud Prototype Testing',
            meta: 'Wed • 1:30 PM • HCI Studio Room',
          },
          {
            id: makeSectionId('ev'),
            month: 'NOV',
            day: '22',
            tag: 'SHOWCASE',
            title: 'Final Website Mockup Expo',
            meta: 'Sat • 10:00 AM • Main Auditorium',
          },
        ],
      };
      return s;
    }
    case 'testimonials': {
      const s: TestimonialsSection = {
        id: makeSectionId('testimonials'),
        type: 'testimonials',
        visible: true,
        surfaceTone: 'canvas',
        eyebrow: 'USER FEEDBACK',
        heading: 'Validated by Real Participants',
        items: [
          {
            id: makeSectionId('testi'),
            quote:
              'Finding the right track and downloading the syllabus took less than ten seconds during our usability test.',
            author: 'Mara Villanueva',
            role: 'BSEMC 3rd Year Student',
          },
          {
            id: makeSectionId('testi'),
            quote:
              'High-contrast typography and clear card grouping made the schedule effortless to scan on mobile.',
            author: 'Jethro Ramirez',
            role: 'HCI Peer Reviewer',
          },
          {
            id: makeSectionId('testi'),
            quote:
              'Switching from wireframe to high-fidelity tokens helped our team spot hierarchy issues early.',
            author: 'Camille Santos',
            role: 'UX Capstone Lead',
          },
        ],
      };
      return s;
    }
    case 'cta-banner': {
      const s: CtaBannerSection = {
        id: makeSectionId('cta'),
        type: 'cta-banner',
        visible: true,
        surfaceTone: 'accent',
        eyebrow: 'NEXT STEP',
        heading: 'Ready to Ship Your Interactive Prototype?',
        description:
          'Lock in your verified palette and typography scale, then export clean SVG and PNG mockups for review.',
        primaryCta: 'Start Project',
        secondaryCta: 'Download Brief',
      };
      return s;
    }
    case 'footer': {
      const s: FooterSection = {
        id: makeSectionId('footer'),
        type: 'footer',
        visible: true,
        surfaceTone: 'dark',
        brandMark: 'CT',
        brandName: 'Studio Project',
        description:
          'Designed with modular typography, accessible color contrast, and human-centered layout structure.',
        addressLine: 'HCI Design Lab • Academic Campus',
        columns: [
          {
            id: makeSectionId('col'),
            heading: 'Product',
            links: ['Overview', 'Features', 'Accessibility', 'Changelog'],
          },
          {
            id: makeSectionId('col'),
            heading: 'Resources',
            links: ['Design Sheet', 'Type Scale', 'Usability Guide', 'FAQ'],
          },
          {
            id: makeSectionId('col'),
            heading: 'Connect',
            links: ['Campus Studio', 'Office Hours', 'Mon–Fri • 8 AM – 5 PM'],
          },
        ],
        copyright: '© 2026 HCI Design Studio Project',
        legalLinks: ['Privacy Policy', 'Accessibility Statement', 'Terms'],
      };
      return s;
    }
  }
}

export interface MockupTemplateMeta {
  id: string;
  name: string;
  description: string;
  recommendedPresetId?: string;
  createMockup: () => WebsiteMockup;
}

function createBiscastAcademicMockup(): WebsiteMockup {
  return {
    id: 'mockup-biscast-academic',
    title: 'BISCAST Game Dev Landing',
    templateId: 'academic-landing',
    fidelity: 'high-fi',
    sections: [
      {
        id: makeSectionId('announcement'),
        type: 'announcement',
        visible: true,
        surfaceTone: 'accent',
        leftText: 'BSEMC Admissions Open (AY 2026–2027) • BISCAST 48-Hour Game Jam: October 18',
        rightText: 'Student Portal • Peñafrancia Ave., Naga City',
      },
      {
        id: makeSectionId('navbar'),
        type: 'navbar',
        visible: true,
        surfaceTone: 'surface',
        brandMark: 'BG',
        brandName: 'BISCAST Game Dev',
        brandSubtitle: 'BISCAST • COLLEGE OF ARTS & SCIENCES',
        links: ['Tracks', 'Curriculum', 'Showcase', 'Events', 'Contact'],
        secondaryCta: 'Showcase',
        primaryCta: 'Apply Now',
      },
      {
        id: makeSectionId('hero-split'),
        type: 'hero-split',
        visible: true,
        surfaceTone: 'canvas',
        eyebrow: 'BISCAST • NAGA CITY, CAMARINES SUR',
        headline: 'Build Worlds, Code Engines & Ship Real Games',
        description:
          "Under BISCAST's Bachelor of Science in Entertainment and Multimedia Computing (BSEMC), students master gameplay programming, 3D art, and interactive design from prototype to playable release.",
        primaryCta: 'Explore BSEMC Track',
        secondaryCta: 'Watch Student Showcase',
        highlights: ['4-Year BSEMC Degree', 'AACCUP Accredited', 'Unity, Godot & Blender'],
        media: {
          illustration: 'lab-monitors',
          caption: 'BISCAST Computing Lab — Peñafrancia Ave., Naga City',
          badgeText: 'Game Jam 2026 →',
        },
      },
      {
        id: makeSectionId('feature-cards'),
        type: 'feature-cards',
        visible: true,
        surfaceTone: 'surface',
        eyebrow: 'BSEMC CORE CURRICULUM',
        heading: 'Three Pillars of Game Development',
        subheading:
          'From writing clean C# and C++ game loops to sculpting 3D worlds and balancing level mechanics, every semester builds toward shipped student games.',
        cards: [
          {
            id: makeSectionId('card'),
            tag: 'TRACK 01 • CODE',
            title: 'Game Programming & Engines',
            description:
              'C#, C++, gameplay systems, physics, AI behavior, and cross-platform builds in Unity, Godot, and Unreal.',
            linkText: 'Explore Track →',
            media: { illustration: 'code-editor' },
          },
          {
            id: makeSectionId('card'),
            tag: 'TRACK 02 • 3D & ART',
            title: '3D Modeling & Game Art',
            description:
              'Character modeling, PBR texturing, UV unwrapping, rigging, and real-time lighting in Blender & studio pipelines.',
            linkText: 'Explore Track →',
            media: { illustration: 'scene-3d' },
          },
          {
            id: makeSectionId('card'),
            tag: 'TRACK 03 • DESIGN',
            title: 'Game Design & Prototyping',
            description:
              'Level layout, core loops, UI/UX, narrative systems, and rapid playtesting from paper prototype to release.',
            linkText: 'Explore Track →',
            media: { illustration: 'wireframe-sketch' },
          },
        ],
      },
      {
        id: makeSectionId('benefits-bento'),
        type: 'benefits-bento',
        visible: true,
        surfaceTone: 'canvas',
        eyebrow: 'WHY BSEMC AT BISCAST',
        heading: 'Learn by Building Real Playable Projects',
        benefits: [
          {
            id: makeSectionId('ben'),
            title: 'Studio-Grade Computer Labs',
            description:
              'Hands-on lab sessions using industry game engines, 3D tools, and version control.',
          },
          {
            id: makeSectionId('ben'),
            title: 'Game Jams & Community Projects',
            description:
              'Collaborate in 48-hour game jams and build interactive tools for local Bicol partners.',
          },
          {
            id: makeSectionId('ben'),
            title: 'Portfolio-Ready by Graduation',
            description:
              'Finish your 4-year degree with playable prototypes, 3D reels, and a shipped capstone game.',
          },
        ],
        quoteText:
          '"Great games happen when code, art, and storytelling click together — we train Bicolano creators to build all three."',
        quoteAuthor: '— BISCAST BSEMC Game Development Faculty',
        stats: [
          {
            id: makeSectionId('stat'),
            value: '4 Years',
            title: 'BSEMC Degree',
            description: 'CHED-aligned Game Dev & Animation track.',
            tone: 'accent',
          },
          {
            id: makeSectionId('stat'),
            value: '3+ Engines',
            title: 'Industry Toolstack',
            description: 'Unity, Godot, Unreal & Blender 3D.',
            tone: 'surface',
          },
          {
            id: makeSectionId('stat'),
            value: '100%',
            title: 'Capstone Driven',
            description: 'Ship a full playable game before graduation.',
            tone: 'surface',
          },
          {
            id: makeSectionId('stat'),
            value: 'Naga City',
            title: 'Camarines Sur Campus',
            description: 'Peñafrancia Avenue • Accessible state college.',
            tone: 'secondary',
          },
        ],
      },
      {
        id: makeSectionId('events-strip'),
        type: 'events-strip',
        visible: true,
        surfaceTone: 'surface',
        eyebrow: 'CAMPUS CALENDAR',
        heading: 'Game Jams, Workshops & Expos',
        actionLabel: 'View Full Calendar',
        events: [
          {
            id: makeSectionId('ev'),
            month: 'OCT',
            day: '18',
            tag: 'GAME JAM',
            title: 'BISCAST 48-Hour Game Jam',
            meta: 'Fri–Sun, 9:00 AM • Innovation Lab',
          },
          {
            id: makeSectionId('ev'),
            month: 'NOV',
            day: '06',
            tag: 'WORKSHOP',
            title: '3D Asset & Shader Bootcamp',
            meta: 'Wed, 1:30 PM • Multimedia Room 2',
          },
          {
            id: makeSectionId('ev'),
            month: 'NOV',
            day: '22',
            tag: 'SHOWCASE',
            title: 'BSEMC Student Game Expo',
            meta: 'Sat, 10:00 AM • BISCAST Auditorium',
          },
        ],
      },
      {
        id: makeSectionId('cta-banner'),
        type: 'cta-banner',
        visible: true,
        surfaceTone: 'accent',
        eyebrow: 'ADMISSIONS AY 2026–2027',
        heading: 'Ready to Start Building Games at BISCAST?',
        description:
          "Join Bicol's community of student game programmers, 3D artists, and interactive designers at BISCAST Naga City.",
        primaryCta: 'Apply for BSEMC',
        secondaryCta: 'Download Curriculum',
      },
      {
        id: makeSectionId('footer'),
        type: 'footer',
        visible: true,
        surfaceTone: 'dark',
        brandMark: 'BG',
        brandName: 'BISCAST Game Dev',
        description:
          'Bicol State College of Applied Sciences and Technology — BS in Entertainment and Multimedia Computing (Game Development Track).',
        addressLine: 'Peñafrancia Avenue, Naga City, Camarines Sur 4400',
        columns: [
          {
            id: makeSectionId('col'),
            heading: 'Program Tracks',
            links: ['Game Programming', '3D Modeling & Art', 'Game Design & UI', 'Capstone Showcase'],
          },
          {
            id: makeSectionId('col'),
            heading: 'Admissions',
            links: ['BSEMC Requirements', 'Academic Calendar', 'Campus Tour', 'biscast.edu.ph'],
          },
          {
            id: makeSectionId('col'),
            heading: 'Connect',
            links: ['College of Arts & Sciences', 'Peñafrancia Ave., Naga City', 'Mon–Fri • 8:00 AM – 5:00 PM'],
          },
        ],
        copyright: '© 2026 BISCAST • BSEMC Game Development, Naga City, Philippines',
        legalLinks: ['Privacy Policy', 'Student Handbook', 'Accessibility'],
      },
    ],
  };
}

function createSaasProductMockup(): WebsiteMockup {
  const nav = createDefaultSection('navbar') as NavbarSection;
  nav.brandMark = 'NV';
  nav.brandName = 'NovaFlow';
  nav.brandSubtitle = 'WORKFLOW AUTOMATION';
  nav.links = ['Features', 'Pricing', 'Templates', 'Docs', 'Changelog'];
  nav.secondaryCta = 'Sign In';
  nav.primaryCta = 'Start Free';

  const hero = createDefaultSection('hero-centered') as HeroCenteredSection;
  const features = createDefaultSection('feature-cards') as FeatureCardsSection;
  const testimonials = createDefaultSection('testimonials') as TestimonialsSection;
  const cta = createDefaultSection('cta-banner') as CtaBannerSection;
  const footer = createDefaultSection('footer') as FooterSection;
  footer.brandMark = 'NV';
  footer.brandName = 'NovaFlow';

  return {
    id: 'mockup-saas-product',
    title: 'SaaS Product Landing',
    templateId: 'saas-product',
    fidelity: 'high-fi',
    sections: [
      createDefaultSection('announcement'),
      nav,
      hero,
      features,
      testimonials,
      cta,
      footer,
    ],
  };
}

function createStudentPortfolioMockup(): WebsiteMockup {
  const nav = createDefaultSection('navbar') as NavbarSection;
  nav.brandMark = 'AR';
  nav.brandName = 'Alex Rivera';
  nav.brandSubtitle = 'HCI & PRODUCT DESIGNER';
  nav.links = ['Case Studies', 'Process', 'Skills', 'About'];
  nav.secondaryCta = 'Resume';
  nav.primaryCta = 'Hire Me';

  const hero = createDefaultSection('hero-split') as HeroSplitSection;
  hero.eyebrow = 'PORTFOLIO • HUMAN-CENTERED UX';
  hero.headline = 'Designing Calm, Accessible Digital Products';
  hero.description =
    'Selected academic and client case studies covering user research, wireframing, design systems, and tested frontend prototypes.';
  hero.primaryCta = 'Browse Case Studies';
  hero.secondaryCta = 'Read Process';
  hero.highlights = ['User Research', 'WCAG AA Systems', 'Figma & React'];
  hero.media = {
    illustration: 'ui-dashboard',
    caption: 'Featured Case Study — Campus Portal Redesign',
    badgeText: '2026 Portfolio →',
  };

  const features = createDefaultSection('feature-cards') as FeatureCardsSection;
  features.eyebrow = 'SELECTED WORKS';
  features.heading = 'Featured HCI Case Studies';

  const benefits = createDefaultSection('benefits-bento') as BenefitsBentoSection;
  const cta = createDefaultSection('cta-banner') as CtaBannerSection;
  cta.heading = "Let's Collaborate on Your Next Interface";
  cta.primaryCta = 'Send Message';
  cta.secondaryCta = 'Download CV';

  const footer = createDefaultSection('footer') as FooterSection;
  footer.brandMark = 'AR';
  footer.brandName = 'Alex Rivera';

  return {
    id: 'mockup-student-portfolio',
    title: 'HCI Student Portfolio',
    templateId: 'student-portfolio',
    fidelity: 'high-fi',
    sections: [nav, hero, features, benefits, cta, footer],
  };
}

function createBlankStarterMockup(): WebsiteMockup {
  return {
    id: 'mockup-blank-starter',
    title: 'Custom Website Mockup',
    templateId: 'blank-starter',
    fidelity: 'high-fi',
    sections: [
      createDefaultSection('navbar'),
      createDefaultSection('hero-split'),
      createDefaultSection('footer'),
    ],
  };
}

export const MOCKUP_TEMPLATES: MockupTemplateMeta[] = [
  {
    id: 'academic-landing',
    name: 'Academic / Campus Landing',
    description: '8-section landing page modeled after the BISCAST Game Dev reference.',
    recommendedPresetId: 'biscast-academic',
    createMockup: createBiscastAcademicMockup,
  },
  {
    id: 'saas-product',
    name: 'SaaS / Product Landing',
    description: 'Centered hero, feature showcase, user testimonials, and conversion CTA.',
    recommendedPresetId: 'cupertino-light',
    createMockup: createSaasProductMockup,
  },
  {
    id: 'student-portfolio',
    name: 'HCI Case Study & Portfolio',
    description: 'Personal portfolio with split hero, case study cards, and impact metrics.',
    recommendedPresetId: 'kyoto-editorial',
    createMockup: createStudentPortfolioMockup,
  },
  {
    id: 'blank-starter',
    name: 'Minimal 3-Block Starter',
    description: 'Clean Navbar + Hero + Footer so students can build step-by-step from scratch.',
    createMockup: createBlankStarterMockup,
  },
];

export function createInitialMockup(): WebsiteMockup {
  return createBiscastAcademicMockup();
}

import type { DesignSystem } from './designSystem';

export type MockupFidelity = 'high-fi' | 'wireframe';

export type MockupIllustrationId =
  | 'lab-monitors'
  | 'code-editor'
  | 'scene-3d'
  | 'wireframe-sketch'
  | 'ui-dashboard'
  | 'campus-abstract';

export interface MockupMedia {
  illustration: MockupIllustrationId;
  customDataUrl?: string;
  caption?: string;
  badgeText?: string;
}

export type SectionSurfaceTone = 'auto' | 'canvas' | 'surface' | 'accent' | 'dark';

export type MockupSectionType =
  | 'announcement'
  | 'navbar'
  | 'hero-split'
  | 'hero-centered'
  | 'feature-cards'
  | 'benefits-bento'
  | 'events-strip'
  | 'testimonials'
  | 'cta-banner'
  | 'footer';

interface BaseMockupSection {
  id: string;
  type: MockupSectionType;
  visible: boolean;
  surfaceTone: SectionSurfaceTone;
}

export interface AnnouncementSection extends BaseMockupSection {
  type: 'announcement';
  leftText: string;
  rightText: string;
}

export interface NavbarSection extends BaseMockupSection {
  type: 'navbar';
  brandMark: string;
  brandName: string;
  brandSubtitle: string;
  links: string[];
  secondaryCta: string;
  primaryCta: string;
}

export interface HeroSplitSection extends BaseMockupSection {
  type: 'hero-split';
  eyebrow: string;
  headline: string;
  description: string;
  primaryCta: string;
  secondaryCta: string;
  highlights: string[];
  media: MockupMedia;
}

export interface HeroCenteredSection extends BaseMockupSection {
  type: 'hero-centered';
  eyebrow: string;
  headline: string;
  description: string;
  primaryCta: string;
  secondaryCta: string;
  media: MockupMedia;
}

export interface FeatureCardItem {
  id: string;
  tag: string;
  title: string;
  description: string;
  linkText: string;
  media: MockupMedia;
}

export interface FeatureCardsSection extends BaseMockupSection {
  type: 'feature-cards';
  eyebrow: string;
  heading: string;
  subheading: string;
  cards: FeatureCardItem[];
}

export interface BenefitItem {
  id: string;
  title: string;
  description: string;
}

export interface BentoStatItem {
  id: string;
  value: string;
  title: string;
  description: string;
  tone: 'accent' | 'surface' | 'secondary';
}

export interface BenefitsBentoSection extends BaseMockupSection {
  type: 'benefits-bento';
  eyebrow: string;
  heading: string;
  benefits: BenefitItem[];
  quoteText: string;
  quoteAuthor: string;
  stats: BentoStatItem[];
}

export interface EventCardItem {
  id: string;
  month: string;
  day: string;
  tag: string;
  title: string;
  meta: string;
}

export interface EventsStripSection extends BaseMockupSection {
  type: 'events-strip';
  eyebrow: string;
  heading: string;
  actionLabel: string;
  events: EventCardItem[];
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
}

export interface TestimonialsSection extends BaseMockupSection {
  type: 'testimonials';
  eyebrow: string;
  heading: string;
  items: TestimonialItem[];
}

export interface CtaBannerSection extends BaseMockupSection {
  type: 'cta-banner';
  eyebrow: string;
  heading: string;
  description: string;
  primaryCta: string;
  secondaryCta: string;
}

export interface FooterColumn {
  id: string;
  heading: string;
  links: string[];
}

export interface FooterSection extends BaseMockupSection {
  type: 'footer';
  brandMark: string;
  brandName: string;
  description: string;
  addressLine: string;
  columns: FooterColumn[];
  copyright: string;
  legalLinks: string[];
}

export type MockupSection =
  | AnnouncementSection
  | NavbarSection
  | HeroSplitSection
  | HeroCenteredSection
  | FeatureCardsSection
  | BenefitsBentoSection
  | EventsStripSection
  | TestimonialsSection
  | CtaBannerSection
  | FooterSection;

export interface WebsiteMockup {
  id: string;
  title: string;
  templateId: string;
  fidelity: MockupFidelity;
  sections: MockupSection[];
}

export interface StudioProjectFile {
  version: 1;
  exportedAt: string;
  system: DesignSystem;
  mockup: WebsiteMockup;
}

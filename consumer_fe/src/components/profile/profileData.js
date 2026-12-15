import { Facebook, Globe, Instagram, Linkedin, Music2, Twitter, Youtube } from 'lucide-react';
import { SOCIAL_PLATFORMS } from '../auth/signup/signupStepsData';

export { SOCIAL_PLATFORMS };
export const MAX_SOCIAL_LINKS = SOCIAL_PLATFORMS.length;

// Brand-coloured tiles for each platform; unknown platforms fall back to a neutral globe.
export const SOCIAL_STYLES = {
  Facebook: { icon: Facebook, bg: '#1877F2', fg: '#FFFFFF' },
  Instagram: { icon: Instagram, bg: '#E4405F', fg: '#FFFFFF' },
  LinkedIn: { icon: Linkedin, bg: '#0A66C2', fg: '#FFFFFF' },
  'Twitter / X': { icon: Twitter, bg: '#0B1354', fg: '#FFFFFF' },
  TikTok: { icon: Music2, bg: '#111111', fg: '#FFFFFF' },
  YouTube: { icon: Youtube, bg: '#FF0000', fg: '#FFFFFF' },
};

export const FALLBACK_SOCIAL_STYLE = { icon: Globe, bg: '#EDE8F8', fg: '#3A10CD' };

export function socialHandle(url) {
  try {
    const { pathname, hostname } = new URL(url);
    const segment = pathname.split('/').filter(Boolean).pop();
    return segment ? `@${segment.replace(/^@/, '')}` : hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export const SECTIONS = {
  about: { title: 'Description & tagline', subtitle: 'Tell customers who you are in a sentence or two.' },
  details: { title: 'Basic details', subtitle: 'How customers and Engage360 reach your business.' },
  contact: { title: 'Contact person', subtitle: 'The person we contact about this account.' },
  socials: { title: 'Social links', subtitle: 'Add the pages customers can follow.' },
};

/** Each check names the section that fixes it, so the checklist can open the right drawer. */
export function getCompletenessChecks(profile) {
  return [
    { id: 'logo', label: 'Add a logo', done: Boolean(profile.logo), section: 'logo' },
    { id: 'cover', label: 'Add a cover photo', done: Boolean(profile.cover), section: 'cover' },
    { id: 'description', label: 'Write a description', done: Boolean(profile.description.trim()), section: 'about' },
    { id: 'tagline', label: 'Add a tagline', done: Boolean(profile.tagline.trim()), section: 'about' },
    { id: 'type', label: 'Choose a business type', done: Boolean(profile.businessCategoryId), section: 'details' },
    { id: 'location', label: 'Add your location', done: Boolean(profile.location.trim()), section: 'details' },
    { id: 'whatsapp', label: 'Add a WhatsApp number', done: Boolean(profile.whatsapp.trim()), section: 'details' },
    { id: 'contact', label: 'Add a contact person', done: Boolean(profile.contact.name.trim()), section: 'contact' },
    { id: 'socials', label: 'Link a social account', done: profile.socials.length > 0, section: 'socials' },
  ];
}

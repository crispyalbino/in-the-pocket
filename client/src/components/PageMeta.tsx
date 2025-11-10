import { useEffect } from 'react';
import { useLocation } from 'wouter';

interface PageMetaProps {
  title: string;
  description: string;
  ogImage?: string;
  ogType?: 'website' | 'article' | 'video.other';
  jsonLd?: Record<string, any>;
}

export function PageMeta({
  title,
  description,
  ogImage = '/og-default.png',
  ogType = 'website',
  jsonLd,
}: PageMetaProps) {
  const [location] = useLocation();
  const canonicalUrl = `https://inthepocketshow.com${location}`;
  const fullTitle = title.includes('In The Pocket') ? title : `${title} | In The Pocket`;

  useEffect(() => {
    // Update document title
    document.title = fullTitle;

    // Update or create meta tags
    const updateMetaTag = (name: string, content: string, property?: boolean) => {
      const attribute = property ? 'property' : 'name';
      let tag = document.querySelector(`meta[${attribute}="${name}"]`) as HTMLMetaElement;
      
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attribute, name);
        document.head.appendChild(tag);
      }
      
      tag.setAttribute('content', content);
    };

    // Standard meta tags
    updateMetaTag('description', description);
    
    // OpenGraph tags
    updateMetaTag('og:title', fullTitle, true);
    updateMetaTag('og:description', description, true);
    updateMetaTag('og:type', ogType, true);
    updateMetaTag('og:url', canonicalUrl, true);
    updateMetaTag('og:image', ogImage.startsWith('http') ? ogImage : `https://inthepocketshow.com${ogImage}`, true);
    updateMetaTag('og:site_name', 'In The Pocket', true);
    
    // Twitter Card tags
    updateMetaTag('twitter:card', 'summary_large_image');
    updateMetaTag('twitter:title', fullTitle);
    updateMetaTag('twitter:description', description);
    updateMetaTag('twitter:image', ogImage.startsWith('http') ? ogImage : `https://inthepocketshow.com${ogImage}`);
    
    // Canonical URL
    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);
    
    // JSON-LD structured data
    let script = document.querySelector('script[type="application/ld+json"]');
    
    if (jsonLd) {
      if (!script) {
        script = document.createElement('script');
        script.setAttribute('type', 'application/ld+json');
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(jsonLd);
    } else if (script) {
      // Remove stale JSON-LD when navigating to pages without structured data
      script.remove();
    }
  }, [fullTitle, description, ogImage, ogType, canonicalUrl, jsonLd]);

  return null;
}

// Utility function to generate Organization JSON-LD
export function createOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'In The Pocket',
    description: 'The worlds most electrifying live drumming show, featuring world-class drummers and industry professionals',
    url: 'https://inthepocketshow.com',
    logo: 'https://inthepocketshow.com/logo.png',
    sameAs: [
      'https://www.tiktok.com/@inthepocketshow',
      'https://www.youtube.com/@inthepocketshow',
    ],
  };
}

// Utility function to generate WebSite JSON-LD
export function createWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'In The Pocket',
    description: 'The worlds most electrifying live drumming show',
    url: 'https://inthepocketshow.com',
  };
}

// Utility function to generate VideoObject JSON-LD
export function createVideoSchema(video: {
  title: string;
  description: string;
  thumbnailUrl: string;
  uploadDate: string;
  duration?: string;
  embedUrl?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: video.title,
    description: video.description,
    thumbnailUrl: video.thumbnailUrl,
    uploadDate: video.uploadDate,
    ...(video.duration && { duration: video.duration }),
    ...(video.embedUrl && { embedUrl: video.embedUrl }),
  };
}

// Utility function to generate Event JSON-LD
export function createEventSchema(event: {
  name: string;
  description: string;
  startDate: string;
  location: string;
  image?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.name,
    description: event.description,
    startDate: event.startDate,
    location: {
      '@type': 'VirtualLocation',
      url: event.location,
    },
    ...(event.image && { image: event.image }),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode',
    organizer: {
      '@type': 'Organization',
      name: 'In The Pocket',
      url: 'https://inthepocketshow.com',
    },
  };
}

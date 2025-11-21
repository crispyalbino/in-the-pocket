import { useEffect } from 'react';
import { useLocation } from 'wouter';

interface PageMetaProps {
  title: string;
  description: string;
  ogImage?: string;
  ogType?: 'website' | 'article' | 'video.other';
  jsonLd?: Record<string, any>;
  keywords?: string;
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
}

export function PageMeta({
  title,
  description,
  ogImage = '/og-default.png',
  ogType = 'website',
  jsonLd,
  keywords,
  author,
  publishedTime,
  modifiedTime,
}: PageMetaProps) {
  const [location] = useLocation();
  const canonicalUrl = `https://inthepocketlive.com${location}`;
  const fullTitle = title.includes('In The Pocket') ? title : `${title} | In The Pocket`;

  useEffect(() => {
    // Update document title
    document.title = fullTitle;

    // Track created meta tags for cleanup
    const createdTags: HTMLMetaElement[] = [];

    // Update or create meta tags
    const updateMetaTag = (name: string, content: string, property?: boolean) => {
      const attribute = property ? 'property' : 'name';
      let tag = document.querySelector(`meta[${attribute}="${name}"]`) as HTMLMetaElement;
      
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attribute, name);
        tag.setAttribute('data-page-meta', 'true');
        document.head.appendChild(tag);
        createdTags.push(tag);
      }
      
      tag.setAttribute('content', content);
    };

    // Helper to remove a meta tag
    const removeMetaTag = (name: string, property?: boolean) => {
      const attribute = property ? 'property' : 'name';
      const tag = document.querySelector(`meta[${attribute}="${name}"]`);
      if (tag) {
        tag.remove();
      }
    };

    // Standard meta tags
    updateMetaTag('description', description);
    
    // Optional meta tags - remove if not provided
    if (keywords) {
      updateMetaTag('keywords', keywords);
    } else {
      removeMetaTag('keywords');
    }
    
    if (author) {
      updateMetaTag('author', author);
    } else {
      removeMetaTag('author');
    }
    
    // OpenGraph tags
    updateMetaTag('og:title', fullTitle, true);
    updateMetaTag('og:description', description, true);
    updateMetaTag('og:type', ogType, true);
    updateMetaTag('og:url', canonicalUrl, true);
    updateMetaTag('og:image', ogImage.startsWith('http') ? ogImage : `https://inthepocketlive.com${ogImage}`, true);
    updateMetaTag('og:image:width', '1200', true);
    updateMetaTag('og:image:height', '630', true);
    updateMetaTag('og:site_name', 'In The Pocket', true);
    updateMetaTag('og:locale', 'en_US', true);
    
    // Article-specific meta tags - remove if not article type
    if (ogType === 'article' && publishedTime) {
      updateMetaTag('article:published_time', publishedTime, true);
      if (modifiedTime) {
        updateMetaTag('article:modified_time', modifiedTime, true);
      } else {
        removeMetaTag('article:modified_time', true);
      }
      updateMetaTag('article:author', author || 'In The Pocket', true);
    } else {
      // Remove article tags when not an article
      removeMetaTag('article:published_time', true);
      removeMetaTag('article:modified_time', true);
      removeMetaTag('article:author', true);
    }
    
    // Video-specific meta tags - remove if not video type
    if (ogType === 'video.other') {
      updateMetaTag('og:video:type', 'text/html', true);
    } else {
      removeMetaTag('og:video:type', true);
    }
    
    // Twitter Card tags
    updateMetaTag('twitter:card', 'summary_large_image');
    updateMetaTag('twitter:title', fullTitle);
    updateMetaTag('twitter:description', description);
    updateMetaTag('twitter:image', ogImage.startsWith('http') ? ogImage : `https://inthepocketlive.com${ogImage}`);
    updateMetaTag('twitter:image:alt', fullTitle);
    updateMetaTag('twitter:site', '@inthepocketshow');
    updateMetaTag('twitter:creator', '@inthepocketshow');
    
    // Canonical URL
    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);
    
    // JSON-LD structured data - remove all existing scripts first
    const existingScripts = document.querySelectorAll('script[type="application/ld+json"][data-page-meta="true"]');
    existingScripts.forEach(s => s.remove());
    
    let script: HTMLScriptElement | null = null;
    if (jsonLd) {
      script = document.createElement('script');
      script.setAttribute('type', 'application/ld+json');
      script.setAttribute('data-page-meta', 'true');
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }

    // Cleanup function to remove meta tags on unmount
    return () => {
      // Remove JSON-LD script
      if (script) {
        script.remove();
      }
      // Note: We don't remove meta tags on cleanup as they'll be updated by the next route's PageMeta
      // This prevents flickering and maintains proper meta tags during navigation
    };
  }, [fullTitle, description, ogImage, ogType, canonicalUrl, jsonLd, keywords, author, publishedTime, modifiedTime]);

  return null;
}

// Utility function to generate Organization JSON-LD
export function createOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'In The Pocket',
    description: 'The worlds most electrifying live drumming show, featuring world-class drummers and industry professionals',
    url: 'https://inthepocketlive.com',
    logo: 'https://inthepocketlive.com/logo.png',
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
    url: 'https://inthepocketlive.com',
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
      url: 'https://inthepocketlive.com',
    },
  };
}

// Utility function to generate Breadcrumb JSON-LD
export function createBreadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `https://inthepocketlive.com${item.path}`,
    })),
  };
}

// Utility function to generate Person JSON-LD
export function createPersonSchema(person: {
  name: string;
  description: string;
  image?: string;
  url?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: person.name,
    description: person.description,
    ...(person.image && { image: person.image }),
    ...(person.url && { url: person.url }),
  };
}

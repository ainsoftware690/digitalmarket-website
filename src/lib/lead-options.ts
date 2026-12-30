export const SERVICE_OPTIONS = [
  "Website design & development",
  "E-commerce store",
  "Mobile app",
  "SEO & local SEO",
  "Google & Meta ads",
  "Content & short-form video",
  "AI chatbot & automation",
  "Not sure yet",
] as const;

/** Maps /contact?service=<service slug> to a dropdown option. */
export const SERVICE_OPTION_BY_SLUG: Record<string, (typeof SERVICE_OPTIONS)[number]> = {
  "web-development": "Website design & development",
  "e-commerce-development": "E-commerce store",
  "mobile-app-development": "Mobile app",
  "seo-optimizer": "SEO & local SEO",
  "digital-marketing": "Google & Meta ads",
  "ai-content-video-creation": "Content & short-form video",
  "ai-automation-systems": "AI chatbot & automation",
};


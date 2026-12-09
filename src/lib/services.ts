export const serviceSlugs = ['sites', 'crm', 'retail', 'ai', 'integrations', 'support'] as const;

export type ServiceSlug = (typeof serviceSlugs)[number];

export const relatedWork: Record<ServiceSlug, readonly string[]> = {
  sites: ['yogamammy', 'toloykon', 'hidden', 'ustamaster'],
  crm: ['fitness'],
  retail: ['retail'],
  ai: [],
  integrations: [],
  support: [],
};

export function isServiceSlug(value: string | undefined): value is ServiceSlug {
  return serviceSlugs.some((slug) => slug === value);
}

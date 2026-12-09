import { defaultLocale, localizePath, locales, type Locale } from '../i18n';

export const organizationId = 'https://zairov.kg/#organization';
export const websiteId = 'https://zairov.kg/#website';

export type Crumb = {
  name: string;
  path: string;
};

export type JsonLdNode = Record<string, unknown>;

const prefixedLocales = locales.filter((code) => code !== defaultLocale);

export function stripLocale(pathname: string): string {
  const path = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const slashed = path.endsWith('/') ? path : `${path}/`;

  for (const code of prefixedLocales) {
    if (slashed === `/${code}/`) return '/';
    if (slashed.startsWith(`/${code}/`)) return slashed.slice(code.length + 1);
  }

  return slashed;
}

export function hrefForLocale(site: URL, pathname: string, locale: Locale): string {
  const rest = stripLocale(pathname);
  const localized = localizePath(locale, rest === '/' ? '' : rest);
  return new URL(localized, site).href;
}

export function ogLocale(locale: Locale): string {
  if (locale === 'en') return 'en_US';
  if (locale === 'ky') return 'ky_KG';
  return 'ru_RU';
}

type GraphInput = {
  site: URL;
  locale: Locale;
  pathname: string;
  title: string;
  description: string;
  crumbs: Crumb[];
  orgDescription: string;
  legalName: string;
  founder: string;
  email: string;
  whatsapp: string;
  telegram: string;
  extra?: JsonLdNode[];
};

export function buildGraph(input: GraphInput): JsonLdNode {
  const canonical = new URL(input.pathname, input.site).href;
  const pageId = `${canonical}#webpage`;
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const logo = new URL(`${base}/brand/mark-z.svg`, input.site).href;
  const image = new URL(`${base}/og.png`, input.site).href;
  const home = new URL(`${base}/`, input.site).href;

  const organization: JsonLdNode = {
    '@type': 'ProfessionalService',
    '@id': organizationId,
    name: 'ZAIROV',
    legalName: input.legalName,
    alternateName: ['Заиров', 'Zairov', 'zairov.kg'],
    url: home,
    image,
    logo: {
      '@type': 'ImageObject',
      url: logo,
    },
    description: input.orgDescription,
    slogan: 'Digital Engineering Studio',
    areaServed: { '@type': 'Country', name: 'Kyrgyzstan' },
    address: { '@type': 'PostalAddress', addressCountry: 'KG' },
    founder: { '@type': 'Person', name: input.founder },
    email: input.email,
    telephone: '+996506330633',
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: input.email,
        telephone: '+996506330633',
        areaServed: 'KG',
        availableLanguage: ['Russian', 'Kyrgyz', 'English'],
      },
      {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        url: input.whatsapp,
        availableLanguage: ['Russian', 'Kyrgyz', 'English'],
      },
      {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        url: input.telegram,
      },
    ],
    knowsLanguage: ['ru', 'ky', 'en'],
  };

  const website: JsonLdNode = {
    '@type': 'WebSite',
    '@id': websiteId,
    url: home,
    name: 'ZAIROV',
    publisher: { '@id': organizationId },
    inLanguage: ['ru', 'ky', 'en'],
  };

  const breadcrumb: JsonLdNode = {
    '@type': 'BreadcrumbList',
    '@id': `${canonical}#breadcrumb`,
    itemListElement: input.crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: new URL(crumb.path, input.site).href,
    })),
  };

  const webpage: JsonLdNode = {
    '@type': 'WebPage',
    '@id': pageId,
    url: canonical,
    name: input.title,
    description: input.description,
    isPartOf: { '@id': websiteId },
    about: { '@id': organizationId },
    inLanguage: input.locale,
    breadcrumb: { '@id': `${canonical}#breadcrumb` },
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [organization, website, webpage, breadcrumb, ...(input.extra ?? [])],
  };
}

export function serializeJsonLd(data: JsonLdNode): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

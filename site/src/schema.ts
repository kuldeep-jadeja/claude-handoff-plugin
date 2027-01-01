import type { AstroGlobal } from 'astro';

/** What search engines read about a guide: the article, and its place under the home page. */
export function article(page: Pick<AstroGlobal, 'site' | 'url'>, headline: string, description: string, published = '2027-01-01') {
  const root = new URL('/', page.site).href;
  const url = new URL(page.url.pathname, page.site).href;
  return [
    {
      '@type': 'TechArticle',
      headline,
      description,
      url,
      mainEntityOfPage: url,
      image: `${root}social-preview.png`,
      datePublished: published,
      author: { '@type': 'Person', name: 'Kuldeep Jadeja', url: 'https://github.com/kuldeep-jadeja' },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'handoff', item: root },
        { '@type': 'ListItem', position: 2, name: headline, item: url },
      ],
    },
  ];
}

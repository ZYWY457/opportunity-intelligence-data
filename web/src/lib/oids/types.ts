import type resources from '../../../../data/resources.json';
import type categories from '../../../../standards/categories.json';
import type relations from '../../../../data/relations.json';
import type seo from '../../../../content/seo_pages.json';

export type Resource = (typeof resources.records)[number];
export type Category = (typeof categories.primary_categories)[keyof typeof categories.primary_categories] & { id: string };
export type Relation = (typeof relations.resources)[number];
export type UseCase = (typeof relations.use_cases)[number];
export type SeoPage = (typeof seo.publish_ready_pages)[number];
export type Confidence = 'OFFICIAL' | 'VERIFIED' | 'INFERRED';

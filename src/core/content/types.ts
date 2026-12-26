export type Lang = 'he' | 'en';
export const LANGS: Lang[] = ['he', 'en'];

/** A text that exists in both languages. English may be empty; Hebrew is the fallback. */
export type Localized = { he: string; en: string };
export type Media = { url: string; type: 'image' | 'video' };

export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'boolean'
  | 'select'
  | 'ref' // id of an entry in another collection
  | 'reflist' // several entries of another collection, in a chosen order
  | 'ltext' // one line, Hebrew + English
  | 'ltextarea' // paragraph, Hebrew + English
  | 'media' // one image or video
  | 'medialist' // several; the first one is the main one
  | 'focal'; // one image or video with a focal point

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  help?: string;
  placeholder?: string;
  required?: boolean;
  options?: { value: string; label: string }[];
  ref?: string;
  /** The most entries a 'reflist' may hold. */
  max?: number;
  /** 'image' restricts uploads to images. Default allows images and videos. */
  accept?: 'image';
  /** Fields with the same group sit under one heading in the form. */
  group?: string;
}

export interface Badge {
  text: string;
  tone: 'green' | 'red' | 'blue' | 'gold' | 'gray';
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface Collection {
  key: string;
  /** Hebrew plural, shown in the menu: "ציורים" */
  label: string;
  /** Hebrew singular: "ציור" */
  singular: string;
  /** One plain sentence: what this screen is for. */
  description: string;
  fields: Field[];
  title: (data: any, refs: RefLookup) => string;
  subtitle?: (data: any, refs: RefLookup) => string;
  thumb?: (data: any) => Media | undefined;
  badges?: (data: any) => Badge[];
  /** Boolean fields that can be switched straight from the list. */
  quick?: string[];
  /** A select field that can be changed straight from the list (order status). */
  quickSelect?: string;
  /** One row only, edited as a page (site settings). */
  singleton?: boolean;
  /** Rows are created by the site, not in the admin (orders, subscribers). */
  noCreate?: boolean;
  /** Rows can be moved up and down. */
  sortable?: boolean;
  /** New rows go first instead of last. */
  newestFirst?: boolean;
  csv?: { label: string; value: (data: any, createdAt: string) => string }[];
  searchPlaceholder?: string;
  emptyText: string;
  defaults?: Record<string, unknown>;
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export type RefLookup = (collection: string, id: string) => Record<string, unknown> | undefined;

export interface Entry<T = Record<string, unknown>> {
  id: string;
  collection: string;
  data: T;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export const pick = (v: Localized | undefined | null, lang: Lang): string =>
  (v && (v[lang] || v.he || v.en)) || '';

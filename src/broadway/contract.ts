import type * as React from 'react';

// Pinned verbatim from issue #90. Changing this contract means broadway-template/2.
export const BROADWAY_TEMPLATE_CONTRACT = 'broadway-template/1' as const;

export interface BroadwayFontFace {
  id: string; // unique within the template, e.g. 'encode-sans-700'
  family: string; // CSS family name used by the template's markup
  weight: number; // integer 100–900
  style: 'normal' | 'italic';
  url: string; // new URL('../fonts/<file>.woff2', import.meta.url).href — WOFF2 only, shipped in the package
}

export interface BroadwayInputProperty {
  type: 'string' | 'number';
  title: string; // form label
  description?: string;
  'x-broadway-field': 'text' | 'textarea' | 'image' | 'date' | 'number';
  'x-broadway-placeholder'?: string;
  'x-broadway-rows'?: number; // textarea only
  minimum?: number;
  maximum?: number;
  multipleOf?: number; // number only
}

export interface BroadwayInputSchema {
  type: 'object';
  properties: Record<string, BroadwayInputProperty>; // insertion order = form order
  required: string[];
  additionalProperties: false;
}

interface BroadwayTemplateBase<P> {
  contract: typeof BROADWAY_TEMPLATE_CONTRACT;
  id: string; // MUST equal Broadway's existing template id
  name: string;
  width: number; // canvas px
  height: number;
  inputSchema: BroadwayInputSchema;
  defaultProps: P; // must validate against inputSchema; fictional or already-public content only
  fonts: BroadwayFontFace[]; // every face the render uses; at least one
}

export type BroadwayTemplate<P = Record<string, unknown>> =
  | (BroadwayTemplateBase<P> & { kind: 'html'; renderHtml(props: P): string })
  | (BroadwayTemplateBase<P> & { kind: 'react'; Component: (props: P) => React.ReactElement });

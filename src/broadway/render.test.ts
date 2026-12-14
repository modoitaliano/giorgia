import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Ajv2020 } from 'ajv/dist/2020.js';
import { describe, expect, it } from 'vitest';
import { BROADWAY_TEMPLATE_CONTRACT, broadwayTemplates, type BroadwayTemplate } from './index.js';

// A fixture in the shape of a react template. It checks the render harness only; the eight
// issue #90 Components are added once the Class 4 template source is supplied.
interface FixtureProps {
  title: string;
}

const fixture: BroadwayTemplate<FixtureProps> = {
  contract: BROADWAY_TEMPLATE_CONTRACT,
  id: 'fixture_post',
  name: 'Fixture',
  width: 1080,
  height: 1350,
  inputSchema: {
    type: 'object',
    properties: {
      title: { type: 'string', title: 'Title', 'x-broadway-field': 'text', 'x-broadway-placeholder': 'Headline' },
    },
    required: ['title'],
    additionalProperties: false,
  },
  defaultProps: { title: 'Fixture headline' },
  fonts: [
    {
      id: 'fixture-400',
      family: 'Fixture',
      weight: 400,
      style: 'normal',
      url: 'https://example.invalid/not-used.woff2',
    },
  ],
  kind: 'react',
  Component: (props: FixtureProps) =>
    React.createElement(
      'div',
      { style: { width: 1080, height: 1350, position: 'relative', fontFamily: 'Fixture' } },
      React.createElement('h1', { style: { margin: 0 } }, props.title),
    ),
};

describe('broadway react template render harness', () => {
  it('renders defaultProps at the declared canvas size with inline styles only', () => {
    if (fixture.kind !== 'react') throw new Error('fixture must be a react template');
    const markup = renderToStaticMarkup(fixture.Component(fixture.defaultProps));
    expect(markup).toContain('Fixture headline');
    expect(markup).toContain('width:1080px');
    expect(markup).toContain('height:1350px');
    expect(markup).not.toMatch(/\bclass(Name)?=/);
  });

  it('defaultProps validate against the declared input schema', () => {
    const ajv = new Ajv2020({ allErrors: true, strict: false });
    const validate = ajv.compile(fixture.inputSchema);
    expect(validate(fixture.defaultProps)).toBe(true);
    expect(validate({ title: 'x', extra: 'not allowed' })).toBe(false);
  });
});

describe('broadway templates render', () => {
  it.each(broadwayTemplates.map((template) => [template.id, template] as const))('%s renders defaultProps at its canvas size', (_id, template) => {
    if (template.kind !== 'react') throw new Error('expected a react template');
    const markup = renderToStaticMarkup(template.Component(template.defaultProps));
    expect(markup).toContain(`width:${template.width}px`);
    expect(markup).toContain(`height:${template.height}px`);
    expect(markup).not.toMatch(/\bclass(Name)?=/);
    expect(markup).not.toMatch(/src="\/[^/]/);
    expect(markup).toContain('/assets/mi.svg');
  });
});

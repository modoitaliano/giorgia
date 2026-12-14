import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TemplateModoItalianoGiorgiaYouTubePromoPost } from './TemplateModoItalianoGiorgiaYouTubePromoPost.js';
import { TemplateModoItalianoGiorgiaYouTubePromoStory } from './TemplateModoItalianoGiorgiaYouTubePromoStory.js';
import { TemplateModoItalianoGiorgiaYouTubeThumbnail } from './TemplateModoItalianoGiorgiaYouTubeThumbnail.js';
import { TemplateSanremoPost16x9Giorgia } from './TemplateSanremoPost16x9Giorgia.js';
import { TemplateSanremoStory16x9Giorgia } from './TemplateSanremoStory16x9Giorgia.js';

const render = (element: React.ReactElement): string => renderToStaticMarkup(element);
const repeated = (length: number): string => 'x'.repeat(length);

describe('Giorgia Broadway template branches', () => {
  it('renders promo post title font sizes at and around both thresholds and handles an undefined title', () => {
    const titleMarkup = (title: string | undefined): string => render(React.createElement(
      TemplateModoItalianoGiorgiaYouTubePromoPost,
      { kicker: 'Kicker', title: title as string, premiereDate: 'Date', premiereTimes: 'Times', backgroundImageUrl: '/background.jpg' }
    ));

    expect(titleMarkup(repeated(53))).toContain('font-size:64px');
    expect(titleMarkup(repeated(52))).toContain('font-size:76px');
    expect(titleMarkup(repeated(35))).toContain('font-size:76px');
    expect(titleMarkup(repeated(34))).toContain('font-size:88px');
    expect(titleMarkup(undefined)).toContain('<h1');
  });

  it('renders promo story title font sizes at and around both thresholds and handles an undefined title', () => {
    const titleMarkup = (title: string | undefined): string => render(React.createElement(
      TemplateModoItalianoGiorgiaYouTubePromoStory,
      { kicker: 'Kicker', title: title as string, premiereDate: 'Date', premiereTimes: 'Times', backgroundImageUrl: '/background.jpg' }
    ));

    expect(titleMarkup(repeated(53))).toContain('font-size:78px');
    expect(titleMarkup(repeated(52))).toContain('font-size:92px');
    expect(titleMarkup(repeated(35))).toContain('font-size:92px');
    expect(titleMarkup(repeated(34))).toContain('font-size:108px');
    expect(titleMarkup(undefined)).toContain('<h1');
  });

  it('renders a thumbnail subheader when nonblank and omits it when blank or absent', () => {
    const thumbnailMarkup = (subheader?: string): string => render(React.createElement(
      TemplateModoItalianoGiorgiaYouTubeThumbnail,
      { bottomText: 'Thumbnail title', backgroundImageUrl: '/background.jpg', subheader }
    ));

    expect(thumbnailMarkup('Artist name')).toContain('>Artist name</p>');
    expect(thumbnailMarkup('   ')).not.toContain('font-size:42px');
    expect(thumbnailMarkup()).not.toContain('font-size:42px');
  });

  it('renders Sanremo post artist and song font sizes at and around their thresholds and handles missing values', () => {
    const postMarkup = (artistName: string | undefined, song: string | undefined): string => render(React.createElement(
      TemplateSanremoPost16x9Giorgia,
      { artistName: artistName as string, artistImageUrl: '/artist.jpg', bio: 'Bio', category: 'Category', song: song as string }
    ));

    expect(postMarkup(repeated(18), repeated(25))).toContain('font-size:78px');
    expect(postMarkup(repeated(17), repeated(24))).toContain('font-size:104px');
    expect(postMarkup(repeated(18), repeated(25))).toContain('font-size:38px');
    expect(postMarkup(repeated(18), repeated(24))).toContain('font-size:46px');
    expect(postMarkup(repeated(18), repeated(11))).toContain('font-size:46px');
    expect(postMarkup(repeated(18), repeated(10))).toContain('font-size:58px');
    expect(postMarkup(undefined, undefined)).toContain('<h3');
    expect(postMarkup(undefined, undefined)).toContain('font-size:58px');
  });

  it('renders Sanremo story artist name font sizes around its threshold and handles an undefined name', () => {
    const storyMarkup = (artistName: string | undefined): string => render(React.createElement(
      TemplateSanremoStory16x9Giorgia,
      { artistName: artistName as string, artistImageUrl: '/artist.jpg', bio1: 'First bio', bio2: 'Second bio', category: 'Category', song: 'Song' }
    ));

    expect(storyMarkup(repeated(18))).toContain('font-size:106px');
    expect(storyMarkup(repeated(17))).toContain('font-size:142px');
    expect(storyMarkup(undefined)).toContain('<h3');
    expect(storyMarkup(undefined)).toContain('font-size:142px');
  });
});

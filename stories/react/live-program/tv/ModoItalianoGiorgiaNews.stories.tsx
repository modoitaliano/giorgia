import type { Meta, StoryObj } from '@storybook/html';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { ModoItalianoGiorgiaHeadlines, ModoItalianoGiorgiaMarquee, type ModoItalianoNewsItem } from '../../../../src/scenes/index.js';
import { HARBOR_LIGHT_TV_PROGRAM } from './harbor-light.fixture.js';

const items: ModoItalianoNewsItem[] = [
  { id: '1', category: 'Lanzamientos', title: 'The Lighthouse Keepers estrenan «Harbor Light»', excerpt: 'El nuevo sencillo llega a las radios el viernes.', imageUrl: '/assets/default-og.jpg', backdropUrl: '/assets/default-og.jpg', url: 'https://modoitaliano.fm/lanzamientos/harbor-light' },
  { id: '2', category: 'Noticias', title: 'El faro abre sus puertas para once conciertos junto al mar', excerpt: 'Las entradas ya están agotadas.', imageUrl: '/assets/default-og.jpg', backdropUrl: '/assets/default-og.jpg', url: 'https://modoitaliano.fm/noticias/faro' }
];

const stage = (children: React.ReactNode) => {
  const container = document.createElement('div');
  Object.assign(container.style, { width: '1920px', height: '1080px', position: 'relative', overflow: 'hidden', background: '#33415f' });
  createRoot(container).render(children);
  return container;
};

const meta: Meta = { title: 'React/LiveProgram/TV/ModoItalianoGiorgiaNews', parameters: { layout: 'fullscreen' } };
export default meta;

/** The band of headlines along the bottom edge. */
export const Marquee: StoryObj = { render: () => stage(<ModoItalianoGiorgiaMarquee items={items} />) };

/** The top of the hour: a story over the whole picture, with the song still named. */
export const Headlines: StoryObj = {
  render: () =>
    stage(<ModoItalianoGiorgiaHeadlines programId={HARBOR_LIGHT_TV_PROGRAM} items={items} index={0} song={{ artist: 'The Lighthouse Keepers', title: 'Harbor Light', coverUrl: '/assets/default-og.jpg' }} />)
};

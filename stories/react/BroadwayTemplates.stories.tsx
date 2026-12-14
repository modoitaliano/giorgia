import type { Meta, StoryObj } from '@storybook/html';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { broadwayTemplates } from '../../src/broadway/index';
import type { BroadwayTemplate } from '../../src/broadway/contract';

const meta: Meta = {
  title: 'React/BroadwayTemplates',
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj;

// Renders a template Component with its defaultProps, scaled to fit a 540px-wide preview.
function renderTemplate(template: BroadwayTemplate): HTMLElement {
  if (template.kind !== 'react') throw new Error(`${template.id} is not a react template`);
  const scale = 540 / template.width;
  const frame = document.createElement('div');
  frame.style.width = `${template.width * scale}px`;
  frame.style.height = `${template.height * scale}px`;
  frame.style.overflow = 'hidden';
  const inner = document.createElement('div');
  inner.style.transform = `scale(${scale})`;
  inner.style.transformOrigin = 'top left';
  frame.append(inner);
  createRoot(inner).render(React.createElement(template.Component, template.defaultProps));
  return frame;
}

function story(id: string): Story {
  return {
    render: () => {
      const template = broadwayTemplates.find((candidate) => candidate.id === id);
      if (!template) throw new Error(`unknown Broadway template ${id}`);
      return renderTemplate(template);
    },
  };
}

export const ModoItalianoPost: Story = story('modoitaliano_post');
export const ModoItalianoGiorgiaPost: Story = story('modoitaliano_giorgia_post');
export const ModoItalianoGiorgiaStory: Story = story('modoitaliano_giorgia_story');
export const ModoItalianoGiorgiaYouTubeThumbnail: Story = story('modoitaliano_giorgia_youtube_thumbnail');
export const ModoItalianoGiorgiaYouTubePromoPost: Story = story('modoitaliano_giorgia_youtube_promo_post');
export const ModoItalianoGiorgiaYouTubePromoStory: Story = story('modoitaliano_giorgia_youtube_promo_story');
export const SanremoPost16x9Giorgia: Story = story('sanremo_post_16x9_giorgia');
export const SanremoStory16x9Giorgia: Story = story('sanremo_story_16x9_giorgia');

import type { Meta, StoryObj } from '@storybook/html';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { CronicaChyron } from '../../../../src/components/live-program/tv/CronicaChyron.js';
// The program-widgets Crónica widgets (the ones Alcantara renders) carry the .giorgia-cronica-* classes
// and the Crónica faces shipped in the package's stylesheet.
import '../../../../src/program-widgets/program-widgets.css';
import { CronicaChyron as ProgramCronicaChyron } from '../../../../src/program-widgets/CronicaChyron.js';
import { CronicaReiteramos as ProgramCronicaReiteramos } from '../../../../src/program-widgets/CronicaReiteramos.js';

function frame(node: React.ReactElement): HTMLElement {
  const container = document.createElement('div');
  container.style.width = '1920px';
  container.style.height = '1080px';
  container.style.position = 'relative';
  container.style.background = '#0a0a0a';
  createRoot(container).render(node);
  return container;
}

const meta: Meta = {
  title: 'React/LiveProgram/TV/CronicaChyron',
  parameters: { layout: 'fullscreen' },
  render: (args) => {
    const container = document.createElement('div');
    container.style.width = '1920px';
    container.style.height = '1080px';
    container.style.position = 'relative';
    container.style.background = '#0a0a0a';
    createRoot(container).render(<CronicaChyron {...args} />);
    return container;
  }
};

export default meta;

export const Default: StoryObj = {
  args: {
    text: 'HARBOR LIGHT BROADCAST\nTRANSMISION EN VIVO'
  }
};

// The owner's case (Alana broadcast, #94): the chyron must wrap to 3 lines in the Crónica headline face.
export const OwnerCase: StoryObj = {
  render: () => frame(<ProgramCronicaChyron text='GAULATTI VA POR UN CIGARRO' />)
};

// The program-widgets reiteramos line, for the Crónica italic face check.
export const ProgramWidgetReiteramos: StoryObj = {
  render: () => frame(<ProgramCronicaReiteramos text='REITERAMOS EN HARBOR LIGHT' />)
};

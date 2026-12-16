import { expect, it } from 'vitest';
import { CronicaBackground } from './CronicaBackground.js';
import { CronicaChyron } from './CronicaChyron.js';
import { render } from '../scenes/testing/videoHelpers.js';

it('draws the background panel', async () => {
  const { container } = await render(<CronicaBackground />);
  expect(container.querySelector('.giorgia-cronica-background')).not.toBeNull();
});

it('sets each line of the text as its own chyron line', async () => {
  const { container } = await render(<CronicaChyron text={'URGENTE\nSe cortó la luz'} />);
  const lines = Array.from(container.querySelectorAll('.giorgia-cronica-chyron-line')).map((node) => node.textContent);
  expect(lines).toEqual(['URGENTE', 'Se cortó la luz']);
});

it('shows a single line when the text has no newline', async () => {
  const { container } = await render(<CronicaChyron text='UNA SOLA LÍNEA' />);
  expect(container.querySelectorAll('.giorgia-cronica-chyron-line')).toHaveLength(1);
});

it('renders nothing without text', async () => {
  const empty = await render(<CronicaChyron />);
  expect(empty.container.querySelector('.giorgia-cronica-layer')).toBeNull();
  expect(empty.container.innerHTML).toBe('');
});

import { expect, it } from 'vitest';
import { Ticker } from './Ticker.js';
import { render } from '../scenes/testing/videoHelpers.js';

it('shows the hashtag and the url', async () => {
  const { container } = await render(<Ticker hashtag='#radio' url='modoitaliano.fm' />);
  expect(container.querySelector('.giorgia-ticker-hashtag')!.textContent).toBe('#radio');
  expect(container.querySelector('.giorgia-ticker-url')!.textContent).toBe('modoitaliano.fm');
});

it('renders empty slots when no hashtag or url is given', async () => {
  const { container } = await render(<Ticker />);
  expect(container.querySelector('.giorgia-ticker-hashtag')!.textContent).toBe('');
  expect(container.querySelector('.giorgia-ticker-url')!.textContent).toBe('');
});

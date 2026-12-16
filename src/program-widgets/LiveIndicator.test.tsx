import { expect, it } from 'vitest';
import { LiveIndicator } from './LiveIndicator.js';
import { render } from '../scenes/testing/videoHelpers.js';

it('shows the live badge, animated by default', async () => {
  const { container } = await render(<LiveIndicator />);
  expect(container.querySelector('.giorgia-live-indicator .giorgia-live-badge')!.classList.contains('giorgia-animate')).toBe(true);
});

it('stops the pulse when animation is off', async () => {
  const { container } = await render(<LiveIndicator animate={false} />);
  expect(container.querySelector('.giorgia-live-badge')!.classList.contains('giorgia-animate')).toBe(false);
});

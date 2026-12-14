import type { Meta, StoryObj } from '@storybook/html';
import { render } from '../src/renderer.browser';
import { articleFixture } from './fixtures/article.fixture';
import type { CanonicalArticle } from '../src/types/canonical-article';
import { loadArticlePreviewData } from './preview-data';
import fifthBellLogoUrl from './assets/fifth-bell-placeholder.svg?url';

const meta = {
  title: 'Pages/ArticlePage',
  render: (args) => render(args as typeof articleFixture),
  args: articleFixture
} satisfies Meta<typeof articleFixture>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Byline: Story = {
  parameters: {
    docs: {
      description: {
        story: 'The author uses the same editorial red utilities as category labels, including with previously published CSS.',
      },
    },
  },
  args: {
    authors: [{ name: 'Lucia Rossi', slug: 'lucia-rossi' }],
  },
};

export const MultipleAuthors: Story = {
  args: {
    authors: [
      { name: 'Lucia Rossi', slug: 'lucia-rossi' },
      { name: 'Marco Bianchi', slug: 'marco-bianchi' },
    ],
  },
};

export const LongByline: Story = {
  args: {
    authors: [
      { name: 'Redacción de música y cultura de ModoItaliano', slug: 'redaccion-modoitaliano' },
      { name: 'Lucia Rossi', slug: 'lucia-rossi' },
    ],
  },
};

export const BylineDark: Story = {
  decorators: [(story) => `<div class="dark bg-slate-950 text-slate-100">${story()}</div>`],
  args: {
    mourningMode: true,
    authors: [{ name: 'Lucia Rossi', slug: 'lucia-rossi' }],
  },
};

const sourcePartnerFixture = {
  label: 'Partner outlet',
  name: 'Fifth Bell',
  url: 'https://example.com/fifth-bell',
  logo: { url: fifthBellLogoUrl, alt: 'Fifth Bell', width: 360, height: 80 },
};

export const SourcePartner: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Article with a source-partner banner. The logo is a local placeholder under stories/assets, not a hotlinked partner logo.',
      },
    },
  },
  args: {
    sourcePartner: sourcePartnerFixture,
  },
};

export const SourcePartnerDark: Story = {
  decorators: [(story) => `<div class="dark bg-slate-950 text-slate-100">${story()}</div>`],
  args: {
    sourcePartner: sourcePartnerFixture,
  },
};

export const SourcePartnerLongName: Story = {
  args: {
    sourcePartner: {
      ...sourcePartnerFixture,
      name: 'Un nombre de socio editorial muy largo que debe ajustarse sin empujar el logotipo fuera del banner',
    },
  },
};

export const SourcePartnerNoLogo: Story = {
  args: {
    sourcePartner: { label: sourcePartnerFixture.label, name: sourcePartnerFixture.name, url: sourcePartnerFixture.url },
  },
};

export const Current: Story = {
  loaders: [async () => ({ articlePage: await loadArticlePreviewData() })],
  render: (_args, { loaded }) => render(loaded.articlePage as CanonicalArticle),
  parameters: {
    controls: {
      disable: true
    }
  }
};

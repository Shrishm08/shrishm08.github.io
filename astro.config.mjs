import { defineConfig } from 'astro/config';

// GitHub Actions supplies GITHUB_REPOSITORY. Set PORTFOLIO_REPOSITORY locally
// to preview a project deployment as "owner/repository".
const repository = process.env.PORTFOLIO_REPOSITORY || process.env.GITHUB_REPOSITORY || 'Shrishm08/shrishm08.github.io';
const [owner, name] = (repository || '').split('/');
const userSite = name && name.toLowerCase() === (owner + '.github.io').toLowerCase();

// For a custom domain, set site to that domain and remove base.
export default defineConfig({
  output: 'static',
  site: owner ? 'https://' + owner.toLowerCase() + '.github.io' : undefined,
  base: name && !userSite ? '/' + name : '/',
});



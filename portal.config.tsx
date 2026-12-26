// Flisk Business: its name, its menu and its screens. The frame around them is the kit.
import { lazy } from 'react';
import { BuildingStorefrontIcon, CodeBracketIcon, HomeIcon, LightBulbIcon, DocumentTextIcon, ShieldCheckIcon, WrenchScrewdriverIcon } from '@heroicons/react/24/outline';
import { HomeIcon as HomeSolid, LightBulbIcon as BulbSolid, WrenchScrewdriverIcon as ToolsSolid } from '@heroicons/react/24/solid';
import { definePortal } from './kit/config.ts';
import { SitesProvider, useLive } from './src/sites.tsx';

const site = (name: keyof typeof import('./src/pages/Site.tsx')) => lazy(async () => ({ default: (await import('./src/pages/Site.tsx'))[name] }));

export default definePortal({
  name: 'Flisk Business',
  slug: 'business',
  icon: BuildingStorefrontIcon,
  picture: 'business',
  color: 'orange',
  create: { label: 'Add a site', to: '/new', needsSignIn: true },
  menu: [
    { title: 'Business', isTitleHidden: true, items: [
      { label: 'Home', to: '/', icon: HomeIcon, selectedIcon: HomeSolid, picture: 'websites' },
      { label: 'Example plan', to: '/example', icon: LightBulbIcon, selectedIcon: BulbSolid, picture: 'doc' },
      { label: 'Tools', to: '/tools', icon: WrenchScrewdriverIcon, selectedIcon: ToolsSolid, picture: 'flisk-tools' },
    ] },
  ],
  screens: [
    { path: '/', title: 'Home', page: lazy(() => import('./src/pages/Home.tsx')), words: ['sites', 'start'] },
    { path: '/new', title: 'Add a site', page: lazy(() => import('./src/pages/NewSite.tsx')), words: ['new', 'website'], needsSignIn: true },
    { path: '/look', title: 'Your site', page: lazy(() => import('./src/pages/Look.tsx')), isHidden: true },
    // The screens of a chosen site, and where to choose one (src/site-screens.ts).
    { path: '/site/:id', title: 'Your site', page: site('SiteToday'), needsSignIn: true },
    { path: '/site/:id/customers', title: 'Customers', page: site('SiteCustomers'), needsSignIn: true },
    { path: '/site/:id/found', title: 'Can people find you', page: site('SiteFound'), needsSignIn: true },
    { path: '/customers', title: 'Customers', page: site('Choose'), words: ['emails', 'plan', 'grow'], needsSignIn: true },
    { path: '/found', title: 'Can people find you', page: site('Choose'), words: ['google', 'chatgpt', 'search', 'score'], needsSignIn: true },
    { path: '/example', title: 'Example plan', page: lazy(() => import('./src/pages/Example.tsx')), words: ['customers', 'emails', 'plan'] },
    { path: '/tools', title: 'Tools', page: lazy(() => import('./src/pages/Tools.tsx')), words: ['grow', 'founder', 'analytics', 'email'] },
  ],
  links: [
    { label: 'Source', href: 'https://github.com/flisk-sh/business', icon: CodeBracketIcon },
    { label: 'Privacy', href: 'https://flisk.si/privacy/', icon: ShieldCheckIcon },
    { label: 'Terms', href: 'https://flisk.si/terms/', icon: DocumentTextIcon },
  ],
  around: SitesProvider,
  useLive,
});

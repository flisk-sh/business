// The screens of a chosen site (docs/adr/0002). To add one: a line here, and its line in portal.config.tsx.
import { MagnifyingGlassIcon, SunIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import { MagnifyingGlassIcon as SearchSolid, SunIcon as SunSolid, UserGroupIcon as GroupSolid } from '@heroicons/react/24/solid';
import { defineThings } from '../kit/things.ts';

export const siteScreens = defineThings({ base: '/site', screens: [
  { part: '', label: 'Today', icon: SunIcon, selectedIcon: SunSolid, picture: 'checks' },
  { part: 'customers', label: 'Customers', icon: UserGroupIcon, selectedIcon: GroupSolid, picture: 'grow' },
  { part: 'found', label: 'Can people find you', icon: MagnifyingGlassIcon, selectedIcon: SearchSolid, picture: 'search' },
] });

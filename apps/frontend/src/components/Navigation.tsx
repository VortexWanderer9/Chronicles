'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';

const NAV = [
  { href: '/', label: 'Dashboard', icon: 'grid' },
  { href: '/timeline', label: 'Timeline', icon: 'clock' },
  { href: '/graph', label: 'Knowledge Graph', icon: 'nodes' },
  { href: '/people', label: 'People', icon: 'users' },
  { href: '/dynasties', label: 'Dynasties', icon: 'crown' },
  { href: '/kingdoms', label: 'Kingdoms', icon: 'flag' },
  { href: '/events', label: 'Events', icon: 'bolt' },
  { href: '/places', label: 'Places', icon: 'map' },
  { href: '/documents', label: 'Documents', icon: 'book' },
  { href: '/parties', label: 'Political Parties', icon: 'briefcase' },
  { href: '/archaeology', label: 'Archaeology', icon: 'beaker' },
  { href: '/maps', label: 'Historical Maps', icon: 'compass' },
  { href: '/family', label: 'Family Trees', icon: 'tree' },
  { href: '/sources', label: 'Sources & Citations', icon: 'quote' },
];

const ICONS: Record<string, JSX.Element> = {
  grid: <Path />,
  clock: <Clock />,
  nodes: <Nodes />,
  users: <Users />,
  crown: <Crown />,
  flag: <Flag />,
  bolt: <Bolt />,
  map: <MapPin />,
  book: <Book />,
  briefcase: <Briefcase />,
  beaker: <Beaker />,
  compass: <Compass />,
  tree: <Tree />,
  quote: <Quote />,
};

function base(svg: JSX.Element) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {svg}
    </svg>
  );
}

function Path() {
  return base(
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  );
}
function Clock() { return base(<><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 14" /></>); }
function Nodes() { return base(<><circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M6.5 8L11 16"/><path d="M17.5 8L13 16"/><path d="M7.5 6H16.5"/></>); }
function Users() { return base(<><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></>); }
function Crown() { return base(<path d="M2 19h20M3 19l2-11 4 5 3-8 3 8 4-5 2 11"/>); }
function Flag() { return base(<><path d="M4 22V4"/><path d="M4 4h14l-2 4 2 4H4"/></>); }
function Bolt() { return base(<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>); }
function MapPin() { return base(<><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></>); }
function Book() { return base(<><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></>); }
function Briefcase() { return base(<><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></>); }
function Beaker() { return base(<><path d="M9 3h6"/><path d="M10 3v6L4.5 18.5a2.5 2.5 0 0 0 2.2 3.5h10.6a2.5 2.5 0 0 0 2.2-3.5L14 9V3"/></>); }
function Compass() { return base(<><circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></>); }
function Tree() { return base(<><path d="M12 22v-6"/><path d="M12 16c-4 0-5-3-8-3 2 0 3-3 3-6 2 0 3-3 5-3 2 0 3 3 5 3 0 0 1 3 3 6-3 0-4 3-8 3z"/></>); }
function Quote() { return base(<><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/></>); }

export function Navigation() {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1">
      {NAV.map((item) => {
        const active =
          item.href === '/'
            ? pathname === '/'
            : pathname === item.href || pathname.startsWith(item.href + '/');
        return (
          <Link
            key={item.href}
            href={item.href}
            className={clsx('nav-item', active && 'nav-item-active')}
          >
            {ICONS[item.icon]}
            <span className="text-[13px]">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

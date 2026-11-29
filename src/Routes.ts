export const ROUTES = {
  HOME: '/',
  FEED: '/feed',
  CATALOG: '/catalog',
  ADD: '/add',
  LOGIN: '/login',
} as const;

export type RouteKeyType = keyof typeof ROUTES;

export const withBase = (path: string) => import.meta.env.BASE_URL + path.replace(/^\//, '');

export const IS_PAGES = import.meta.env.MODE === 'pages';

export const DEFAULT_IMAGE = withBase('DefaultImage.jpg');
export const DEFAULT_VIDEO = withBase('DefaultVideo.mp4');


export const formatDate = (value: string | null) =>
  value ? value.split('-').reverse().join('.') : '—';

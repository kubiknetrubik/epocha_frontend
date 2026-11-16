import { Api } from './Api';

export const api = new Api({ baseURL: '' });

export const toProxyUrl = (url: string | null | undefined): string | null =>
  url ? url.replace(/^https?:\/\/[^/]+(?=\/media\/)/, '') : null;

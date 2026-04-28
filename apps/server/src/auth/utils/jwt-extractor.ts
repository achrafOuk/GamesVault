import { ExtractJwt } from 'passport-jwt';
import { Request } from 'express';
import { Socket } from 'socket.io';

type CookieMap = Record<string, string>;

const parseCookieHeader = (cookieHeader?: string): CookieMap => {
  if (!cookieHeader) {
    return {};
  }
  return cookieHeader.split(';').reduce<CookieMap>((acc, part) => {
    const trimmed = part.trim();
    if (!trimmed) {
      return acc;
    }
    const [key, ...rest] = trimmed.split('=');
    if (!key) {
      return acc;
    }
    acc[key] = decodeURIComponent(rest.join('='));
    return acc;
  }, {});
};

const extractors = [
  (request: Request): string | null => request?.cookies?.access_token ?? null,
  ExtractJwt.fromAuthHeaderAsBearerToken(),
];

export const jwtFromRequest = (request: any): string | null => {
  for (const extractor of extractors) {
    const token = extractor(request);
    if (token) return token;
  }
  return null;
};

export const extractJwtFromRequest = (request?: Request): string | null => {
  return jwtFromRequest(request as Request) || null;
};

const wsExtractors = [
  (client: Socket): string | null =>
    typeof client?.handshake?.auth?.token === 'string'
      ? client.handshake.auth.token
      : null,
  (client: Socket): string | null => {
    const headers = client?.handshake?.headers ?? {};
    if (typeof headers.authorization === 'string') {
      return headers.authorization.replace(/^Bearer\s+/i, '');
    }
    return null;
  },
  (client: Socket): string | null => {
    const headers = client?.handshake?.headers ?? {};
    const cookieHeader =
      typeof headers.cookie === 'string' ? headers.cookie : undefined;
    const cookies = parseCookieHeader(cookieHeader);
    return cookies.access_token ?? null;
  },
];

export const extractJwtFromSocket = (client: Socket): string | null => {
  for (const extractor of wsExtractors) {
    const token = extractor(client);
    if (token) return token;
  }
  return null;
};

export const createRequestFromSocket = (client: Socket): Request => {
  const headers = { ...client?.handshake?.headers };
  const token = extractJwtFromSocket(client);
  if (token && !headers.authorization) {
    headers.authorization = `Bearer ${token}`;
  }
  const cookieHeader =
    typeof headers.cookie === 'string' ? headers.cookie : undefined;
  const cookies = parseCookieHeader(cookieHeader);
  return { headers, cookies } as Request;
};

export const extractJwtFromSocketLegacy = (client: Socket): string | null => {
  return extractJwtFromRequest(createRequestFromSocket(client));
};
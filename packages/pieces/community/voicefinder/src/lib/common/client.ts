import { httpClient, HttpError, HttpMethod } from '@activepieces/pieces-common';

async function request<T>({ apiKey, method, path, queryParams, body }: RequestParams): Promise<T> {
  try {
    const response = await httpClient.sendRequest<T>({
      method,
      url: `${VOICEFINDER_BASE_URL}${path}`,
      headers: { 'x-api-key': apiKey },
      queryParams: toQuery({ params: queryParams }),
      body,
    });
    return response.body;
  } catch (error) {
    throw new Error(describeError({ error }));
  }
}

async function download({ apiKey, path, queryParams, body }: DownloadParams): Promise<DownloadedFile> {
  try {
    const response = await httpClient.sendRequest<ArrayBuffer>({
      method: HttpMethod.POST,
      url: `${VOICEFINDER_BASE_URL}${path}`,
      headers: { 'x-api-key': apiKey, 'Content-Type': 'application/json' },
      queryParams: toQuery({ params: queryParams }),
      body,
      responseType: 'arraybuffer',
    });
    const contentType = response.headers?.['content-type'];
    const requestId = response.headers?.['x-request-id'];
    return {
      data: Buffer.from(response.body),
      contentType: typeof contentType === 'string' ? contentType : 'application/octet-stream',
      requestId: typeof requestId === 'string' ? requestId : null,
    };
  } catch (error) {
    throw new Error(describeError({ error }));
  }
}

function compact({ values }: { values: Record<string, unknown> }): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(values).filter(([, value]) => value !== undefined && value !== null && value !== ''),
  );
}

function extensionFor({ contentType }: { contentType: string }): string {
  if (contentType.includes('mpeg') || contentType.includes('mp3')) return 'mp3';
  if (contentType.includes('wav')) return 'wav';
  return 'bin';
}

function toQuery({ params }: { params?: Record<string, QueryValue> }): Record<string, string> {
  return Object.fromEntries(
    Object.entries(params ?? {})
      .filter(([, value]) => value !== undefined && value !== null && value !== '')
      .map(([key, value]) => [key, String(value)]),
  );
}

function describeError({ error }: { error: unknown }): string {
  if (!(error instanceof HttpError)) {
    return error instanceof Error ? error.message : 'Voicefinder request failed';
  }
  const status = error.response.status;
  return `Voicefinder API error ${status}: ${readMessage({ body: error.response.body })}`;
}

function readMessage({ body }: { body: unknown }): string {
  if (typeof body === 'string') return body;
  if (typeof body !== 'object' || body === null) return 'Unknown error';
  if ('detail' in body && typeof body.detail === 'object' && body.detail !== null && 'message' in body.detail && typeof body.detail.message === 'string') {
    return body.detail.message;
  }
  if ('error' in body && typeof body.error === 'object' && body.error !== null && 'message' in body.error && typeof body.error.message === 'string') {
    return body.error.message;
  }
  return JSON.stringify(body);
}

export const VOICEFINDER_BASE_URL = 'https://api.voicefinder.io/v1';

export const voicefinderClient = { request, download, compact, extensionFor };

type QueryValue = string | number | boolean | undefined | null;

type RequestParams = {
  apiKey: string;
  method: HttpMethod;
  path: string;
  queryParams?: Record<string, QueryValue>;
  body?: Record<string, unknown>;
};

type DownloadParams = {
  apiKey: string;
  path: string;
  queryParams?: Record<string, QueryValue>;
  body: Record<string, unknown>;
};

type DownloadedFile = { data: Buffer; contentType: string; requestId: string | null };

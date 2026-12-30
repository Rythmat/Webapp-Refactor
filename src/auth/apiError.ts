/**
 * The API's error text, for raw `fetch` callers: the global error handler
 * answers `{ error }` JSON (some routes `{ message }`), and a few answers are
 * plain text. Null when there's nothing worth showing.
 */
/**
 * The API's reason from an error the generated (axios) client threw: its
 * non-2xx bodies stay the raw text (MusicAtlasContext/api.ts), usually
 * `{ error }` JSON. `fallback` when there's none worth showing.
 */
export const apiErrorMessage = (error: unknown, fallback: string): string => {
  const data = (error as { response?: { data?: unknown } } | null)?.response
    ?.data;
  let body: unknown = data;
  if (typeof data === 'string') {
    const text = data.trim();
    if (!text) return fallback;
    try {
      body = JSON.parse(text);
    } catch {
      return text.length <= 300 ? text : fallback;
    }
  }
  if (body && typeof body === 'object') {
    const { error: reason, message } = body as {
      error?: unknown;
      message?: unknown;
    };
    const text = reason ?? message;
    if (typeof text === 'string' && text.trim()) return text;
  }
  return fallback;
};

export const readApiError = async (
  response: Response,
): Promise<string | null> => {
  const text = (await response.text().catch(() => '')).trim();
  if (!text) return null;
  try {
    const body = JSON.parse(text) as { message?: unknown; error?: unknown };
    const message = body.message ?? body.error;
    return typeof message === 'string' && message.trim() ? message : null;
  } catch {
    return text.length <= 300 ? text : null;
  }
};

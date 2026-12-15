"use server"

import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import NotFound from '@/app/not-found';

export async function callApiWithCookie(path: string, _method: string, arg?: unknown) {
  const isFormData = arg instanceof FormData;

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('transcendence.sid')?.value;
    if(!path.startsWith('/api/'))
        return {ok: false, status: 400, data: null};
    const fullUrl = `http://backend:8000${path}`;

    const headers: Record<string, string> = {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      'X-Forwarded-Proto': 'https',
      ...(token && {
        'Cookie': `transcendence.sid=${encodeURIComponent(token)}`,
      }),
    };

    let bodyContent: string | undefined = undefined;
    if (_method !== 'GET' && _method !== 'HEAD' && arg !== undefined) {
      bodyContent = typeof arg === 'string' ? arg : JSON.stringify(arg);
    }

    const response = await fetch(fullUrl, {
      method: _method,
      headers,
      body: isFormData ? arg : bodyContent,
      cache: 'no-store',
    });

    // Gestion du cookie de session
    const setCookieHeader = response.headers.get('set-cookie');
    if (setCookieHeader) {
      const match = setCookieHeader.match(/transcendence\.sid=([^;]+)/);
      if (match && match[1]) {
        cookieStore.set('transcendence.sid', decodeURIComponent(match[1]), {
          httpOnly: true,
          path: '/',
          sameSite: 'lax',
          secure: true,
        });
      }
    }

    // Lecture du corps de la réponse (même en cas d'erreur 400/500)
    let data = null;
    if (response.status !== 204) {
      const text = await response.text();
      if (text) {
        try {
          data = JSON.parse(text);
        } catch {
          data = { message: text };
        }
      }
    }

    if (!response.ok) {
      console.log(`[callApiWithCookie] Erreur ${response.status} :`, data);
    }

    return {
      ok: response.ok,
      status: response.status,
      data,
    };

  } catch (error: any) {
    if (error?.digest === 'DYNAMIC_SERVER_USAGE') {
      throw error; // 👈 On relance l'erreur pour que Next.js passe la route en dynamique
    }
    console.log("[CRITICAL CATCH] La fonction a planté !", error?.message);
    return {
      ok: false,
      status: 500,
      data: null,
    };
  }
}

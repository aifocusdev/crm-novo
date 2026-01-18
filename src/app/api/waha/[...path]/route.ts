import type { NextRequest} from 'next/server';

import { NextResponse } from 'next/server';

/**
 * WAHA API Proxy
 *
 * Esta rota funciona como proxy entre o cliente e o servidor WAHA,
 * resolvendo problemas de CORS e mantendo a API Key segura no servidor.
 */

const WAHA_API_URL = process.env.NEXT_PUBLIC_WAHA_API_URL || 'http://localhost:3003';
const WAHA_API_KEY = process.env.NEXT_PUBLIC_WAHA_API_KEY || '';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path } = await params;
    const pathStr = path.join('/');
    const url = `${WAHA_API_URL}/api/${pathStr}`;

    // Adiciona query params se houver
    const searchParams = request.nextUrl.searchParams.toString();
    const fullUrl = searchParams ? `${url}?${searchParams}` : url;

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': WAHA_API_KEY,
      },
    });

    // Verifica se há conteúdo para fazer parse
    const text = await response.text();
    if (!text) {
      return new NextResponse(null, { status: response.status });
    }

    const data = JSON.parse(text);
    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    console.error('WAHA Proxy Error (GET):', error);
    return NextResponse.json(
      { error: error.message || 'Erro ao conectar com WAHA' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path } = await params;
    const pathStr = path.join('/');
    const url = `${WAHA_API_URL}/api/${pathStr}`;

    const body = await request.json();

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': WAHA_API_KEY,
      },
      body: JSON.stringify(body),
    });

    // Verifica se há conteúdo para fazer parse
    const text = await response.text();
    if (!text) {
      return new NextResponse(null, { status: response.status });
    }

    const data = JSON.parse(text);
    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    console.error('WAHA Proxy Error (POST):', error);
    return NextResponse.json(
      { error: error.message || 'Erro ao conectar com WAHA' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path } = await params;
    const pathStr = path.join('/');
    const url = `${WAHA_API_URL}/api/${pathStr}`;

    const response = await fetch(url, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': WAHA_API_KEY,
      },
    });

    // DELETE pode retornar 204 No Content ou resposta vazia
    if (response.status === 204 || !response.headers.get('content-type')?.includes('application/json')) {
      return new NextResponse(null, { status: response.status });
    }

    // Tenta fazer parse do JSON apenas se houver conteúdo
    const text = await response.text();
    if (!text) {
      return new NextResponse(null, { status: response.status });
    }

    const data = JSON.parse(text);
    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    console.error('WAHA Proxy Error (DELETE):', error);
    return NextResponse.json(
      { error: error.message || 'Erro ao conectar com WAHA' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path } = await params;
    const pathStr = path.join('/');
    const url = `${WAHA_API_URL}/api/${pathStr}`;

    const body = await request.json();

    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': WAHA_API_KEY,
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    console.error('WAHA Proxy Error (PUT):', error);
    return NextResponse.json(
      { error: error.message || 'Erro ao conectar com WAHA' },
      { status: 500 }
    );
  }
}

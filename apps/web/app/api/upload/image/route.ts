import { NextRequest, NextResponse } from 'next/server';

const API_BASE = (process.env.API_URL || 'http://localhost:4000/api').replace(/\/api$/, '');

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader) {
    return NextResponse.json({ message: 'Thiếu token xác thực' }, { status: 401 });
  }

  try {
    const formData = await request.formData();

    const res = await fetch(`${API_BASE}/api/upload/image`, {
      method: 'POST',
      headers: { Authorization: authHeader },
      body: formData,
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (e: any) {
    return NextResponse.json({ message: 'Lỗi proxy upload: ' + e.message }, { status: 500 });
  }
}

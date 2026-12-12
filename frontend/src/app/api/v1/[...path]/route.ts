import { NextRequest, NextResponse } from "next/server";

async function proxy(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const backendUrl = process.env.BACKEND_INTERNAL_URL?.replace(/\/+$/, "");
  if (!backendUrl) {
    return NextResponse.json(
      { detail: "BACKEND_INTERNAL_URL is not configured." },
      { status: 500 }
    );
  }

  const { path } = await context.params;
  const targetUrl = `${backendUrl}/api/v1/${path.join("/")}${req.nextUrl.search}`;

  const forwardHeaders = new Headers();
  const contentType = req.headers.get("content-type");
  if (contentType) forwardHeaders.set("content-type", contentType);
  const cookie = req.headers.get("cookie");
  if (cookie) forwardHeaders.set("cookie", cookie);
  const xff = req.headers.get("x-forwarded-for");
  if (xff) forwardHeaders.set("x-forwarded-for", xff);

  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  const body = hasBody ? await req.arrayBuffer() : undefined;

  try {
    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers: forwardHeaders,
      body,
      redirect: "manual",
    });

    const responseHeaders = new Headers();
    const upstreamType = upstream.headers.get("content-type");
    if (upstreamType) responseHeaders.set("content-type", upstreamType);

    for (const setCookie of upstream.headers.getSetCookie()) {
      responseHeaders.append("set-cookie", setCookie);
    }

    const resBody = await upstream.arrayBuffer();
    return new NextResponse(resBody, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch (err) {
    return NextResponse.json(
      {
        detail: "Failed to reach backend service.",
        error: err instanceof Error ? err.message : String(err),
      },
      { status: 502 }
    );
  }
}

export const GET = proxy;
export const POST = proxy;
export const PATCH = proxy;
export const PUT = proxy;
export const DELETE = proxy;

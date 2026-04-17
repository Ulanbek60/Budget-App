import { ImageResponse } from "next/og";
import { NextResponse } from "next/server";
import { createElement } from "react";
import { PwaIcon } from "@/lib/pwa-icon";

export const runtime = "edge";

const allowedSizes = new Set([192, 512]);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const size = Number(searchParams.get("size") ?? 192);

  if (!allowedSizes.has(size)) {
    return NextResponse.json(
      { error: "Only 192 and 512 are supported." },
      { status: 400 },
    );
  }

  return new ImageResponse(createElement(PwaIcon, { size }), {
    width: size,
    height: size,
  });
}

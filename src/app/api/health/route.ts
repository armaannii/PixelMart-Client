import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    status: "ok",
    service: "pixelmart-client",
    timestamp: new Date().toISOString(),
  });
}

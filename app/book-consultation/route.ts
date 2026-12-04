import { NextRequest, NextResponse } from "next/server";

export function GET(request: NextRequest) {
  const destination = request.nextUrl.clone();
  destination.pathname = "/consultation";
  if (!destination.searchParams.has("source")) destination.searchParams.set("source", "legacy_booking");
  return NextResponse.redirect(destination, 301);
}

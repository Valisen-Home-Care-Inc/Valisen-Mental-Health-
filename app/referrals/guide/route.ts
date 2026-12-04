import { referralDocumentResponse } from "@/lib/server/referralGuide";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() { return referralDocumentResponse("guide"); }

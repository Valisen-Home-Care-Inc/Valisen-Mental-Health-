import { referralDocumentResponse } from "@/lib/server/referralGuide";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(_request: Request, { params }: { params: Promise<{ document: string }> }) {
  const { document } = await params;
  if (document !== "form" && document !== "poster") return new Response(null, { status: 404 });
  return referralDocumentResponse(document);
}

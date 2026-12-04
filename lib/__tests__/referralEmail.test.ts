import { PDFDocument } from "pdf-lib";
import QRCode from "qrcode";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { clinic } from "@/lib/clinic";
import { referralChannels } from "@/lib/server/referralSettings";
import { GET } from "@/app/referrals/guide/route";
import { GET as resource } from "@/app/referrals/resources/[document]/route";

const { close, createTransport, sendMail } = vi.hoisted(() => ({ close: vi.fn(), createTransport: vi.fn(), sendMail: vi.fn() }));
vi.mock("nodemailer", () => ({ default: { createTransport } }));
import { notifyReferralTeam } from "@/lib/server/referralEmail";

beforeEach(() => {
  vi.stubEnv("GMAIL_USER", "clinic@example.invalid");
  vi.stubEnv("GMAIL_APP_PASSWORD", "synthetic-only");
  createTransport.mockReset().mockReturnValue({ sendMail, close });
  sendMail.mockReset().mockResolvedValue({ accepted: [clinic.email] });
});
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });

it("sends a fixed administrative alert with no patient or provider data", async () => {
  await notifyReferralTeam();
  expect(sendMail).toHaveBeenCalledExactlyOnceWith({
    from: { name: "Valisen intake", address: "clinic@example.invalid" }, to: clinic.email,
    subject: "Referral inbox needs review",
    text: "A new request is in the restricted provider referral queue. Sign in through your usual clinic administration process.",
  });
  expect(createTransport.mock.calls[0][0]).toMatchObject({ requireTLS: true, logger: false, debug: false });
});
it("skips optional email when no mail transport is configured", async () => {
  vi.stubEnv("GMAIL_APP_PASSWORD", "");
  await notifyReferralTeam();
  expect(createTransport).not.toHaveBeenCalled();
});
it("always offers a genuine multi-page downloadable referral guide", async () => {
  const response = await GET();
  expect(response.headers.get("content-type")).toBe("application/pdf");
  expect(response.headers.get("content-disposition")).toContain("attachment");
  const pdf = await PDFDocument.load(await response.arrayBuffer());
  expect(pdf.getPageCount()).toBe(2);
  expect(pdf.getTitle()).toContain("Healthcare Provider Referral Guide");
});
it.each(["form", "poster"])("renders a one-page printable %s with the correct QR destination on the poster", async type => {
  const encoder = vi.spyOn(QRCode, "toBuffer");
  const response = await resource(new Request(clinic.url), { params: Promise.resolve({ document: type }) });
  const pdf = await PDFDocument.load(await response.arrayBuffer());
  expect(pdf.getPageCount()).toBe(1);
  expect(response.headers.get("content-disposition")).toContain(type + ".pdf");
  if (type === "poster") expect(encoder).toHaveBeenCalledWith(clinic.url + "/referrals", expect.objectContaining({ margin: 4 }));
});
it("returns 404 for undocumented files", async () => {
  expect((await resource(new Request(clinic.url), { params: Promise.resolve({ document: "unknown" }) })).status).toBe(404);
});
it("exposes only configured destinations with safe formats", () => {
  vi.stubEnv("REFERRAL_OCEAN_URL", "https://unrelated.example.invalid/clinic");
  vi.stubEnv("REFERRAL_SECURE_FAX", "unknown");
  expect(referralChannels()).toEqual({ ocean: null, fax: null });
  vi.stubEnv("REFERRAL_OCEAN_URL", "https://oceanhealthmap.ca/clinic/example");
  vi.stubEnv("REFERRAL_SECURE_FAX", "(613) 555-0105");
  expect(referralChannels()).toEqual({ ocean: "https://oceanhealthmap.ca/clinic/example", fax: "(613) 555-0105" });
});

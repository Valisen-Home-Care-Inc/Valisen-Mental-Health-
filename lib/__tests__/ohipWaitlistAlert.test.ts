import { afterEach, describe, expect, it, vi } from "vitest";

const { sendMail, close, createTransport } = vi.hoisted(() => {
  const sendMail = vi.fn(async (_message: { subject: string; text: string }) => ({ accepted: ["info@valisenmentalhealth.com"] }));
  const close = vi.fn();
  const createTransport = vi.fn((_options: Record<string, unknown>) => ({ sendMail, close }));
  return { sendMail, close, createTransport };
});
vi.mock("nodemailer", () => ({ default: { createTransport } }));

import { buildOhipWaitlistAlert, sendOhipWaitlistAlert } from "@/lib/server/ohipWaitlistAlert";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("OHIP waitlist staff alert", () => {
  it("links to the admin view and carries no personal or record details", () => {
    const alert = buildOhipWaitlistAlert(new Date("2026-12-08T15:30:00Z"));
    expect(alert.to).toBe("info@valisenmentalhealth.com");
    expect(alert.subject).toBe("New OHIP waitlist registration");
    expect(alert.text).toContain("https://valisenmentalhealth.com/admin/checkpoints/ohip-waitlist");
    expect(alert.text).toContain("does not include the person's name or contact details");
    expect(alert.text).not.toMatch(/@(?!valisen)|\d{3}[-\s]?\d{3}[-\s]?\d{4}|[0-9a-f]{8}-[0-9a-f]{4}/i);
  });

  it("sends over TLS without personal data and closes the connection", async () => {
    vi.stubEnv("GMAIL_USER", "alerts@example.invalid");
    vi.stubEnv("GMAIL_APP_PASSWORD", "synthetic-password");
    await sendOhipWaitlistAlert(new Date("2026-12-08T15:30:00Z"));
    expect(createTransport).toHaveBeenCalledWith(expect.objectContaining({ requireTLS: true, logger: false }));
    expect(sendMail).toHaveBeenCalledTimes(1);
    const message = sendMail.mock.calls[0][0];
    expect(message.subject).toBe("New OHIP waitlist registration");
    expect(close).toHaveBeenCalled();
  });

  it("does nothing when email is not configured and never throws on failure", async () => {
    vi.stubEnv("GMAIL_USER", "");
    await sendOhipWaitlistAlert();
    expect(createTransport).not.toHaveBeenCalled();

    vi.stubEnv("GMAIL_USER", "alerts@example.invalid");
    vi.stubEnv("GMAIL_APP_PASSWORD", "synthetic-password");
    sendMail.mockRejectedValueOnce(new Error("smtp down"));
    await expect(sendOhipWaitlistAlert()).resolves.toBeUndefined();
    expect(close).toHaveBeenCalled();
  });
});

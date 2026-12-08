import { afterEach, describe, expect, it, vi } from "vitest";
import { getPsychologyTodaySeal, getTeamPsychologyTodaySeal, parseSealResponse } from "@/lib/psychologyTodaySeal";

const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>').toString("base64");
const jsonp = `sxcallback(${JSON.stringify({
  badgeId: "13",
  name: "Verified by Psychology Today",
  image: { content: svg, dimensions: { width: "160", height: "64" } },
})});`;

describe("parseSealResponse", () => {
  it("reads the JSONP seal into a data URI with its size and profile link", () => {
    expect(parseSealResponse(jsonp, "123456")).toEqual({
      src: `data:image/svg+xml;base64,${svg}`,
      width: 160,
      height: 64,
      profileUrl: "https://www.psychologytoday.com/profile/123456",
    });
  });

  it("rejects error bodies, malformed JSON and non-base64 content", () => {
    expect(parseSealResponse('{"errors":["Seal for profile with id 1 is not available"]}', "1")).toBeNull();
    expect(parseSealResponse("sxcallback(nope)", "1")).toBeNull();
    expect(
      parseSealResponse(
        JSON.stringify({ image: { content: '"><script>', dimensions: { width: 1, height: 1 } } }),
        "1",
      ),
    ).toBeNull();
  });
});

describe("getPsychologyTodaySeal", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("shows nothing and makes no request without a valid profile ID", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(getPsychologyTodaySeal(undefined)).resolves.toBeNull();
    await expect(getPsychologyTodaySeal("12a/../x")).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows nothing when Psychology Today does not verify the profile", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 404 })));
    await expect(getPsychologyTodaySeal("123456")).resolves.toBeNull();
  });

  it("requests the given profile with the configured badge style", async () => {
    vi.stubEnv("PSYCHOLOGY_TODAY_SEAL_BADGE", "14");
    const fetchMock = vi.fn().mockResolvedValue(new Response(jsonp, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const seal = await getPsychologyTodaySeal("123456");
    expect(seal?.width).toBe(160);
    expect(fetchMock.mock.calls[0][0]).toBe(
      "https://www.psychologytoday.com/api/verified-seal/seals/14/profile/123456?callback=sxcallback",
    );
  });
});

describe("getTeamPsychologyTodaySeal", () => {
  afterEach(() => vi.unstubAllGlobals());

  const verifiedOnly = (...ids: string[]) =>
    vi.fn((url: string) =>
      Promise.resolve(
        ids.some((id) => url.includes(`/profile/${id}?`))
          ? new Response(jsonp, { status: 200 })
          : new Response("{}", { status: 404 }),
      ),
    );

  it("returns a seal only when every therapist is verified", async () => {
    vi.stubGlobal("fetch", verifiedOnly("1", "2"));
    await expect(
      getTeamPsychologyTodaySeal([{ psychologyTodayProfileId: "1" }, { psychologyTodayProfileId: "2" }]),
    ).resolves.not.toBeNull();
  });

  it("returns nothing when any therapist is missing or unverified", async () => {
    vi.stubGlobal("fetch", verifiedOnly("1"));
    await expect(
      getTeamPsychologyTodaySeal([{ psychologyTodayProfileId: "1" }, { psychologyTodayProfileId: "2" }]),
    ).resolves.toBeNull();
    await expect(
      getTeamPsychologyTodaySeal([{ psychologyTodayProfileId: "1" }, {}]),
    ).resolves.toBeNull();
    await expect(getTeamPsychologyTodaySeal([])).resolves.toBeNull();
  });
});

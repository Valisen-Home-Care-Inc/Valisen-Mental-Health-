/**
 * Official "Verified by Psychology Today" seal.
 *
 * Psychology Today does not publish the seal as a static image. Each verified
 * member gets an embed that loads the artwork (an SVG) for their own profile
 * from the endpoint below, and the endpoint answers 404 for any profile that is
 * not verified. We call the same endpoint on the server, so the page needs no
 * third-party script and the seal disappears on its own if verification lapses.
 *
 * Set PSYCHOLOGY_TODAY_PROFILE_ID to the number in the clinic's Psychology Today
 * profile URL. Optionally set PSYCHOLOGY_TODAY_SEAL_BADGE to the seal style the
 * member dashboard's embed code names in `data-badge`.
 */

const SEAL_ENDPOINT = "https://www.psychologytoday.com/api/verified-seal/seals";
const DEFAULT_BADGE = "13";
const REVALIDATE_SECONDS = 60 * 60 * 12;
const MAX_SVG_BASE64_LENGTH = 200_000;

export type PsychologyTodaySeal = {
  /** data: URI of the official seal SVG */
  src: string;
  width: number;
  height: number;
  profileUrl: string;
};

function positiveInteger(value: string | undefined) {
  const trimmed = value?.trim();
  return trimmed && /^\d{1,12}$/.test(trimmed) && Number(trimmed) > 0
    ? trimmed
    : null;
}

export function psychologyTodayProfileUrl(profileId: string) {
  return `https://www.psychologytoday.com/profile/${profileId}`;
}

/**
 * Parses the endpoint's JSONP (`sxcallback({...})`) or plain JSON body.
 * Returns null for anything that is not a well-formed seal.
 */
export function parseSealResponse(body: string, profileId: string): PsychologyTodaySeal | null {
  const json = body
    .trim()
    .replace(/^[A-Za-z_$][\w$]*\s*\(/, "")
    .replace(/\)\s*;?\s*$/, "");

  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return null;
  }

  const image = (data as { image?: { content?: unknown; dimensions?: { width?: unknown; height?: unknown } } })
    ?.image;
  const content = image?.content;
  const width = Number.parseInt(String(image?.dimensions?.width ?? ""), 10);
  const height = Number.parseInt(String(image?.dimensions?.height ?? ""), 10);

  if (
    typeof content !== "string" ||
    content.length === 0 ||
    content.length > MAX_SVG_BASE64_LENGTH ||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(content) ||
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0
  ) {
    return null;
  }

  return {
    src: `data:image/svg+xml;base64,${content}`,
    width,
    height,
    profileUrl: psychologyTodayProfileUrl(profileId),
  };
}

export async function getPsychologyTodaySeal(): Promise<PsychologyTodaySeal | null> {
  const profileId = positiveInteger(process.env.PSYCHOLOGY_TODAY_PROFILE_ID);
  if (!profileId) return null;
  const badge = positiveInteger(process.env.PSYCHOLOGY_TODAY_SEAL_BADGE) ?? DEFAULT_BADGE;

  try {
    const response = await fetch(
      `${SEAL_ENDPOINT}/${badge}/profile/${profileId}?callback=sxcallback`,
      {
        next: { revalidate: REVALIDATE_SECONDS },
        signal: AbortSignal.timeout(4000),
      },
    );
    if (!response.ok) return null;
    return parseSealResponse(await response.text(), profileId);
  } catch {
    return null;
  }
}

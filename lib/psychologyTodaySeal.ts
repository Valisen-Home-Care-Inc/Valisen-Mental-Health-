/**
 * Official "Verified by Psychology Today" seal.
 *
 * Psychology Today does not publish the seal as a static image. Each verified
 * member gets an embed that loads the artwork (an SVG) for their own profile
 * from the endpoint below, and the endpoint answers 404 for any profile that is
 * not verified. We call the same endpoint on the server, so pages need no
 * third-party script and a seal disappears on its own if verification lapses.
 *
 * Valisen has no group listing: each therapist has their own profile, set as
 * `psychologyTodayProfileId` in lib/therapists.ts. PSYCHOLOGY_TODAY_SEAL_BADGE
 * optionally picks the seal style (the `data-badge` value in Psychology
 * Today's embed code).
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

/** The seal for one Psychology Today profile, or null if it is not verified. */
export async function getPsychologyTodaySeal(
  rawProfileId: string | undefined,
): Promise<PsychologyTodaySeal | null> {
  const profileId = positiveInteger(rawProfileId);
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

/**
 * A seal that stands for the whole team: returned only when every listed
 * therapist has a Psychology Today profile that is currently verified, so a
 * homepage claim about "our therapists" is never broader than the facts.
 */
export async function getTeamPsychologyTodaySeal(
  team: ReadonlyArray<{ psychologyTodayProfileId?: string }>,
): Promise<PsychologyTodaySeal | null> {
  if (team.length === 0) return null;
  const seals = await Promise.all(
    team.map((member) => getPsychologyTodaySeal(member.psychologyTodayProfileId)),
  );
  return seals.every(Boolean) ? seals[0] : null;
}

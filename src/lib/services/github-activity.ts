export type ActivityDay = { date: string; count: number; level: number };
export type GithubActivity = {
  username: string;
  total: number;
  days: ActivityDay[];
  repoCount: number | null;
};

const WEEKS = 26;
const REFRESH_SECONDS = 21_600; // 6 hours

export function githubUsername(url: string): string | null {
  return url.match(/^https?:\/\/(?:www\.)?github\.com\/([a-z\d-]+)\/?$/i)?.[1] ?? null;
}

// Reads the calendar shown on a public GitHub profile. GitHub's official API
// needs an access token for this, and this page doesn't. Its markup isn't
// guaranteed, so anything unexpected returns an empty list.
export function parseContributions(html: string): ActivityDay[] {
  const counts = new Map(
    [...html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>\s*([\d,]+|No) contribution/g)].map(
      ([, id, count]) => [id, count === "No" ? 0 : Number(count.replace(/,/g, ""))]
    )
  );

  return [...html.matchAll(/<td[^>]*\bdata-date="[^>]*>/g)]
    .flatMap(([cell]) => {
      const attribute = (name: string) => cell.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
      const date = attribute("data-date");
      const count = counts.get(cell.match(/\sid="([^"]*)"/)?.[1] ?? "");
      const level = Number(attribute("data-level"));
      return date && count !== undefined && level >= 0 ? [{ date, count, level }] : [];
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}

// Whole weeks, each starting on Sunday, ending with the current one.
export function latestWeeks(days: ActivityDay[], weeks = WEEKS): ActivityDay[] {
  const lastSunday = days.findLastIndex((day) => new Date(day.date).getUTCDay() === 0);
  return lastSunday < 0 ? [] : days.slice(Math.max(0, lastSunday - (weeks - 1) * 7));
}

// Public repositories only. Null when GitHub doesn't answer, and then the page
// shows the rest of the section without the number.
async function getRepoCount(username: string): Promise<number | null> {
  try {
    const response = await fetch(`https://api.github.com/users/${username}`, {
      next: { revalidate: REFRESH_SECONDS },
      signal: AbortSignal.timeout(5000),
    });
    const count: unknown = response.ok ? (await response.json()).public_repos : null;
    return typeof count === "number" ? count : null;
  } catch {
    return null;
  }
}

// Returns null when GitHub can't be reached, so the section is left out
// instead of breaking the page.
export async function getGithubActivity(profileUrl: string): Promise<GithubActivity | null> {
  const username = githubUsername(profileUrl);
  if (!username) return null;

  try {
    const [response, repoCount] = await Promise.all([
      fetch(`https://github.com/users/${username}/contributions`, {
        next: { revalidate: REFRESH_SECONDS },
        signal: AbortSignal.timeout(5000),
      }),
      getRepoCount(username),
    ]);
    if (!response.ok) return null;

    const days = latestWeeks(parseContributions(await response.text()));
    const total = days.reduce((sum, day) => sum + day.count, 0);
    return total > 0 ? { username, total, days, repoCount } : null;
  } catch (error) {
    console.error("Couldn't load GitHub activity", error);
    return null;
  }
}

import { ImageResponse } from "next/og";
import { getProfile } from "@/lib/content/profile";
import { siteOwner } from "@/lib/site/owner";

export const revalidate = 3600;

// The preview card shown when a link to the site is shared on LinkedIn,
// Slack and similar. Projects and posts use their own cover image if set.
export async function GET() {
  const profile = await getProfile();

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 96,
        background: "#0d0d0d",
        color: "#fafafa",
        borderLeft: "24px solid #e5322d",
      }}
    >
      <div style={{ fontSize: 84, letterSpacing: -2 }}>{profile?.name || siteOwner.name}</div>
      <div style={{ fontSize: 42, color: "#ff6a5e", marginTop: 24 }}>
        {profile?.title || siteOwner.title}
      </div>
    </div>,
    { width: 1200, height: 630 }
  );
}

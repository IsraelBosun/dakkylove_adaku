import { ImageResponse } from "next/og";

// Home-screen icon for iPhone and iPad: the site's ornament jewel, gold on wine.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#2b0b12",
        }}
      >
        <svg width="132" height="132" viewBox="0 0 64 64">
          <path d="M32 6 L58 32 L32 58 L6 32 Z" fill="none" stroke="#d9b97f" strokeWidth="3" />
          <path d="M32 20 L44 32 L32 44 L20 32 Z" fill="#d9b97f" />
        </svg>
      </div>
    ),
    size,
  );
}

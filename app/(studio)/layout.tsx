import type { ReactNode } from "react";

// Studio's own root layout: none of the site's fonts, global CSS or X-ray.
// Moving between /studio and the site is a full page load.
export default function StudioLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

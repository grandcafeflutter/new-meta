import type { Metadata } from "next";
import ClarityAnalytics from "@/components/analytics/ClarityAnalytics";
import AIAgentLauncher from "@/components/layout/AIAgentLauncher";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Metal Work Co. | Intelligent Business Dashboard",
    template: "%s | Metal Work Co.",
  },
  description: "Metal Work Co. intelligent business dashboard.",
  icons: {
    icon: [{ url: "/fav-logo-metal.png?v=2", type: "image/png" }],
    shortcut: [{ url: "/fav-logo-metal.png?v=2", type: "image/png" }],
    apple: [{ url: "/fav-logo-metal.png?v=2", type: "image/png" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className="h-full antialiased"
    >
      <head>
        <link rel="icon" href="/fav-logo-metal.png?v=2" type="image/png" />
      </head>
      <body className="min-h-full flex flex-col"><ClarityAnalytics />{children}<AIAgentLauncher /></body>
    </html>
  );
}

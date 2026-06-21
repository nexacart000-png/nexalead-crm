import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/chrome";
import { CrmProvider } from "@/components/crm-store";

export const metadata: Metadata = {
  title: "NexaLead CRM",
  description: "Professional lead management CRM"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <CrmProvider><AppShell>{children}</AppShell></CrmProvider>
      </body>
    </html>
  );
}

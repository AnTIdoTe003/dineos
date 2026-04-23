import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login | DineOS",
  description: "Login to your restaurant dashboard",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {children}
    </div>
  );
}

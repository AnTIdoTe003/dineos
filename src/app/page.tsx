import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
      <div className="max-w-3xl text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl">
            Welcome to <span className="text-primary">DineOS</span>
          </h1>
          <p className="text-xl text-muted-foreground">
            The complete multi-tenant SaaS platform for modern restaurants, cafes, and hotels.
          </p>
        </div>

        <div className="flex items-center justify-center gap-4">
          <Button asChild size="lg" className="h-12 px-8 text-base">
            <Link href="/dashboard">Go to Dashboard</Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="h-12 px-8 text-base">
            <Link href="/auth/login">Login</Link>
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 pt-12 border-t text-sm text-muted-foreground">
          <div className="flex flex-col gap-2 items-center">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">🍽️</div>
            <span className="font-semibold text-foreground">Table Management</span>
          </div>
          <div className="flex flex-col gap-2 items-center">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">👨‍🍳</div>
            <span className="font-semibold text-foreground">Kitchen Display</span>
          </div>
          <div className="flex flex-col gap-2 items-center">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">📱</div>
            <span className="font-semibold text-foreground">Waiter POS</span>
          </div>
          <div className="flex flex-col gap-2 items-center">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">📊</div>
            <span className="font-semibold text-foreground">Analytics</span>
          </div>
        </div>
      </div>
    </div>
  );
}

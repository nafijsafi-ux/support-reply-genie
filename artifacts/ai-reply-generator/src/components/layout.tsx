import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { MessageSquareText, History } from "lucide-react";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center text-primary-foreground shadow-sm">
              <MessageSquareText className="w-4 h-4" />
            </div>
            <span className="font-semibold tracking-tight text-lg">ReplyGen</span>
          </div>
          
          <nav className="flex items-center gap-1">
            <Link 
              href="/" 
              className={`px-3 py-2 text-sm font-medium rounded-md transition-colors hover:bg-accent hover:text-accent-foreground ${location === "/" ? "bg-accent text-accent-foreground" : "text-muted-foreground"}`}
              data-testid="link-home"
            >
              Generator
            </Link>
            <Link 
              href="/history" 
              className={`px-3 py-2 text-sm font-medium rounded-md transition-colors hover:bg-accent hover:text-accent-foreground flex items-center gap-1.5 ${location === "/history" ? "bg-accent text-accent-foreground" : "text-muted-foreground"}`}
              data-testid="link-history"
            >
              <History className="w-4 h-4" />
              History
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { Trash2, History as HistoryIcon, ArrowRight } from "lucide-react";
import { Layout } from "@/components/layout";
import { ReplyCard } from "@/components/reply-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getHistory, clearHistory, HistoryEntry } from "@/lib/localStorage";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";

export default function History() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  const handleClearHistory = () => {
    clearHistory();
    setHistory([]);
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <HistoryIcon className="w-5 h-5 text-primary" />
              Generation History
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Review your past generated replies and copy them again.
            </p>
          </div>

          {history.length > 0 && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="text-destructive hover:text-destructive hover:bg-destructive/10" data-testid="button-clear-history">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear History
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete your generation history from this browser. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleClearHistory} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Yes, clear history
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>

        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 bg-card rounded-xl border border-dashed text-center">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
              <HistoryIcon className="w-8 h-8 text-muted-foreground opacity-50" />
            </div>
            <h3 className="text-xl font-medium text-foreground">No history yet</h3>
            <p className="text-sm text-muted-foreground mt-2 max-w-[300px] mb-6">
              Your generated replies will appear here so you can access them later.
            </p>
            <Link href="/" className="inline-flex items-center justify-center h-10 px-4 py-2 text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 rounded-md shadow-sm">
              Generate a reply
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {history.map((entry) => (
              <Card key={entry.id} className="overflow-hidden shadow-sm border" data-testid={`history-entry-${entry.id}`}>
                <div className="bg-muted/30 p-4 border-b">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">{entry.request.businessName}</span>
                        <span className="text-muted-foreground text-xs">•</span>
                        <time className="text-xs text-muted-foreground" dateTime={entry.timestamp}>
                          {format(new Date(entry.timestamp), "MMM d, yyyy 'at' h:mm a")}
                        </time>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="bg-background">{entry.request.messageType}</Badge>
                        <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/10 border-none">{entry.request.tone} Tone</Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 p-3 bg-background rounded-md border text-sm text-muted-foreground line-clamp-2 italic">
                    "{entry.request.customerMessage}"
                  </div>
                </div>
                
                <CardContent className="p-6">
                  <h4 className="text-sm font-medium text-foreground mb-4">Generated Options</h4>
                  <div className="grid grid-cols-1 gap-4">
                    {entry.replies.map((reply) => (
                      <ReplyCard 
                        key={reply.id} 
                        id={`${entry.id}-${reply.id}`}
                        text={reply.text} 
                        label={reply.label} 
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

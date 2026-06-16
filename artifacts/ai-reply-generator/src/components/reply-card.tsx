import { useState, useEffect } from "react";
import { Check, Copy, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ReplyCardProps {
  text: string;
  label: string;
  id: string;
}

const STARRED_KEY = "starred_replies";

function getStarred(): string[] {
  try {
    return JSON.parse(localStorage.getItem(STARRED_KEY) || "[]");
  } catch {
    return [];
  }
}

function toggleStarred(id: string): boolean {
  const starred = getStarred();
  const index = starred.indexOf(id);
  if (index > -1) {
    starred.splice(index, 1);
    localStorage.setItem(STARRED_KEY, JSON.stringify(starred));
    return false;
  } else {
    starred.push(id);
    localStorage.setItem(STARRED_KEY, JSON.stringify(starred));
    return true;
  }
}

export function ReplyCard({ text, label, id }: ReplyCardProps) {
  const [copied, setCopied] = useState(false);
  const [starred, setStarred] = useState(false);

  // Character count & reading time
  const charCount = text.length;
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  const readingSecs = Math.ceil((wordCount / 250) * 60);
  const readingLabel = readingSecs < 60
    ? `~${readingSecs} sec read`
    : `~${Math.ceil(readingSecs / 60)} min read`;

  useEffect(() => {
    setStarred(getStarred().includes(id));
  }, [id]);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStar = () => {
    const newStarred = toggleStarred(id);
    setStarred(newStarred);
  };

  return (
    <Card className="overflow-hidden border shadow-sm transition-all hover:shadow-md" data-testid={`card-reply-${id}`}>
      <div className="bg-muted/50 border-b px-4 py-2 flex items-center justify-between">
        <Badge variant="secondary" className="font-medium bg-background border-muted-foreground/20 text-foreground">
          {label}
        </Badge>
        <div className="flex items-center gap-1">
          {/* Star button */}
          <Button
            variant="ghost"
            size="sm"
            className={`h-8 w-8 p-0 transition-colors ${
              starred
                ? "text-amber-500 hover:text-amber-600 hover:bg-amber-50"
                : "text-muted-foreground hover:text-amber-500 hover:bg-amber-50"
            }`}
            onClick={handleStar}
            data-testid={`button-star-${id}`}
          >
            <Star className={`w-3.5 h-3.5 ${starred ? "fill-amber-400" : ""}`} />
          </Button>
          {/* Copy button */}
          <Button
            variant="ghost"
            size="sm"
            className={`h-8 gap-1.5 transition-colors ${
              copied
                ? "text-green-600 hover:text-green-700 hover:bg-green-50"
                : "text-muted-foreground hover:text-foreground"
            }`}
            onClick={handleCopy}
            data-testid={`button-copy-${id}`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </Button>
        </div>
      </div>
      <CardContent className="p-4">
        <p className="text-sm whitespace-pre-wrap leading-relaxed text-foreground/90">
          {text}
        </p>
        {/* Character count & reading time */}
        <div className="flex items-center gap-3 mt-3 pt-3 border-t border-border/40 text-xs text-muted-foreground">
          <span>{charCount} characters</span>
          <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
          <span>{wordCount} words</span>
          <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
          <span>{readingLabel}</span>
        </div>
      </CardContent>
    </Card>
  );
}
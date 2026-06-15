import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ReplyCardProps {
  text: string;
  label: string;
  id: string;
}

export function ReplyCard({ text, label, id }: ReplyCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="overflow-hidden border shadow-sm transition-all hover:shadow-md" data-testid={`card-reply-${id}`}>
      <div className="bg-muted/50 border-b px-4 py-2 flex items-center justify-between">
        <Badge variant="secondary" className="font-medium bg-background border-muted-foreground/20 text-foreground">
          {label}
        </Badge>
        <Button 
          variant="ghost" 
          size="sm" 
          className={`h-8 gap-1.5 transition-colors ${copied ? "text-green-600 hover:text-green-700 hover:bg-green-50" : "text-muted-foreground hover:text-foreground"}`}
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
      <CardContent className="p-4">
        <p className="text-sm whitespace-pre-wrap leading-relaxed text-foreground/90">{text}</p>
      </CardContent>
    </Card>
  );
}

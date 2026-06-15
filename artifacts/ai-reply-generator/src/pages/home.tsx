import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Sparkles, MessageSquare, Briefcase, Zap } from "lucide-react";

import { Layout } from "@/components/layout";
import { ReplyCard } from "@/components/reply-card";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { addHistoryEntry } from "@/lib/localStorage";

import { useGenerateReplies } from "@workspace/api-client-react";
import { GeneratedReply, ReplyRequestMessageType, ReplyRequestTone } from "@workspace/api-client-react";

const formSchema = z.object({
  customerMessage: z.string().min(10, "Message must be at least 10 characters").max(1000, "Message is too long"),
  messageType: z.enum([
    ReplyRequestMessageType.Complaint, 
    ReplyRequestMessageType.Inquiry, 
    ReplyRequestMessageType.Refund_Request, 
    ReplyRequestMessageType.Negative_Review
  ]),
  tone: z.enum([
    ReplyRequestTone.Friendly, 
    ReplyRequestTone.Professional, 
    ReplyRequestTone.Apologetic, 
    ReplyRequestTone.Firm
  ]),
  businessName: z.string().min(2, "Business name is required"),
});

type FormValues = z.infer<typeof formSchema>;

export default function Home() {
  const { toast } = useToast();
  const [replies, setReplies] = useState<GeneratedReply[] | null>(null);
  
  const generateRepliesMutation = useGenerateReplies();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customerMessage: "",
      messageType: ReplyRequestMessageType.Inquiry,
      tone: ReplyRequestTone.Professional,
      businessName: "",
    },
  });

  function onSubmit(values: FormValues) {
    generateRepliesMutation.mutate(
      { data: values },
      {
        onSuccess: (result) => {
          setReplies(result.replies);
          addHistoryEntry({
            id: crypto.randomUUID(),
            timestamp: new Date().toISOString(),
            request: values,
            replies: result.replies,
          });
          toast({
            title: "Replies generated successfully",
            description: "Check the results on the right.",
          });
        },
        onError: () => {
          toast({
            title: "Generation failed",
            description: "There was an error generating your replies. Please try again.",
            variant: "destructive",
          });
        }
      }
    );
  }

  const isPending = generateRepliesMutation.isPending;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Form */}
          <div className="lg:col-span-5 bg-card rounded-xl border shadow-sm p-6">
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
                <Zap className="w-5 h-5 text-primary" />
                Generate Reply
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Fill in the details below to generate instant, on-brand responses.
              </p>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                  control={form.control}
                  name="businessName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-1.5">
                        <Briefcase className="w-3.5 h-3.5 text-muted-foreground" />
                        Business Name
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="Acme Corp" {...field} data-testid="input-business-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="messageType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Message Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-message-type">
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value={ReplyRequestMessageType.Complaint}>Complaint</SelectItem>
                            <SelectItem value={ReplyRequestMessageType.Inquiry}>Inquiry</SelectItem>
                            <SelectItem value={ReplyRequestMessageType.Refund_Request}>Refund Request</SelectItem>
                            <SelectItem value={ReplyRequestMessageType.Negative_Review}>Negative Review</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="tone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Desired Tone</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-tone">
                              <SelectValue placeholder="Select tone" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value={ReplyRequestTone.Friendly}>Friendly</SelectItem>
                            <SelectItem value={ReplyRequestTone.Professional}>Professional</SelectItem>
                            <SelectItem value={ReplyRequestTone.Apologetic}>Apologetic</SelectItem>
                            <SelectItem value={ReplyRequestTone.Firm}>Firm</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="customerMessage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5 text-muted-foreground" />
                        Customer Message
                      </FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Paste the customer's message here..." 
                          className="min-h-[150px] resize-y"
                          {...field}
                          data-testid="input-customer-message"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full h-11 text-base font-medium shadow-sm transition-all"
                  disabled={isPending}
                  data-testid="button-submit-generate"
                >
                  {isPending ? (
                    <>
                      <div className="w-4 h-4 mr-2 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin"></div>
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Generate Replies
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-7 flex flex-col min-h-[400px]">
            {isPending ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <Skeleton className="h-6 w-32" />
                </div>
                <Skeleton className="h-[140px] w-full rounded-xl" />
                <Skeleton className="h-[140px] w-full rounded-xl" />
                <Skeleton className="h-[140px] w-full rounded-xl" />
              </div>
            ) : replies ? (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-lg font-semibold tracking-tight text-foreground">Generated Options</h2>
                  <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded-md">3 Results</span>
                </div>
                {replies.map((reply) => (
                  <ReplyCard 
                    key={reply.id} 
                    id={reply.id}
                    text={reply.text} 
                    label={reply.label} 
                  />
                ))}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-card rounded-xl border border-dashed text-muted-foreground">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <Sparkles className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-medium text-foreground">Ready to generate</h3>
                <p className="text-sm mt-1 max-w-[250px]">
                  Fill out the form and hit generate to get AI-crafted reply options.
                </p>
              </div>
            )}
          </div>

        </div>
      </div>
    </Layout>
  );
}

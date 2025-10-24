import { useQuery } from "@tanstack/react-query";
import db from "@/lib/shared/kliv-database.js";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { History, MessageSquare } from "lucide-react";

export default function MessageHistory() {
  const { data: messages, isLoading } = useQuery({
    queryKey: ["messages"],
    queryFn: async () => {
      return await db.query("messages", {
        order: "_created_at.desc",
      });
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Message History</h1>
        <p className="text-muted-foreground">View all sent notifications</p>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">Loading message history...</p>
          </CardContent>
        </Card>
      ) : !messages || messages.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-2">
              <History className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="text-muted-foreground">No messages sent yet</p>
              <p className="text-sm text-muted-foreground">
                Your message history will appear here once you start sending notifications
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {messages.map((message: any) => (
            <Card key={message._row_id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <MessageSquare className="h-5 w-5" />
                      {message.recipient_type === "all" && "Sent to All Contacts"}
                      {message.recipient_type === "group" && `Sent to Group: ${message.recipient_group}`}
                      {message.recipient_type === "individual" && "Sent to Individual Contact"}
                    </CardTitle>
                    <CardDescription>
                      {new Date(message._created_at * 1000).toLocaleString('en-US', {
                        dateStyle: 'full',
                        timeStyle: 'short',
                      })}
                    </CardDescription>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge variant={message.status === "sent" ? "default" : "secondary"}>
                      {message.status}
                    </Badge>
                    <p className="text-sm text-muted-foreground">{message.sent_count} recipients</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg bg-muted p-4">
                  <p className="text-sm whitespace-pre-wrap">{message.message_text}</p>
                </div>
                <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                  <span>Characters: {message.message_text.length}</span>
                  <span>SMS Count: {Math.ceil(message.message_text.length / 160)}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

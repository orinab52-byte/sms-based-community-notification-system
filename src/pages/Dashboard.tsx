import { useQuery } from "@tanstack/react-query";
import db from "@/lib/shared/kliv-database.js";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Send, MessageSquare, TrendingUp } from "lucide-react";

export default function Dashboard() {
  const { data: contacts } = useQuery({
    queryKey: ["contacts"],
    queryFn: async () => {
      return await db.query("contacts", { active: "eq.1" });
    },
  });

  const { data: messages } = useQuery({
    queryKey: ["messages"],
    queryFn: async () => {
      return await db.query("messages", {});
    },
  });

  const { data: recentMessages } = useQuery({
    queryKey: ["recentMessages"],
    queryFn: async () => {
      return await db.query("messages", {
        order: "_created_at.desc",
        limit: 5,
      });
    },
  });

  const activeContacts = contacts?.length || 0;
  const totalMessages = messages?.length || 0;
  const totalRecipients = messages?.reduce((sum, msg) => sum + (msg.sent_count || 0), 0) || 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Overview of your SMS notification system</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Contacts</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeContacts}</div>
            <p className="text-xs text-muted-foreground">Ready to receive notifications</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Messages Sent</CardTitle>
            <Send className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalMessages}</div>
            <p className="text-xs text-muted-foreground">Total notifications sent</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Recipients</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRecipients}</div>
            <p className="text-xs text-muted-foreground">SMS messages delivered</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Engagement</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {activeContacts > 0 ? ((totalRecipients / activeContacts) * 100).toFixed(0) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">Average reach rate</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Notifications</CardTitle>
          <CardDescription>Your latest sent messages</CardDescription>
        </CardHeader>
        <CardContent>
          {!recentMessages || recentMessages.length === 0 ? (
            <p className="text-sm text-muted-foreground">No messages sent yet</p>
          ) : (
            <div className="space-y-4">
              {recentMessages.map((message) => (
                <div
                  key={message._row_id}
                  className="flex items-start justify-between border-b pb-4 last:border-0 last:pb-0"
                >
                  <div className="space-y-1 flex-1">
                    <p className="text-sm font-medium leading-none">
                      {message.recipient_type === "group"
                        ? `Group: ${message.recipient_group}`
                        : "Individual Contact"}
                    </p>
                    <p className="text-sm text-muted-foreground line-clamp-2">{message.message_text}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(message._created_at * 1000).toLocaleString()}
                    </p>
                  </div>
                  <div className="ml-4 text-right">
                    <p className="text-sm font-medium">{message.sent_count} sent</p>
                    <p className="text-xs text-muted-foreground capitalize">{message.status}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

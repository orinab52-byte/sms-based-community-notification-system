import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import db from "@/lib/shared/kliv-database.js";
import functions from "@/lib/shared/kliv-functions.js";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Send, Loader2 } from "lucide-react";

export default function SendNotification() {
  const [message, setMessage] = useState("");
  const [recipientType, setRecipientType] = useState<"all" | "group" | "individual">("all");
  const [selectedGroup, setSelectedGroup] = useState("");
  const [selectedContact, setSelectedContact] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: contacts } = useQuery({
    queryKey: ["contacts"],
    queryFn: async () => {
      return await db.query("contacts", { active: "eq.1" });
    },
  });

  const { data: groups } = useQuery({
    queryKey: ["groups"],
    queryFn: async () => {
      const allContacts = await db.query("contacts", { active: "eq.1" });
      const uniqueGroups = [...new Set(allContacts.map((c: any) => c.group_name).filter(Boolean))];
      return uniqueGroups;
    },
  });

  const sendMutation = useMutation({
    mutationFn: async () => {
      // Determine recipients
      let recipients: any[] = [];
      let recipientId = null;
      let recipientGroup = null;

      if (recipientType === "all") {
        recipients = contacts || [];
      } else if (recipientType === "group") {
        recipients = contacts?.filter((c: any) => c.group_name === selectedGroup) || [];
        recipientGroup = selectedGroup;
      } else {
        const contact = contacts?.find((c: any) => c._row_id.toString() === selectedContact);
        if (contact) {
          recipients = [contact];
          recipientId = parseInt(selectedContact);
        }
      }

      if (recipients.length === 0) {
        throw new Error("No recipients found");
      }

      // Call SMS sending function
      const smsResult = await functions.post("send-sms", {
        recipients: recipients.map(r => ({
          phone_number: r.phone_number,
          name: r.name,
        })),
        message: message,
        provider: "twilio", // You can make this configurable later
      });

      // Save message to database
      await db.insert("messages", {
        recipient_type: recipientType,
        recipient_id: recipientId,
        recipient_group: recipientGroup,
        message_text: message,
        status: smsResult.failed > 0 ? "partial" : "sent",
        sent_count: smsResult.sent,
        failed_count: smsResult.failed,
      });

      return smsResult;
    },
    onSuccess: (data) => {
      toast({
        title: "Notification Sent",
        description: `Successfully sent to ${data.sent} recipient(s).${data.failed > 0 ? ` Failed: ${data.failed}` : ''}`,
      });
      setMessage("");
      queryClient.invalidateQueries({ queryKey: ["messages"] });
      queryClient.invalidateQueries({ queryKey: ["recentMessages"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send notification. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSend = () => {
    if (!message.trim()) {
      toast({
        title: "Message Required",
        description: "Please enter a message to send.",
        variant: "destructive",
      });
      return;
    }

    if (recipientType === "group" && !selectedGroup) {
      toast({
        title: "Group Required",
        description: "Please select a group to send to.",
        variant: "destructive",
      });
      return;
    }

    if (recipientType === "individual" && !selectedContact) {
      toast({
        title: "Contact Required",
        description: "Please select a contact to send to.",
        variant: "destructive",
      });
      return;
    }

    sendMutation.mutate();
  };

  const characterCount = message.length;
  const smsCount = Math.ceil(characterCount / 160);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Send Notification</h1>
        <p className="text-muted-foreground">Compose and send SMS messages to your community</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Compose Message</CardTitle>
            <CardDescription>Write your notification message</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                placeholder="Enter your notification message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={6}
                className="resize-none"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{characterCount} characters</span>
                <span>{smsCount} SMS {smsCount === 1 ? 'message' : 'messages'}</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="recipient-type">Send To</Label>
              <Select value={recipientType} onValueChange={(value: any) => setRecipientType(value)}>
                <SelectTrigger id="recipient-type">
                  <SelectValue placeholder="Select recipients" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Contacts</SelectItem>
                  <SelectItem value="group">Specific Group</SelectItem>
                  <SelectItem value="individual">Individual Contact</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {recipientType === "group" && (
              <div className="space-y-2">
                <Label htmlFor="group">Group</Label>
                <Select value={selectedGroup} onValueChange={setSelectedGroup}>
                  <SelectTrigger id="group">
                    <SelectValue placeholder="Select a group" />
                  </SelectTrigger>
                  <SelectContent>
                    {groups?.map((group: string) => (
                      <SelectItem key={group} value={group}>
                        {group}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {recipientType === "individual" && (
              <div className="space-y-2">
                <Label htmlFor="contact">Contact</Label>
                <Select value={selectedContact} onValueChange={setSelectedContact}>
                  <SelectTrigger id="contact">
                    <SelectValue placeholder="Select a contact" />
                  </SelectTrigger>
                  <SelectContent>
                    {contacts?.map((contact: any) => (
                      <SelectItem key={contact._row_id} value={contact._row_id.toString()}>
                        {contact.name} - {contact.phone_number}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <Button
              onClick={handleSend}
              disabled={sendMutation.isPending}
              className="w-full"
              size="lg"
            >
              {sendMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Send Notification
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Stats</CardTitle>
            <CardDescription>Current reach</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-medium">Total Active Contacts</p>
              <p className="text-3xl font-bold">{contacts?.length || 0}</p>
            </div>

            {recipientType === "group" && selectedGroup && (
              <div className="space-y-2">
                <p className="text-sm font-medium">Recipients in {selectedGroup}</p>
                <p className="text-3xl font-bold">
                  {contacts?.filter((c: any) => c.group_name === selectedGroup).length || 0}
                </p>
              </div>
            )}

            {recipientType === "individual" && selectedContact && (
              <div className="space-y-2">
                <p className="text-sm font-medium">Recipients</p>
                <p className="text-3xl font-bold">1</p>
              </div>
            )}

            <div className="rounded-lg bg-muted p-4">
              <p className="text-xs text-muted-foreground mb-2">Message Preview</p>
              <p className="text-sm">
                {message || "Your message will appear here..."}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import db from "@/lib/shared/kliv-database.js";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { UserPlus, Trash2, Users as UsersIcon } from "lucide-react";

export default function Contacts() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newContact, setNewContact] = useState({ name: "", phone: "", group: "" });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: contacts, isLoading } = useQuery({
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

  const addContactMutation = useMutation({
    mutationFn: async (contact: { name: string; phone: string; group: string }) => {
      return await db.insert("contacts", {
        name: contact.name,
        phone_number: contact.phone,
        group_name: contact.group || null,
        active: 1,
      });
    },
    onSuccess: () => {
      toast({
        title: "Contact Added",
        description: "New contact has been added successfully.",
      });
      setNewContact({ name: "", phone: "", group: "" });
      setIsDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
      queryClient.invalidateQueries({ queryKey: ["groups"] });
    },
  });

  const deleteContactMutation = useMutation({
    mutationFn: async (id: number) => {
      return await db.delete("contacts", { _row_id: `eq.${id}` });
    },
    onSuccess: () => {
      toast({
        title: "Contact Deleted",
        description: "Contact has been removed successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
    },
  });

  const handleAddContact = () => {
    if (!newContact.name || !newContact.phone) {
      toast({
        title: "Missing Information",
        description: "Please provide name and phone number.",
        variant: "destructive",
      });
      return;
    }
    addContactMutation.mutate(newContact);
  };

  const groupedContacts = contacts?.reduce((acc: any, contact: any) => {
    const group = contact.group_name || "Ungrouped";
    if (!acc[group]) acc[group] = [];
    acc[group].push(contact);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Contacts</h1>
          <p className="text-muted-foreground">Manage your community members</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="mr-2 h-4 w-4" />
              Add Contact
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Contact</DialogTitle>
              <DialogDescription>Enter the contact details below</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  placeholder="John Doe"
                  value={newContact.name}
                  onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  placeholder="+1 234 567 8900"
                  value={newContact.phone}
                  onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="group">Group (Optional)</Label>
                <Input
                  id="group"
                  placeholder="e.g., Residents, Staff, Emergency"
                  value={newContact.group}
                  onChange={(e) => setNewContact({ ...newContact, group: e.target.value })}
                />
              </div>
              <Button onClick={handleAddContact} className="w-full">
                Add Contact
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Total Contacts</CardTitle>
            <CardDescription>Active community members</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold">{contacts?.length || 0}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Groups</CardTitle>
            <CardDescription>Organized categories</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold">{groups?.length || 0}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ungrouped</CardTitle>
            <CardDescription>Without group assignment</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold">
              {contacts?.filter((c: any) => !c.group_name).length || 0}
            </p>
          </CardContent>
        </Card>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">Loading contacts...</p>
          </CardContent>
        </Card>
      ) : !contacts || contacts.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-2">
              <UsersIcon className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="text-muted-foreground">No contacts yet</p>
              <p className="text-sm text-muted-foreground">Add your first contact to get started</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.keys(groupedContacts).map((groupName) => (
            <Card key={groupName}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {groupName}
                  <Badge variant="secondary">{groupedContacts[groupName].length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {groupedContacts[groupName].map((contact: any) => (
                    <div
                      key={contact._row_id}
                      className="flex items-center justify-between rounded-lg border p-3"
                    >
                      <div>
                        <p className="font-medium">{contact.name}</p>
                        <p className="text-sm text-muted-foreground">{contact.phone_number}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteContactMutation.mutate(contact._row_id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

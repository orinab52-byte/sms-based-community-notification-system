import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Settings as SettingsIcon, Check, AlertCircle } from "lucide-react";

export default function Settings() {
  const [provider, setProvider] = useState("twilio");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Configure your SMS notification system</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <SettingsIcon className="h-5 w-5" />
              SMS Provider
            </CardTitle>
            <CardDescription>Choose your SMS gateway provider</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="provider">Provider</Label>
              <Select value={provider} onValueChange={setProvider}>
                <SelectTrigger id="provider">
                  <SelectValue placeholder="Select provider" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="twilio">Twilio</SelectItem>
                  <SelectItem value="africas_talking">Africa's Talking</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Provider credentials are stored securely as environment secrets. Contact your administrator to update credentials.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Configuration Status</CardTitle>
            <CardDescription>Current system configuration</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {provider === "twilio" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Twilio Account SID</span>
                  <Badge variant="outline" className="gap-1">
                    <Check className="h-3 w-3" />
                    Configured
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Twilio Auth Token</span>
                  <Badge variant="outline" className="gap-1">
                    <Check className="h-3 w-3" />
                    Configured
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Twilio Phone Number</span>
                  <Badge variant="outline" className="gap-1">
                    <Check className="h-3 w-3" />
                    Configured
                  </Badge>
                </div>
              </div>
            )}

            {provider === "africas_talking" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">API Key</span>
                  <Badge variant="secondary">Not Configured</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Username</span>
                  <Badge variant="secondary">Not Configured</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Short Code</span>
                  <Badge variant="secondary">Optional</Badge>
                </div>
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    To use Africa's Talking, please configure AT_API_KEY, AT_USERNAME, and optionally AT_SHORT_CODE in your secrets.
                  </AlertDescription>
                </Alert>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Provider Setup Instructions</CardTitle>
            <CardDescription>How to get your API credentials</CardDescription>
          </CardHeader>
          <CardContent>
            {provider === "twilio" && (
              <div className="prose prose-sm max-w-none">
                <h3 className="text-lg font-semibold">Twilio Setup</h3>
                <ol className="list-decimal list-inside space-y-2">
                  <li>Create a free account at <a href="https://www.twilio.com/try-twilio" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">twilio.com/try-twilio</a></li>
                  <li>Go to the <a href="https://console.twilio.com/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Twilio Console</a></li>
                  <li>Find your <strong>Account SID</strong> and <strong>Auth Token</strong> on the dashboard</li>
                  <li>Purchase a phone number or use your trial number</li>
                  <li>Add the credentials as secrets in your Kliv project</li>
                </ol>
                <p className="text-muted-foreground mt-4">
                  Note: Twilio trial accounts can only send to verified phone numbers.
                </p>
              </div>
            )}

            {provider === "africas_talking" && (
              <div className="prose prose-sm max-w-none">
                <h3 className="text-lg font-semibold">Africa's Talking Setup</h3>
                <ol className="list-decimal list-inside space-y-2">
                  <li>Create an account at <a href="https://africastalking.com/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">africastalking.com</a></li>
                  <li>Go to your <strong>Dashboard</strong> and create a new app</li>
                  <li>Navigate to <strong>Settings → API Key</strong> to generate your API key</li>
                  <li>Your username is typically your app name or sandbox username</li>
                  <li>Optionally, purchase a short code for branded messaging</li>
                  <li>Add the credentials as secrets in your Kliv project</li>
                </ol>
                <p className="text-muted-foreground mt-4">
                  Note: Africa's Talking is popular in African markets with competitive pricing.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

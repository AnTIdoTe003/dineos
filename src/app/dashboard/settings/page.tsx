"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bell, Receipt, Store, Palette } from "lucide-react";

export default function SettingsPage() {
  const [isLoading, setIsLoading] = useState(false);

  // Mock saving function
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate network request
    setTimeout(() => {
      setIsLoading(false);
      toast.success("Settings saved successfully!");
    }, 600);
  };

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto w-full">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Restaurant Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your restaurant profile, preferences, and operating rules.
        </p>
      </div>

      <Tabs orientation="vertical" defaultValue="general" className="w-full flex flex-col md:flex-row gap-6">
        <TabsList className="bg-transparent p-0 w-full md:w-56 space-y-2">
          <TabsTrigger value="general" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none px-4 py-3">
            <Store className="mr-2 h-4 w-4" />
            General Information
          </TabsTrigger>
          <TabsTrigger value="preferences" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none px-4 py-3">
            <Palette className="mr-2 h-4 w-4" />
            Display & Formatting
          </TabsTrigger>
          <TabsTrigger value="billing" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none px-4 py-3">
            <Receipt className="mr-2 h-4 w-4" />
            Billing & Taxes
          </TabsTrigger>
          <TabsTrigger value="notifications" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none px-4 py-3">
            <Bell className="mr-2 h-4 w-4" />
            Notifications
          </TabsTrigger>
        </TabsList>

        <div className="flex-1 w-full mt-2 md:mt-0">
          {/* General Information Tab */}
          <TabsContent value="general" className="m-0 focus-visible:outline-none focus-visible:ring-0 w-full min-w-0">
            <Card>
              <form onSubmit={handleSave}>
                <CardHeader>
                  <CardTitle>Restaurant Profile</CardTitle>
                  <CardDescription>
                    This is how your restaurant appears to customers on receipts and interfaces.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="restaurantName">Restaurant Name</Label>
                    <Input id="restaurantName" defaultValue="DineOS Premium" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Contact Email</Label>
                      <Input id="email" type="email" defaultValue="hello@dineos.example.com" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input id="phone" type="tel" defaultValue="+91 98765 43210" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Physical Address</Label>
                    <Input id="address" defaultValue="123 Culinary Hub, Main Street, Bengaluru" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="taxId">Tax ID / FSSAI License</Label>
                    <Input id="taxId" defaultValue="FSSAI-10022030104050" />
                  </div>
                </CardContent>
                <CardFooter className="bg-muted/30 px-6 py-4 border-t flex justify-end">
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? "Saving..." : "Save Changes"}
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>

          {/* Preferences Tab */}
          <TabsContent value="preferences" className="m-0 focus-visible:outline-none focus-visible:ring-0 w-full min-w-0">
            <Card>
              <form onSubmit={handleSave}>
                <CardHeader>
                  <CardTitle>Localization & Display</CardTitle>
                  <CardDescription>
                    Configure regional formatting and UI presentation elements.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="currency">System Currency</Label>
                    <Select defaultValue="inr" disabled>
                      <SelectTrigger>
                        <SelectValue placeholder="Select currency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="inr">Indian Rupee (₹)</SelectItem>
                        <SelectItem value="usd">US Dollar ($)</SelectItem>
                        <SelectItem value="eur">Euro (€)</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-[11px] text-primary mt-1">✓ Locked to Indian Rupee globally.</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="timezone">Timezone</Label>
                    <Select defaultValue="ist">
                      <SelectTrigger>
                        <SelectValue placeholder="Select timezone" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ist">India Standard Time (IST)</SelectItem>
                        <SelectItem value="utc">Coordinated Universal Time (UTC)</SelectItem>
                        <SelectItem value="est">Eastern Time (EST)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
                <CardFooter className="bg-muted/30 px-6 py-4 border-t flex justify-end">
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? "Saving..." : "Save Changes"}
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>

          {/* Billing & Taxes Tab */}
          <TabsContent value="billing" className="m-0 focus-visible:outline-none focus-visible:ring-0 w-full min-w-0">
            <Card>
              <form onSubmit={handleSave}>
                <CardHeader>
                  <CardTitle>Tax Rates & Invoice Handling</CardTitle>
                  <CardDescription>
                    Set defaults for checkout and printed receipts.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <Label className="text-base">Auto-print Receipts</Label>
                      <p className="text-sm text-muted-foreground">Automatically send invoices to the configured thermal printer when Paid.</p>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="taxRate">Default GST / Tax Rate (%)</Label>
                    <Input id="taxRate" type="number" step="0.1" defaultValue="5.0" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="invoiceFooter">Invoice Footer Message</Label>
                    <Input id="invoiceFooter" defaultValue="Thank you for dining with us! See you again soon." />
                  </div>
                </CardContent>
                <CardFooter className="bg-muted/30 px-6 py-4 border-t flex justify-end">
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? "Saving..." : "Save Changes"}
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="m-0 focus-visible:outline-none focus-visible:ring-0 w-full min-w-0">
            <Card>
              <form onSubmit={handleSave}>
                <CardHeader>
                  <CardTitle>System Notifications</CardTitle>
                  <CardDescription>
                    Control alerts and sounds for different actions.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <Label className="text-base">New Order Sound Alert</Label>
                      <p className="text-sm text-muted-foreground">Play a bell chime when a new table order is placed.</p>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <Label className="text-base">Kitchen Push Notifications</Label>
                      <p className="text-sm text-muted-foreground">Send updates to kitchen prep screens when items are modified.</p>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <Label className="text-base">Daily Summary Email</Label>
                      <p className="text-sm text-muted-foreground">Receive the End-of-Day analytics summary via email.</p>
                    </div>
                    <Switch />
                  </div>
                </CardContent>
                <CardFooter className="bg-muted/30 px-6 py-4 border-t flex justify-end">
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? "Saving..." : "Save Changes"}
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}

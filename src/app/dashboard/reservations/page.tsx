"use client";

import { useState } from "react";
import { useReservations, useCreateReservation, useUpdateReservationStatus, Reservation } from "@/hooks/use-reservations";
import { useTables } from "@/hooks/use-table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Phone, Users, Check, X, Plus } from "lucide-react";

export default function ReservationsPage() {
  const { data: reservations, isLoading } = useReservations();
  const { data: tables } = useTables();
  const createMutation = useCreateReservation();
  const updateMutation = useUpdateReservationStatus();

  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    customerName: "",
    phone: "",
    guests: "2",
    date: format(new Date(), "yyyy-MM-dd"),
    time: "18:00",
    tableId: ""
  });

  const activeReservations = reservations?.filter(r => r.status !== "CANCELLED") || [];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      customerName: formData.customerName,
      phone: formData.phone,
      guests: parseInt(formData.guests),
      date: new Date(`${formData.date}T${formData.time}:00`).toISOString(),
      time: formData.time,
      tableId: formData.tableId
    }, {
      onSuccess: () => {
        setIsOpen(false);
        setFormData({ ...formData, customerName: "", phone: "", tableId: "" });
      }
    });
  };

  const getStatusBadge = (status: string) => {
    if (status === "CONFIRMED") return <Badge variant="default" className="bg-green-600">Confirmed</Badge>;
    if (status === "PENDING") return <Badge variant="secondary">Pending</Badge>;
    return <Badge variant="destructive">Cancelled</Badge>;
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reservations</h1>
          <p className="text-muted-foreground mt-1">Manage guest bookings and seating arrangements.</p>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> New Booking
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>New Reservation</DialogTitle>
              <DialogDescription>
                Add a new guest booking to the system.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate}>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <label className="text-sm font-medium">Guest Name</label>
                  <Input required value={formData.customerName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, customerName: e.target.value })} placeholder="John Doe" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <label className="text-sm font-medium">Phone Number</label>
                    <Input required type="tel" value={formData.phone} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, phone: e.target.value })} placeholder="+1 234 567 890" />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-medium">Party Size</label>
                    <Input required type="number" min="1" value={formData.guests} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, guests: e.target.value })} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <label className="text-sm font-medium">Date</label>
                    <Input required type="date" value={formData.date} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, date: e.target.value })} />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-medium">Time</label>
                    <Input required type="time" value={formData.time} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, time: e.target.value })} />
                  </div>
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium">Assign Table</label>
                  <Select value={formData.tableId} onValueChange={(val) => setFormData({ ...formData, tableId: val })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a Table" />
                    </SelectTrigger>
                    <SelectContent>
                      {tables?.map(t => (
                        <SelectItem key={t.id} value={t.id}>Table {t.tableNumber} (Cap: {t.capacity})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createMutation.isPending || !formData.tableId}>
                  {createMutation.isPending ? "Saving..." : "Save Booking"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {isLoading ? (
          <p className="text-muted-foreground p-4">Loading reservations...</p>
        ) : activeReservations.length > 0 ? (
          activeReservations.map((res: Reservation & { table?: { tableNumber: string } }) => {
            const resDate = new Date(res.date);
            return (
              <Card key={res.id} className="flex flex-col hover:border-primary/50 transition-colors">
                <CardHeader className="p-4 pb-2 border-b">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{res.customerName}</CardTitle>
                      <CardDescription className="flex items-center gap-1 mt-1">
                        <Users className="w-3 h-3" /> Party of {res.guests}
                      </CardDescription>
                    </div>
                    {getStatusBadge(res.status)}
                  </div>
                </CardHeader>
                <CardContent className="p-4 flex-1">
                  <div className="flex flex-col gap-3 text-sm">
                    <div className="flex items-center text-primary font-medium">
                      <CalendarIcon className="w-4 h-4 mr-2" />
                      {format(resDate, "MMM d, yyyy")} at {res.time}
                    </div>
                    <div className="flex items-center text-muted-foreground">
                      <Phone className="w-4 h-4 mr-2" />
                      {res.phone}
                    </div>
                    <div className="text-xs bg-muted/50 p-2 rounded-md border text-muted-foreground">
                      <span className="font-semibold block mb-1">Table:</span>
                      {res.table?.tableNumber || "N/A"}
                    </div>
                  </div>
                </CardContent>
                {res.status === "PENDING" && (
                  <div className="p-3 border-t bg-muted/20 flex gap-2 w-full justify-between">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 text-destructive hover:text-destructive"
                      onClick={() => updateMutation.mutate({ id: res.id, status: "CANCELLED" })}
                    >
                      <X className="w-4 h-4 mr-1" /> Cancel
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                      onClick={() => updateMutation.mutate({ id: res.id, status: "CONFIRMED" })}
                    >
                      <Check className="w-4 h-4 mr-1" /> Confirm
                    </Button>
                  </div>
                )}
              </Card>
            )
          })
        ) : (
          <div className="col-span-full h-48 border-dashed border-2 rounded-xl flex flex-col items-center justify-center text-muted-foreground p-8">
            <CalendarIcon className="w-10 h-10 mb-2 opacity-30" />
            <p>No upcoming reservations found.</p>
          </div>
        )}
      </div>
    </div>
  );
}

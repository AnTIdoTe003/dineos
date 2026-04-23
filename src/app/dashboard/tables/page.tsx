"use client";

import { Plus, Users, Armchair } from "lucide-react";
import { useTables } from "@/hooks/use-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { CreateTableModal } from "./components/create-table-modal";

export default function TablesPage() {
  const { data: tables, isLoading } = useTables();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "AVAILABLE": return "bg-green-500/10 text-green-500 hover:bg-green-500/20";
      case "OCCUPIED": return "bg-orange-500/10 text-orange-500 hover:bg-orange-500/20";
      case "RESERVED": return "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20";
      default: return "";
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Table Management</h1>
          <p className="text-muted-foreground mt-1">Monitor table statuses and layout in realtime.</p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Table
        </Button>
      </div>

      <div className="flex gap-2">
        <Badge variant="outline" className="px-3 py-1 bg-green-500/10 text-green-600 border-green-200">Available</Badge>
        <Badge variant="outline" className="px-3 py-1 bg-orange-500/10 text-orange-600 border-orange-200">Occupied</Badge>
        <Badge variant="outline" className="px-3 py-1 bg-blue-500/10 text-blue-600 border-blue-200">Reserved</Badge>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mt-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : tables && tables.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mt-4">
          {tables.map((table) => (
            <Card key={table.id} className="cursor-pointer hover:border-primary/50 transition-colors">
              <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-xl font-bold">T-{table.tableNumber}</CardTitle>
                <Badge className={getStatusColor(table.status)} variant="outline">
                  {table.status.charAt(0) + table.status.slice(1).toLowerCase()}
                </Badge>
              </CardHeader>
              <CardContent className="p-4 pt-4 flex flex-col items-center justify-center gap-2">
                <Armchair className={`h-8 w-8 ${table.status === 'AVAILABLE' ? "text-muted-foreground" : table.status === 'OCCUPIED' ? "text-orange-500" : "text-blue-500"}`} />
                <div className="flex items-center text-sm text-muted-foreground mt-2">
                  <Users className="h-4 w-4 mr-1" />
                  <span>Capacity: {table.capacity}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-[400px] border rounded-xl border-dashed bg-muted/10 mt-4">
          <Armchair className="h-12 w-12 text-muted-foreground/50 mb-4" />
          <h3 className="text-xl font-medium">No tables configured</h3>
          <p className="text-sm text-muted-foreground mt-1 mb-6 text-center max-w-sm">
            Set up your floor plan by adding tables to start taking orders and reservations.
          </p>
          <Button onClick={() => setIsAddModalOpen(true)}>Add Your First Table</Button>
        </div>
      )}

      <CreateTableModal
        isOpen={isAddModalOpen}
        onOpenChange={setIsAddModalOpen}
      />
    </div>
  );
}

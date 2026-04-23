"use client";

import { useState } from "react";
import { Plus, List, Grid, Utensils } from "lucide-react";
import { useCategories, useMenuItems, Category as CategoryType } from "@/hooks/use-menu";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import { CreateCategoryModal } from "./components/create-category-modal";
import { CreateMenuItemModal } from "./components/create-menu-item-modal";
import { EditCategoryModal } from "./components/edit-category-modal";

export default function MenuPage() {
  const { data: categories, isLoading: isCategoriesLoading } = useCategories();
  const { data: items, isLoading: isItemsLoading } = useMenuItems();
  const [activeTab, setActiveTab] = useState("items");
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isMenuItemModalOpen, setIsMenuItemModalOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState<CategoryType | null>(null);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Menu Management</h1>
          <p className="text-muted-foreground mt-1">Manage your restaurant categories and menu items here.</p>
        </div>
        <Button onClick={() => activeTab === "items" ? setIsMenuItemModalOpen(true) : setIsCategoryModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          {activeTab === "items" ? "Add Menu Item" : "Add Category"}
        </Button>
      </div>

      <Tabs defaultValue="items" onValueChange={setActiveTab}>
        <TabsList className="grid w-full max-w-[400px] grid-cols-2">
          <TabsTrigger value="items">
            <Utensils className="mr-2 h-4 w-4" />
            Menu Items
          </TabsTrigger>
          <TabsTrigger value="categories">
            <List className="mr-2 h-4 w-4" />
            Categories
          </TabsTrigger>
        </TabsList>

        <TabsContent value="items" className="mt-6">
          {isItemsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="h-48 rounded-xl" />
              ))}
            </div>
          ) : items && items.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {items.map((item) => (
                <Card key={item.id} className="overflow-hidden flex flex-col">
                  <div className="aspect-video w-full bg-muted flex items-center justify-center relative">
                    {item.imageUrl ? (
                      <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                    ) : (
                      <Utensils className="h-10 w-10 text-muted-foreground/30" />
                    )}
                  </div>
                  <CardHeader className="p-4 pb-2">
                    <div className="flex justify-between items-start gap-2">
                      <CardTitle className="text-lg line-clamp-1">{item.name}</CardTitle>
                      <span className="font-semibold text-primary whitespace-nowrap">₹{item.price.toFixed(2)}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">{item.category?.name}</div>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 mt-auto flex justify-between items-center">
                    <Badge variant={item.isAvailable ? "default" : "destructive"}>
                      {item.isAvailable ? "Available" : "Sold Out"}
                    </Badge>
                    <Button variant="ghost" size="sm">Edit</Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 border rounded-xl border-dashed bg-muted/10">
              <Utensils className="h-10 w-10 text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium">No menu items found</h3>
              <p className="text-sm text-muted-foreground mt-1 mb-4">Start by adding your first delicious dish.</p>
              <Button variant="outline" onClick={() => setIsMenuItemModalOpen(true)}>Add your first item</Button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="categories" className="mt-6">
          {isCategoriesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 rounded-xl" />
              ))}
            </div>
          ) : categories && categories.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((category) => (
                <Card key={category.id}>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-lg">{category.name}</CardTitle>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm" onClick={() => setCategoryToEdit(category as CategoryType)}>Edit</Button>
                      <Button variant="ghost" size="icon"><Grid className="h-4 w-4" /></Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {/* We expect menuItems from Prisma include */}
                      {(category as CategoryType & { menuItems?: unknown[] }).menuItems?.length || 0} items
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 border rounded-xl border-dashed bg-muted/10">
              <List className="h-10 w-10 text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium">No categories found</h3>
              <p className="text-sm text-muted-foreground mt-1 mb-4">Create categories like &quot;Starters&quot; or &quot;Desserts&quot;.</p>
              <Button variant="outline" onClick={() => setIsCategoryModalOpen(true)}>Create Category</Button>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <CreateCategoryModal
        isOpen={isCategoryModalOpen}
        onOpenChange={setIsCategoryModalOpen}
      />

      <CreateMenuItemModal
        isOpen={isMenuItemModalOpen}
        onOpenChange={setIsMenuItemModalOpen}
      />

      <EditCategoryModal
        category={categoryToEdit}
        isOpen={!!categoryToEdit}
        onOpenChange={(open) => {
          if (!open) setCategoryToEdit(null);
        }}
      />
    </div>
  );
}

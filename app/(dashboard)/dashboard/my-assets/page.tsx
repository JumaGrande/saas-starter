"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, Pencil, Plus, Trash2 } from "lucide-react";

interface Asset {
  id: number;
  title: string;
  description: string;
}

const initialAssets: Asset[] = [
  {
    id: 1,
    title: "Logo Principal",
    description: "Logo corporativo en formato SVG para uso en web y aplicaciones.",
  },
  {
    id: 2,
    title: "Banner Promocional",
    description: "Banner para campañas de marketing en redes sociales.",
  },
  {
    id: 3,
    title: "Iconos UI Kit",
    description: "Colección de iconos personalizados para la interfaz de usuario.",
  },
  {
    id: 4,
    title: "Plantilla Email",
    description: "Diseño base para comunicaciones por correo electrónico.",
  },
];

export default function MyAssetsPage() {
  const [assets, setAssets] = useState(initialAssets);
  const [isOpen, setIsOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const openCreateDialog = () => {
    setEditingAsset(null);
    setName("");
    setDescription("");
    setIsOpen(true);
  };

  const openEditDialog = (asset: Asset) => {
    setEditingAsset(asset);
    setName(asset.title);
    setDescription(asset.description);
    setIsOpen(true);
  };

  const handleDelete = (id: number) => {
    setAssets(assets.filter((asset) => asset.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingAsset) {
      setAssets(
        assets.map((asset) =>
          asset.id === editingAsset.id
            ? { ...asset, title: name, description: description }
            : asset
        )
      );
    } else {
      const newAsset = {
        id: Math.max(...assets.map((a) => a.id), 0) + 1,
        title: name,
        description: description,
      };
      setAssets([...assets, newAsset]);
    }

    setName("");
    setDescription("");
    setEditingAsset(null);
    setIsOpen(false);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Assets</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Gestiona tus recursos y activos digitales
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Create new
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {assets.map((asset) => (
          <Card key={asset.id}>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                      {asset.title}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      {asset.description}
                    </p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0 -mr-2 -mt-1">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEditDialog(asset)}>
                        <Pencil className="h-4 w-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={() => handleDelete(asset.id)}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingAsset ? "Edit asset" : "Create new asset"}
            </DialogTitle>
            <DialogDescription>
              {editingAsset
                ? "Modifica los datos de tu asset."
                : "Añade un nuevo recurso a tu colección de assets."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nombre del asset"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Descripción del asset"
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">{editingAsset ? "Guardar" : "Crear"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

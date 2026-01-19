"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, Trash2, Eye, Loader2, Sparkles, Copy, Check, Download } from "lucide-react";
import Link from "next/link";
import FunnelContent from "@/components/funnel/FunnelContent";
import { FunnelResponse } from "@/lib/funnel/types";

interface Funnel {
  id: number;
  title: string;
  description: string;
  createdAt: string;
  status: string;
}

interface FunnelDetail {
  id: number;
  formData: Record<string, unknown>;
  response: FunnelResponse;
  createdAt: string;
  status: string;
}

export default function MyFunnelsPage() {
  const [funnels, setFunnels] = useState<Funnel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedFunnel, setSelectedFunnel] = useState<FunnelDetail | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchFunnels = async () => {
    try {
      const response = await fetch("/api/my-funnels");
      if (!response.ok) throw new Error("Failed to fetch funnels");
      const data = await response.json();
      setFunnels(data.funnels);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error loading funnels");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFunnels();
  }, []);

  const handleViewDetail = async (id: number) => {
    setIsLoadingDetail(true);
    setIsDialogOpen(true);

    try {
      const response = await fetch(`/api/my-funnels/${id}`);
      if (!response.ok) throw new Error("Failed to fetch funnel detail");
      const data = await response.json();
      setSelectedFunnel(data);
    } catch (err) {
      console.error("Error fetching funnel detail:", err);
      setIsDialogOpen(false);
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const response = await fetch("/api/my-funnels", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (!response.ok) throw new Error("Failed to delete funnel");

      setFunnels(funnels.filter((f) => f.id !== id));
    } catch (err) {
      console.error("Error deleting funnel:", err);
    }
  };

  const handleCopy = async () => {
    if (!selectedFunnel?.response) return;
    await navigator.clipboard.writeText(JSON.stringify(selectedFunnel.response, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!selectedFunnel?.response) return;
    const blob = new Blob([JSON.stringify(selectedFunnel.response, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "funnel-strategy.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Funnels</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Tus estrategias de funnel generadas
          </p>
        </div>
        <Link href="/dashboard/funnel-generator">
          <Button className="bg-orange-500 hover:bg-orange-600 text-white">
            <Sparkles className="h-4 w-4 mr-2" />
            Crear nuevo
          </Button>
        </Link>
      </div>

      {funnels.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Sparkles className="h-12 w-12 mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No tienes funnels todavía
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Genera tu primer funnel de adquisición de usuarios
            </p>
            <Link href="/dashboard/funnel-generator">
              <Button className="bg-orange-500 hover:bg-orange-600 text-white">
                <Sparkles className="h-4 w-4 mr-2" />
                Crear funnel
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {funnels.map((funnel) => (
            <Card key={funnel.id}>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2">
                        {funnel.title}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                        {funnel.description}
                      </p>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0 -mr-2 -mt-1">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleViewDetail(funnel.id)}>
                          <Eye className="h-4 w-4 mr-2" />
                          Ver detalle
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() => handleDelete(funnel.id)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Eliminar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>{formatDate(funnel.createdAt)}</span>
                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full dark:bg-green-900/30 dark:text-green-400">
                      {funnel.status}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Detail Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between pr-8">
              <span>Funnel Strategy</span>
              {selectedFunnel?.response && (
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleCopy}>
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleDownload}>
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </DialogTitle>
          </DialogHeader>

          {isLoadingDetail ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
            </div>
          ) : selectedFunnel?.response ? (
            <FunnelContent result={selectedFunnel.response} />
          ) : (
            <div className="py-12 text-center text-gray-500">
              No se pudo cargar el detalle del funnel
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

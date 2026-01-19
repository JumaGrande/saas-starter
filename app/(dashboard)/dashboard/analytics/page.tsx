"use client";

import { LineChart, BarChart } from "@/components/dashboard/charts";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
  Badge,
} from "@/components/dashboard/tables";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Users, DollarSign, TrendingUp, Activity } from "lucide-react";

// Datos de ejemplo
const revenueData = [
  { name: "Ingresos", data: [180, 190, 170, 160, 175, 165, 170, 205, 230, 210, 240, 235] },
  { name: "Gastos", data: [40, 30, 50, 40, 55, 40, 70, 100, 110, 120, 150, 140] },
];

const salesData = [
  { name: "Ventas", data: [168, 385, 201, 298, 187, 195, 291, 110, 215, 390, 280, 112] },
];

const recentOrders = [
  { id: 1, customer: "Juan García", product: "Plan Pro", status: "Completado", amount: "$99.00" },
  { id: 2, customer: "María López", product: "Plan Team", status: "Pendiente", amount: "$299.00" },
  { id: 3, customer: "Carlos Ruiz", product: "Plan Pro", status: "Completado", amount: "$99.00" },
  { id: 4, customer: "Ana Martín", product: "Plan Basic", status: "Cancelado", amount: "$29.00" },
  { id: 5, customer: "Pedro Sánchez", product: "Plan Team", status: "Completado", amount: "$299.00" },
];

const stats = [
  { title: "Usuarios Totales", value: "12,345", change: "+12%", icon: Users, color: "text-blue-500" },
  { title: "Ingresos", value: "$45,231", change: "+8%", icon: DollarSign, color: "text-green-500" },
  { title: "Conversiones", value: "3.24%", change: "+2%", icon: TrendingUp, color: "text-purple-500" },
  { title: "Actividad", value: "89%", change: "+5%", icon: Activity, color: "text-orange-500" },
];

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Analytics</h1>
        <p className="text-gray-500 dark:text-gray-400">
          Resumen de métricas y estadísticas de tu negocio
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                  <p className="text-sm text-green-500">{stat.change} vs mes anterior</p>
                </div>
                <div className={`p-3 rounded-full bg-gray-100 dark:bg-gray-800 ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ingresos vs Gastos</CardTitle>
          </CardHeader>
          <CardContent>
            <LineChart series={revenueData} height={300} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ventas Mensuales</CardTitle>
          </CardHeader>
          <CardContent>
            <BarChart series={salesData} height={300} />
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle>Pedidos Recientes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="border-b border-gray-200 dark:border-gray-700">
                <TableRow>
                  <TableCell isHeader className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                    Cliente
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                    Producto
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                    Estado
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                    Monto
                  </TableCell>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-200 dark:divide-gray-700">
                {recentOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                      {order.customer}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                      {order.product}
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <Badge
                        color={
                          order.status === "Completado"
                            ? "success"
                            : order.status === "Pendiente"
                            ? "warning"
                            : "error"
                        }
                        size="sm"
                      >
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">
                      {order.amount}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

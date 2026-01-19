import { NextResponse } from "next/server";
import { db } from "@/lib/db/drizzle";
import { assetUsuarios } from "@/lib/db/schema";
import { getSession } from "@/lib/auth/session";
import { eq, and } from "drizzle-orm";

export async function GET() {
  try {
    const session = await getSession();
    const userId = session?.user?.id?.toString() || "anonymous";

    const funnels = await db
      .select()
      .from(assetUsuarios)
      .where(
        and(
          eq(assetUsuarios.userId, userId),
          eq(assetUsuarios.assetId, "funnel_generator")
        )
      )
      .orderBy(assetUsuarios.createdAt);

    // Transform data for the frontend
    const transformedFunnels = funnels.map((funnel) => {
      const data = funnel.data ? JSON.parse(funnel.data) : {};
      const formData = data.dataFormSubmit || {};

      return {
        id: funnel.id,
        title: formData.analyzed_url || formData.project_description?.slice(0, 50) || "Funnel sin título",
        description: formData.project_description || "Sin descripción",
        createdAt: funnel.createdAt,
        status: funnel.status,
      };
    });

    return NextResponse.json({ funnels: transformedFunnels });
  } catch (error) {
    console.error("Error fetching funnels:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getSession();
    const userId = session?.user?.id?.toString() || "anonymous";

    const { id } = await request.json();

    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }

    await db
      .delete(assetUsuarios)
      .where(
        and(
          eq(assetUsuarios.id, id),
          eq(assetUsuarios.userId, userId)
        )
      );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting funnel:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

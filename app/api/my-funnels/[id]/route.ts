import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/drizzle";
import { assetUsuarios } from "@/lib/db/schema";
import { getSession } from "@/lib/auth/session";
import { eq, and } from "drizzle-orm";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    const userId = session?.user?.id?.toString() || "anonymous";
    const { id } = await params;

    const funnel = await db
      .select()
      .from(assetUsuarios)
      .where(
        and(
          eq(assetUsuarios.id, parseInt(id)),
          eq(assetUsuarios.userId, userId)
        )
      )
      .limit(1);

    if (funnel.length === 0) {
      return NextResponse.json({ error: "Funnel not found" }, { status: 404 });
    }

    const data = funnel[0].data ? JSON.parse(funnel[0].data) : {};

    return NextResponse.json({
      id: funnel[0].id,
      formData: data.dataFormSubmit || {},
      response: data.dataResponse || null,
      createdAt: funnel[0].createdAt,
      status: funnel[0].status,
    });
  } catch (error) {
    console.error("Error fetching funnel:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

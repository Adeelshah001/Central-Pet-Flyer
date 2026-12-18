import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import {
  deleteCloudFlyer,
  isCloudStorageConfigured,
  listCloudFlyers,
  saveCloudFlyer,
} from "@/lib/github-storage";
import type { FlyerDocument } from "@/lib/types";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cloudConfigured = isCloudStorageConfigured();
  if (!cloudConfigured) {
    return NextResponse.json({ flyers: [], cloudConfigured: false });
  }

  try {
    const flyers = await listCloudFlyers();
    return NextResponse.json({ flyers, cloudConfigured: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load flyers" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const flyer = (await request.json().catch(() => null)) as FlyerDocument | null;
  if (!flyer || !flyer.id || !flyer.name) {
    return NextResponse.json({ error: "Invalid flyer payload" }, { status: 400 });
  }

  const updated: FlyerDocument = {
    ...flyer,
    updatedAt: new Date().toISOString(),
    updatedBy: user,
  };

  if (!isCloudStorageConfigured()) {
    return NextResponse.json({ flyer: updated, cloudConfigured: false });
  }

  try {
    await saveCloudFlyer(updated);
    return NextResponse.json({ flyer: updated, cloudConfigured: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save flyer" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing flyer id" }, { status: 400 });
  }

  if (!isCloudStorageConfigured()) {
    return NextResponse.json({ ok: true, cloudConfigured: false });
  }

  try {
    await deleteCloudFlyer(id);
    return NextResponse.json({ ok: true, cloudConfigured: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete flyer" },
      { status: 500 }
    );
  }
}

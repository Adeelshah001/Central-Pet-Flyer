import type { FlyerDocument } from "./types";

const REPO_OWNER = process.env.GITHUB_REPO_OWNER || "Adeelshah001";
const REPO_NAME = process.env.GITHUB_REPO_NAME || "Central-Pet-Flyer";
const DATA_BRANCH = process.env.GITHUB_DATA_BRANCH || "flyers-data";
const API_BASE = "https://api.github.com";

function getToken(): string | null {
  return process.env.GITHUB_TOKEN?.trim() || null;
}

function ghHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
  };
}

export function isCloudStorageConfigured(): boolean {
  return Boolean(getToken());
}

async function ensureDataBranch(token: string): Promise<void> {
  const refUrl = `${API_BASE}/repos/${REPO_OWNER}/${REPO_NAME}/git/ref/heads/${DATA_BRANCH}`;
  const check = await fetch(refUrl, { headers: ghHeaders(token), cache: "no-store" });
  if (check.ok) return;

  // Create branch from main HEAD
  const mainRef = await fetch(
    `${API_BASE}/repos/${REPO_OWNER}/${REPO_NAME}/git/ref/heads/main`,
    { headers: ghHeaders(token), cache: "no-store" }
  );
  if (!mainRef.ok) {
    throw new Error("Could not read main branch to initialize flyers-data branch.");
  }
  const mainData = (await mainRef.json()) as { object: { sha: string } };
  const create = await fetch(
    `${API_BASE}/repos/${REPO_OWNER}/${REPO_NAME}/git/refs`,
    {
      method: "POST",
      headers: ghHeaders(token),
      body: JSON.stringify({
        ref: `refs/heads/${DATA_BRANCH}`,
        sha: mainData.object.sha,
      }),
    }
  );
  if (!create.ok && create.status !== 422) {
    throw new Error(`Failed to create ${DATA_BRANCH} branch (${create.status}).`);
  }
}

export async function listCloudFlyers(): Promise<FlyerDocument[]> {
  const token = getToken();
  if (!token) return [];

  const res = await fetch(
    `${API_BASE}/repos/${REPO_OWNER}/${REPO_NAME}/contents/flyers?ref=${DATA_BRANCH}`,
    { headers: ghHeaders(token), cache: "no-store" }
  );
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(`GitHub list error (${res.status})`);

  const entries = (await res.json()) as {
    name: string;
    download_url: string | null;
    type: string;
  }[];

  const jsonFiles = entries.filter((e) => e.type === "file" && e.name.endsWith(".json"));
  const flyers = await Promise.all(
    jsonFiles.map(async (entry) => {
      if (!entry.download_url) return null;
      const r = await fetch(entry.download_url, { cache: "no-store" });
      if (!r.ok) return null;
      return (await r.json()) as FlyerDocument;
    })
  );

  return flyers
    .filter((f): f is FlyerDocument => Boolean(f && f.id))
    .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
}

export async function saveCloudFlyer(flyer: FlyerDocument): Promise<void> {
  const token = getToken();
  if (!token) throw new Error("GITHUB_TOKEN is not configured.");

  await ensureDataBranch(token);
  const safeId = flyer.id.replace(/[^a-zA-Z0-9_-]/g, "");
  const filePath = `flyers/${safeId}.json`;
  const url = `${API_BASE}/repos/${REPO_OWNER}/${REPO_NAME}/contents/${filePath}`;

  let sha: string | undefined;
  const existing = await fetch(`${url}?ref=${DATA_BRANCH}`, {
    headers: ghHeaders(token),
    cache: "no-store",
  });
  if (existing.ok) {
    const data = (await existing.json()) as { sha?: string };
    sha = data.sha;
  }

  const content = Buffer.from(JSON.stringify(flyer, null, 2), "utf8").toString("base64");
  const put = await fetch(url, {
    method: "PUT",
    headers: ghHeaders(token),
    body: JSON.stringify({
      message: `Save flyer: ${flyer.name} (${safeId})`,
      content,
      branch: DATA_BRANCH,
      ...(sha ? { sha } : {}),
    }),
  });
  if (!put.ok) {
    throw new Error(`GitHub save failed (${put.status})`);
  }
}

export async function deleteCloudFlyer(id: string): Promise<void> {
  const token = getToken();
  if (!token) throw new Error("GITHUB_TOKEN is not configured.");

  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, "");
  const filePath = `flyers/${safeId}.json`;
  const url = `${API_BASE}/repos/${REPO_OWNER}/${REPO_NAME}/contents/${filePath}`;

  const existing = await fetch(`${url}?ref=${DATA_BRANCH}`, {
    headers: ghHeaders(token),
    cache: "no-store",
  });
  if (existing.status === 404) return;
  if (!existing.ok) throw new Error(`GitHub lookup failed (${existing.status})`);

  const data = (await existing.json()) as { sha: string };
  const del = await fetch(url, {
    method: "DELETE",
    headers: ghHeaders(token),
    body: JSON.stringify({
      message: `Delete flyer: ${safeId}`,
      sha: data.sha,
      branch: DATA_BRANCH,
    }),
  });
  if (!del.ok) throw new Error(`GitHub delete failed (${del.status})`);
}

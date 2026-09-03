"use server";

import { getCurrentUser } from "@/lib/auth";
import { runSeedImport } from "@/lib/importSeed";
import { revalidatePath } from "next/cache";

export async function refreshImportAction() {
  const user = await getCurrentUser();
  if (!user || user.status !== "approved") {
    return { error: "You need to be signed in and approved to refresh." };
  }
  try {
    const stats = await runSeedImport();
    revalidatePath("/", "layout");
    return stats;
  } catch (e) {
    console.error(e);
    return { error: "Refresh failed. Check the server logs." };
  }
}

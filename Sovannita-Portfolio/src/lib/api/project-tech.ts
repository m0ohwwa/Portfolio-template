import type { SupabaseClient } from "@supabase/supabase-js";

function toSlug(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function syncProjectTechnologies(
  supabase: SupabaseClient,
  projectId: string,
  techNames: string[]
) {
  await supabase
    .from("project_technologies")
    .delete()
    .eq("project_id", projectId);

  const uniqueNames = Array.from(
    new Set(techNames.map((n) => n.trim()).filter(Boolean))
  );
  if (uniqueNames.length === 0) return;

  const techIds: Array<{ technology_id: string; display_order: number }> = [];

  for (let i = 0; i < uniqueNames.length; i++) {
    const name = uniqueNames[i];
    const slug = toSlug(name) || `tech-${i}`;

    const { data: existing } = await supabase
      .from("technologies")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();

    if (existing?.id) {
      techIds.push({ technology_id: existing.id, display_order: i + 1 });
      continue;
    }

    const { data: inserted } = await supabase
      .from("technologies")
      .insert({ name, slug })
      .select("id")
      .single();

    if (inserted?.id) {
      techIds.push({ technology_id: inserted.id, display_order: i + 1 });
    }
  }

  if (techIds.length > 0) {
    await supabase.from("project_technologies").insert(
      techIds.map((item) => ({
        project_id: projectId,
        technology_id: item.technology_id,
        display_order: item.display_order,
      }))
    );
  }
}

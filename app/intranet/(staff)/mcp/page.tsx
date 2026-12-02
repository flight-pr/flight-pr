import { revalidatePath } from "next/cache";
import { z } from "zod";
import { adminDb, dbError, requireStaff } from "@/lib/intranet/server";

async function revoke(form: FormData) {
  "use server";
  const { profile } = await requireStaff(); const client = z.uuid().parse(form.get("client_id"));
  const db = adminDb();
  // Remove outstanding codes first, then all access/refresh tokens for this
  // account and client. Other staff connections are unaffected.
  const codes = await db.from("mcp_oauth_codes").delete().eq("user_id", profile.id).eq("client_id", client); dbError(codes.error);
  const tokens = await db.from("mcp_oauth_tokens").delete().eq("user_id", profile.id).eq("client_id", client); dbError(tokens.error);
  revalidatePath("/intranet/mcp");
}
export default async function McpConnections() {
  const { profile } = await requireStaff();
  const db = adminDb();
  const result = await db.from("mcp_oauth_tokens").select("client_id,scope,created_at").eq("user_id", profile.id).is("revoked_at", null).gt("refresh_expires_at", new Date().toISOString()).order("created_at", { ascending: false }); dbError(result.error);
  const clients = new Map<string, { id: string; name: string; scopes: Set<string> }>();
  for (const token of result.data || []) {
    let client = clients.get(token.client_id);
    if (!client) {
      const { data, error } = await db.from("mcp_oauth_clients").select("id,name").eq("id", token.client_id).single(); dbError(error);
      if (!data) continue;
      client = { id: data.id, name: data.name, scopes: new Set<string>() }; clients.set(client.id, client);
    }
    for (const scope of token.scope.split(" ")) client.scopes.add(scope);
  }
  return <section><h1>Collegamenti ChatGPT</h1><p>Le applicazioni collegate possono gestire le pagine con i permessi che hai autorizzato.</p>{clients.size === 0 && <p>Nessuna applicazione collegata al tuo account.</p>}
    {[...clients.values()].map((client) => <article className="staff-card" key={client.id}><h2>{client.name}</h2><p>{[...client.scopes].join(" · ")}</p><form action={revoke}><input type="hidden" name="client_id" value={client.id}/><button className="staff-button">Revoca collegamento</button></form></article>)}
  </section>;
}

import { q } from "@/lib/db"; import { leadByToken } from "@/lib/chat"; import { sendPrivate } from "@/lib/storage"; export const dynamic = "force-dynamic";
/** Tệp trong trao đổi: phải đúng link của yêu cầu chứa tệp đó. */
export async function GET(_: Request, { params }: { params: Promise<{ token: string; name: string }> }) { const { token, name } = await params, l = await leadByToken(token), [a] = l ? await q<{ mime: string; name: string }>("select mime,name from attachments where path=$1 and lead_id=$2", [name, l.id]) : []; return sendPrivate(name, a); }

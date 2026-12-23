import "server-only"; import { shop } from "./catalog";
export const contact = async () => { const s = await shop(); return { phone: s.phone, zalo: s.zalo_on ? s.zalo : "" }; };

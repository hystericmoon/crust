import type { Env } from "../../server/api";
import { handleHistory } from "../../server/history";

export const onRequestGet = ({ request, env }: { request: Request; env: Env }) => handleHistory(request, env);

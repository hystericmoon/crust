import type { Env } from "../../server/api";
import { handleClient } from "../../server/client";

export const onRequestGet = ({ request, env }: { request: Request; env: Env }) => handleClient(request, env);
export const onRequestPost = ({ request, env }: { request: Request; env: Env }) => handleClient(request, env);

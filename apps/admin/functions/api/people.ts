import type { Env } from "../../server/api";
import { handlePeople } from "../../server/client";

export const onRequestGet = ({ request, env }: { request: Request; env: Env }) => handlePeople(request, env);
export const onRequestPost = ({ request, env }: { request: Request; env: Env }) => handlePeople(request, env);

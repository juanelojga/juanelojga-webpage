import type { APIContext } from 'astro';
import { buildAgentData, type AgentLang } from '../../utils/agentData';

export function getStaticPaths() {
  return [{ params: { lang: 'en' } }, { params: { lang: 'es' } }];
}

/** Read-only site data for the WebMCP tools (see src/components/WebMcp.astro). */
export function GET(context: APIContext) {
  const lang: AgentLang = context.params.lang === 'es' ? 'es' : 'en';
  return new Response(JSON.stringify(buildAgentData(lang)), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'jsr:@supabase/supabase-js@2';
const supabase = createClient(Deno.env.get("SUPABASE_URL"), Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"));
const ProcessMapper = (dto)=>{
  return {
    process_name: dto.processName ?? null,
    status: dto.status ?? null,
    correlation_id: dto.correlationId ?? null,
    started_at: dto.startedAt ?? null,
    finished_at: dto.finishedAt ?? null,
    service: dto.service ?? null,
    script: dto.script ?? null,
    enviroment: dto.enviroment ?? null,
    duration_ms: dto.durationMs ?? null,
    external_id: dto.externalId ?? null,
    aditional_data: dto.aditionalData ?? null
  };
};
Deno.serve(async (req)=>{
  try {
    const body = await req.json();
    if (!Array.isArray(body) || body.length === 0) {
      return new Response(JSON.stringify({
        success: false,
        error: "Request body must be a non-empty array"
      }), {
        status: 400,
        headers: {
          "Content-Type": "application/json"
        }
      });
    }
    const dtos = body;
    const rows = dtos.map(ProcessMapper);
    const { error } = await supabase.from("process_tracking").insert(rows);
    if (error) throw error;
    return new Response(JSON.stringify({
      success: true
    }), {
      headers: {
        "Content-Type": "application/json"
      }
    });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({
      success: false,
      error: err.message
    }), {
      status: 500
    });
  }
});

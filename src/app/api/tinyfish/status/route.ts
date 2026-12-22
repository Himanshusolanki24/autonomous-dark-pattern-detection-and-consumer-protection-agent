// GET — whether TinyFish is on.

import { api, jsonOk } from "@/server/api/handler";
import { tinyfishEnabled } from "@/server/tinyfish/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = api(async () =>
  jsonOk({
    enabled: tinyfishEnabled(),
  })
);

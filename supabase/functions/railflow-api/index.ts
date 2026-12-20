import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient, SupabaseClient } from "npm:@supabase/supabase-js@2";

const MAX_PLATFORMS = 10;

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Requested-With",
};

interface TrainRow {
  train_number: number;
  train_name: string;
  arrival_time: string;
  departure_time: string;
  arrival_minutes: number;
  departure_minutes: number;
  priority: number;
  platform: number;
  delayed: boolean;
}

interface TrainDTO {
  trainNumber: number;
  trainName: string;
  arrivalTime: string;
  departureTime: string;
  arrivalMinutes: number;
  departureMinutes: number;
  priority: number;
  platform: number;
  delayed: boolean;
}

function jsonResponse(
  body: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
      ...extraHeaders,
    },
  });
}

function rowToTrain(row: TrainRow): TrainDTO {
  return {
    trainNumber: row.train_number,
    trainName: row.train_name,
    arrivalTime: row.arrival_time,
    departureTime: row.departure_time,
    arrivalMinutes: row.arrival_minutes,
    departureMinutes: row.departure_minutes,
    priority: row.priority,
    platform: row.platform,
    delayed: Boolean(row.delayed),
  };
}

function convertToMinutes(time: string): number | null {
  if (typeof time !== "string" || time.length !== 5 || time[2] !== ":") {
    return null;
  }
  if (!/^\d{2}:\d{2}$/.test(time)) {
    return null;
  }
  const hour = Number(time.slice(0, 2));
  const minute = Number(time.slice(3, 5));
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    return null;
  }
  return hour * 60 + minute;
}

function minutesToTime(minutes: number): string {
  const wrapped = ((minutes % (24 * 60)) + 24 * 60) % (24 * 60);
  const hour = Math.floor(wrapped / 60)
    .toString()
    .padStart(2, "0");
  const minute = (wrapped % 60).toString().padStart(2, "0");
  return `${hour}:${minute}`;
}

function isPlatformAvailable(
  trains: TrainDTO[],
  platform: number,
  arrival: number,
  departure: number,
  ignoredTrain: number
): boolean {
  for (const t of trains) {
    if (t.trainNumber === ignoredTrain) continue;
    if (t.platform === platform) {
      if (arrival < t.departureMinutes + 10 && departure + 10 > t.arrivalMinutes) {
        return false;
      }
    }
  }
  return true;
}

function automaticScheduling(
  trains: TrainDTO[],
  numberOfPlatforms: number
): { trains: TrainDTO[]; waitingQueue: TrainDTO[] } {
  const updated = trains.map((t) => ({ ...t, platform: 0 }));
  const sorted = [...updated].sort((a, b) => {
    if (a.priority === b.priority) {
      return a.arrivalMinutes - b.arrivalMinutes;
    }
    return a.priority - b.priority;
  });

  const waitingNumbers: number[] = [];

  for (const current of sorted) {
    const target = updated.find((t) => t.trainNumber === current.trainNumber);
    if (!target) continue;

    let bestPlatform = -1;
    let minAssigned = 1_000_000;

    for (let platform = 1; platform <= numberOfPlatforms; platform++) {
      if (
        isPlatformAvailable(
          updated,
          platform,
          target.arrivalMinutes,
          target.departureMinutes,
          target.trainNumber
        )
      ) {
        const assignedCount = updated.filter((t) => t.platform === platform).length;
        if (assignedCount < minAssigned) {
          minAssigned = assignedCount;
          bestPlatform = platform;
        }
      }
    }

    if (bestPlatform !== -1) {
      target.platform = bestPlatform;
    } else {
      waitingNumbers.push(target.trainNumber);
    }
  }

  const waitingQueue = waitingNumbers
    .map((num) => updated.find((t) => t.trainNumber === num))
    .filter((t): t is TrainDTO => Boolean(t));

  return { trains: updated, waitingQueue };
}

function detectConflicts(trains: TrainDTO[]) {
  const conflicts = [];
  for (let i = 0; i < trains.length; i++) {
    if (trains[i].platform <= 0) continue;
    for (let j = i + 1; j < trains.length; j++) {
      if (trains[j].platform <= 0) continue;
      if (trains[i].platform === trains[j].platform) {
        if (
          trains[i].arrivalMinutes < trains[j].departureMinutes + 10 &&
          trains[i].departureMinutes + 10 > trains[j].arrivalMinutes
        ) {
          const overlapStart = Math.max(
            trains[i].arrivalMinutes,
            trains[j].arrivalMinutes
          );
          const overlapEnd = Math.min(
            trains[i].departureMinutes,
            trains[j].departureMinutes
          );
          conflicts.push({
            platform: trains[i].platform,
            train1Number: trains[i].trainNumber,
            train1Name: trains[i].trainName,
            train1Arrival: trains[i].arrivalTime,
            train1Departure: trains[i].departureTime,
            train2Number: trains[j].trainNumber,
            train2Name: trains[j].trainName,
            train2Arrival: trains[j].arrivalTime,
            train2Departure: trains[j].departureTime,
            overlapStart: minutesToTime(overlapStart),
            overlapEnd: minutesToTime(overlapEnd),
          });
        }
      }
    }
  }
  return conflicts;
}

async function getTrains(supabase: SupabaseClient): Promise<TrainDTO[]> {
  const { data, error } = await supabase
    .from("trains")
    .select("*")
    .order("train_number", { ascending: true });
  if (error) throw new Error(error.message);
  return ((data || []) as TrainRow[]).map(rowToTrain);
}

async function getNumberOfPlatforms(supabase: SupabaseClient): Promise<number> {
  const { data, error } = await supabase
    .from("system_config")
    .select("number_of_platforms")
    .eq("id", 1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (data && typeof data.number_of_platforms === "number") {
    return Math.min(MAX_PLATFORMS, Math.max(1, data.number_of_platforms));
  }
  return 5;
}

async function setNumberOfPlatforms(
  supabase: SupabaseClient,
  count: number
): Promise<number> {
  const clamped = Math.min(MAX_PLATFORMS, Math.max(1, Math.trunc(count)));
  const { error } = await supabase.from("system_config").upsert(
    {
      id: 1,
      number_of_platforms: clamped,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );
  if (error) throw new Error(error.message);
  return clamped;
}

function getSystemStats(trains: TrainDTO[], numberOfPlatforms: number) {
  const totalTrains = trains.length;
  let assignedTrains = 0;
  let waitingTrains = 0;
  let delayedTrains = 0;
  let onTimeTrains = 0;

  const counts = new Array(numberOfPlatforms + 1).fill(0);

  for (const t of trains) {
    if (t.delayed) delayedTrains++;
    if (t.platform > 0 && t.platform <= numberOfPlatforms) {
      assignedTrains++;
      counts[t.platform]++;
      if (!t.delayed) onTimeTrains++;
    } else {
      waitingTrains++;
    }
  }

  const allocationPercentage =
    totalTrains > 0 ? (assignedTrains * 100.0) / totalTrains : 0;

  const platformCounts = [];
  for (let p = 1; p <= numberOfPlatforms; p++) {
    platformCounts.push({ platform: p, count: counts[p] });
  }

  return {
    totalTrains,
    numberOfPlatforms,
    assignedTrains,
    waitingTrains,
    delayedTrains,
    onTimeTrains,
    allocationPercentage,
    platformCounts,
  };
}

function normalizePath(rawPathname: string): string {
  return rawPathname.replace(/^(\/functions\/v1)?\/railflow-api/, "") || "/";
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

  if (!supabaseUrl || !serviceKey) {
    return jsonResponse(
      { error: "Server database configuration is missing." },
      500
    );
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const url = new URL(req.url);
  const path = normalizePath(url.pathname);
  const method = req.method.toUpperCase();

  try {
    // 0. GET /api/health
    if (method === "GET" && (path === "/api/health" || path === "/health")) {
      const { error } = await supabase
        .from("system_config")
        .select("id")
        .limit(1);
      if (error) throw new Error(error.message);
      return jsonResponse({
        status: "online",
        version: "2.0.0",
        database: "supabase-postgres",
      });
    }

    // 1. GET /api/trains
    if (method === "GET" && path === "/api/trains") {
      const trains = await getTrains(supabase);
      return jsonResponse(trains);
    }

    // 2. POST /api/trains
    if (method === "POST" && path === "/api/trains") {
      const body = await req.json().catch(() => null);
      if (!body || typeof body !== "object") {
        return jsonResponse({ error: "Invalid JSON body format" }, 400);
      }

      if (
        body.trainNumber === undefined ||
        body.trainName === undefined ||
        body.arrivalTime === undefined ||
        body.departureTime === undefined ||
        body.priority === undefined
      ) {
        return jsonResponse(
          {
            error:
              "Missing required fields: trainNumber, trainName, arrivalTime, departureTime, priority",
          },
          400
        );
      }

      const trainNumber = Number(body.trainNumber);
      const trainName = String(body.trainName).trim();
      const arrivalTime = String(body.arrivalTime).trim();
      const departureTime = String(body.departureTime).trim();
      const priority = Number(body.priority);

      if (!Number.isInteger(trainNumber) || trainNumber <= 0) {
        return jsonResponse(
          { error: "Train number must be a positive integer." },
          400
        );
      }

      const { data: existing, error: existingErr } = await supabase
        .from("trains")
        .select("train_number")
        .eq("train_number", trainNumber)
        .maybeSingle();
      if (existingErr) throw new Error(existingErr.message);
      if (existing) {
        return jsonResponse({ error: "Train number already exists." }, 400);
      }

      if (!trainName) {
        return jsonResponse({ error: "Train name cannot be empty." }, 400);
      }

      const arrMin = convertToMinutes(arrivalTime);
      if (arrMin === null) {
        return jsonResponse(
          {
            error:
              "Invalid arrival time format. Use HH:MM in 24-hour format.",
          },
          400
        );
      }

      const depMin = convertToMinutes(departureTime);
      if (depMin === null) {
        return jsonResponse(
          {
            error:
              "Invalid departure time format. Use HH:MM in 24-hour format.",
          },
          400
        );
      }

      if (depMin <= arrMin) {
        return jsonResponse(
          { error: "Departure time must be strictly after arrival time." },
          400
        );
      }

      if (!Number.isInteger(priority) || priority < 1 || priority > 3) {
        return jsonResponse(
          { error: "Priority must be 1 (High), 2 (Medium), or 3 (Normal)." },
          400
        );
      }

      const { data: inserted, error: insertErr } = await supabase
        .from("trains")
        .insert({
          train_number: trainNumber,
          train_name: trainName,
          arrival_time: arrivalTime,
          departure_time: departureTime,
          arrival_minutes: arrMin,
          departure_minutes: depMin,
          priority,
          platform: 0,
          delayed: false,
          updated_at: new Date().toISOString(),
        })
        .select("*")
        .single();

      if (insertErr) throw new Error(insertErr.message);
      return jsonResponse(rowToTrain(inserted as TrainRow), 201);
    }

    // 3. POST /api/schedule
    if (method === "POST" && path === "/api/schedule") {
      let numberOfPlatforms = await getNumberOfPlatforms(supabase);
      const body = await req.json().catch(() => null);
      if (
        body &&
        typeof body === "object" &&
        body.numberOfPlatforms !== undefined
      ) {
        const parsed = Number(body.numberOfPlatforms);
        if (Number.isFinite(parsed)) {
          numberOfPlatforms = await setNumberOfPlatforms(supabase, parsed);
        }
      }

      const currentTrains = await getTrains(supabase);
      const { trains: updatedTrains, waitingQueue } = automaticScheduling(
        currentTrains,
        numberOfPlatforms
      );

      if (updatedTrains.length > 0) {
        const updates = updatedTrains.map((t) => ({
          train_number: t.trainNumber,
          train_name: t.trainName,
          arrival_time: t.arrivalTime,
          departure_time: t.departureTime,
          arrival_minutes: t.arrivalMinutes,
          departure_minutes: t.departureMinutes,
          priority: t.priority,
          platform: t.platform,
          delayed: t.delayed,
          updated_at: new Date().toISOString(),
        }));
        const { error: upsertErr } = await supabase
          .from("trains")
          .upsert(updates, { onConflict: "train_number" });
        if (upsertErr) throw new Error(upsertErr.message);
      }

      const assignedTrains = updatedTrains.filter((t) => t.platform > 0);
      return jsonResponse({
        success: true,
        numberOfPlatforms,
        assignedTrains,
        waitingQueue,
      });
    }

    // 4. PUT /api/trains/:id/delay
    const delayMatch = path.match(/^\/api\/trains\/(\d+)\/delay$/);
    if (method === "PUT" && delayMatch) {
      const trainNumber = Number(delayMatch[1]);
      const body = await req.json().catch(() => null);
      if (!body || body.delayMinutes === undefined) {
        return jsonResponse(
          { error: "Expected JSON body containing 'delayMinutes'" },
          400
        );
      }

      const delayMinutes = Number(body.delayMinutes);
      if (!Number.isInteger(delayMinutes) || delayMinutes <= 0) {
        return jsonResponse(
          { error: "Delay minutes must be greater than 0." },
          400
        );
      }

      const { data: existing, error: fetchErr } = await supabase
        .from("trains")
        .select("*")
        .eq("train_number", trainNumber)
        .maybeSingle();
      if (fetchErr) throw new Error(fetchErr.message);
      if (!existing) {
        return jsonResponse({ error: "Train not found." }, 404);
      }

      const row = existing as TrainRow;
      const newArrMin = row.arrival_minutes + delayMinutes;
      const newDepMin = row.departure_minutes + delayMinutes;
      const newArrTime = minutesToTime(newArrMin);
      const newDepTime = minutesToTime(newDepMin);

      const { data: updated, error: updateErr } = await supabase
        .from("trains")
        .update({
          arrival_time: newArrTime,
          departure_time: newDepTime,
          arrival_minutes: newArrMin,
          departure_minutes: newDepMin,
          delayed: true,
          updated_at: new Date().toISOString(),
        })
        .eq("train_number", trainNumber)
        .select("*")
        .single();
      if (updateErr) throw new Error(updateErr.message);

      return jsonResponse({
        success: true,
        message: "Train delayed successfully",
        train: rowToTrain(updated as TrainRow),
      });
    }

    // 5. PUT /api/trains/:id/reschedule
    const rescheduleMatch = path.match(/^\/api\/trains\/(\d+)\/reschedule$/);
    if (method === "PUT" && rescheduleMatch) {
      const trainNumber = Number(rescheduleMatch[1]);
      const numberOfPlatforms = await getNumberOfPlatforms(supabase);
      const trains = await getTrains(supabase);
      const target = trains.find((t) => t.trainNumber === trainNumber);

      if (!target) {
        return jsonResponse({ error: "Train not found." }, 404);
      }

      const oldPlatform = target.platform;
      target.platform = 0;

      let bestPlatform = -1;
      let minAssigned = 1_000_000;

      for (let platform = 1; platform <= numberOfPlatforms; platform++) {
        if (
          isPlatformAvailable(
            trains,
            platform,
            target.arrivalMinutes,
            target.departureMinutes,
            trainNumber
          )
        ) {
          const assignedCount = trains.filter(
            (t) => t.platform === platform
          ).length;
          if (assignedCount < minAssigned) {
            minAssigned = assignedCount;
            bestPlatform = platform;
          }
        }
      }

      const newPlatform = bestPlatform !== -1 ? bestPlatform : 0;
      const { data: updated, error: updateErr } = await supabase
        .from("trains")
        .update({
          platform: newPlatform,
          updated_at: new Date().toISOString(),
        })
        .eq("train_number", trainNumber)
        .select("*")
        .single();
      if (updateErr) throw new Error(updateErr.message);

      return jsonResponse({
        success: true,
        trainNumber,
        oldPlatform,
        newPlatform,
        train: rowToTrain(updated as TrainRow),
      });
    }

    // 6. PUT /api/trains/:id (edit train) & DELETE /api/trains/:id (delete train)
    const trainIdMatch = path.match(/^\/api\/trains\/(\d+)$/);
    if (trainIdMatch && method === "PUT") {
      const trainNumber = Number(trainIdMatch[1]);
      const body = await req.json().catch(() => null);
      if (!body || typeof body !== "object") {
        return jsonResponse({ error: "Invalid JSON body format" }, 400);
      }

      const { data: existing, error: fetchErr } = await supabase
        .from("trains")
        .select("*")
        .eq("train_number", trainNumber)
        .maybeSingle();
      if (fetchErr) throw new Error(fetchErr.message);
      if (!existing) {
        return jsonResponse({ error: "Train not found." }, 404);
      }

      const row = existing as TrainRow;
      const trainName =
        body.trainName !== undefined
          ? String(body.trainName).trim()
          : row.train_name;
      const arrivalTime =
        body.arrivalTime !== undefined
          ? String(body.arrivalTime).trim()
          : row.arrival_time;
      const departureTime =
        body.departureTime !== undefined
          ? String(body.departureTime).trim()
          : row.departure_time;
      const priority =
        body.priority !== undefined ? Number(body.priority) : row.priority;
      const delayed =
        body.delayed !== undefined ? Boolean(body.delayed) : row.delayed;

      if (!trainName) {
        return jsonResponse({ error: "Train name cannot be empty." }, 400);
      }

      const arrMin = convertToMinutes(arrivalTime);
      if (arrMin === null) {
        return jsonResponse(
          {
            error:
              "Invalid arrival time format. Use HH:MM in 24-hour format.",
          },
          400
        );
      }

      const depMin = convertToMinutes(departureTime);
      if (depMin === null) {
        return jsonResponse(
          {
            error:
              "Invalid departure time format. Use HH:MM in 24-hour format.",
          },
          400
        );
      }

      if (depMin <= arrMin) {
        return jsonResponse(
          { error: "Departure time must be strictly after arrival time." },
          400
        );
      }

      if (!Number.isInteger(priority) || priority < 1 || priority > 3) {
        return jsonResponse(
          { error: "Priority must be 1 (High), 2 (Medium), or 3 (Normal)." },
          400
        );
      }

      const { data: updated, error: updateErr } = await supabase
        .from("trains")
        .update({
          train_name: trainName,
          arrival_time: arrivalTime,
          departure_time: departureTime,
          arrival_minutes: arrMin,
          departure_minutes: depMin,
          priority,
          delayed,
          updated_at: new Date().toISOString(),
        })
        .eq("train_number", trainNumber)
        .select("*")
        .single();
      if (updateErr) throw new Error(updateErr.message);

      return jsonResponse({
        success: true,
        train: rowToTrain(updated as TrainRow),
      });
    }

    if (trainIdMatch && method === "DELETE") {
      const trainNumber = Number(trainIdMatch[1]);
      const { data: deleted, error: delErr } = await supabase
        .from("trains")
        .delete()
        .eq("train_number", trainNumber)
        .select("train_number")
        .maybeSingle();
      if (delErr) throw new Error(delErr.message);
      if (!deleted) {
        return jsonResponse({ error: "Train not found." }, 404);
      }
      return jsonResponse({ success: true, trainNumber });
    }

    // 7. GET /api/conflicts
    if (method === "GET" && path === "/api/conflicts") {
      const trains = await getTrains(supabase);
      return jsonResponse(detectConflicts(trains));
    }

    // 8. GET /api/stats
    if (method === "GET" && path === "/api/stats") {
      const [trains, numberOfPlatforms] = await Promise.all([
        getTrains(supabase),
        getNumberOfPlatforms(supabase),
      ]);
      return jsonResponse(getSystemStats(trains, numberOfPlatforms));
    }

    // 9. POST /api/reload
    if (method === "POST" && path === "/api/reload") {
      const trains = await getTrains(supabase);
      return jsonResponse({
        success: true,
        message: "Data successfully reloaded from database",
        totalTrains: trains.length,
        trains,
      });
    }

    // 10. GET /api/export
    if (method === "GET" && path === "/api/export") {
      const [trains, numberOfPlatforms] = await Promise.all([
        getTrains(supabase),
        getNumberOfPlatforms(supabase),
      ]);
      const exportedAt = new Date()
        .toISOString()
        .replace("T", " ")
        .slice(0, 19);
      return jsonResponse(
        {
          system: "RailFlow Advanced Railway Scheduling System",
          version: "2.0.0",
          exportedAt,
          numberOfPlatforms,
          totalTrains: trains.length,
          trains,
        },
        200,
        {
          "Content-Disposition":
            'attachment; filename="railway_system_backup.json"',
        }
      );
    }

    return jsonResponse({ error: `Route not found: ${method} ${path}` }, 404);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return jsonResponse({ error: message }, 500);
  }
});


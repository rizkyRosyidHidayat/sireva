import { error, json } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import { GOOGLE_SCRIPT_URL } from '$app/env/private';

export interface ReservationPayload {
  name: string;
  phone: string;
  date: string;
  time: string;
}

export interface Reservation {
  date: string;
  time: string;
}

export const GET: RequestHandler = async () => {
  try {
    const response = await fetch(GOOGLE_SCRIPT_URL);
    const { data }: { data: Reservation[] } = await response.json();
    const formattedData = data.map((reservation: Reservation) => {
      const date = new Date(reservation.time);
      const localTime = new Intl.DateTimeFormat('default', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(date);
      return {
        ...reservation,
        time: localTime
      };
    });
    return json({ success: true, data: formattedData }, { status: 200 });
  } catch (e) {
    console.error(e);
    return error(500, { message: "Internal server error" });
  }
}

export const POST: RequestHandler = async ({ request }) => {
  try {
    const payload = await request.json();
    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: payload.name,
        phone: payload.phone,
        date: payload.date,
        time: payload.time,
        // status: "pending",
      }),
    });

    const data = await response.json();

    if (data.result === "success") {
      return json({ success: true, message: "Reservation created successfully" }, { status: 200 });
    } else {
      return error(400, { message: "Failed to create reservation" });
    }
  } catch (e) {
    console.error(e);
    return error(500, { message: "Internal server error" });
  }
};
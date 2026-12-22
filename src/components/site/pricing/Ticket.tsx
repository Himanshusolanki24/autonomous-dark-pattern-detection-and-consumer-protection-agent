"use client";

// The Day Pass, with the moment it would end if it started now.

import { useEffect, useState } from "react";
import p from "./pricing.module.css";

const DAY_MS = 24 * 60 * 60 * 1000;

export function Ticket() {
  // Filled in after load, because the server does not know the visitor's clock.
  const [end, setEnd] = useState("");

  useEffect(() => {
    const show = () =>
      setEnd(new Date(Date.now() + DAY_MS).toLocaleString("en-IN", { weekday: "long", hour: "numeric", minute: "2-digit" }));
    const first = setTimeout(show, 0);
    const id = setInterval(show, 30_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  return (
    <div className={p.ticket}>
      <div className={p.ticketMain}>
        <p>Day Pass</p>
        <p className={p.ticketHours}>24 hours</p>
        <p className={p.ticketEnd}>{end ? `Start now and it ends ${end}.` : "It ends by itself."}</p>
      </div>
      <div className={p.ticketStub}>
        <p className={p.ticketPrice}>₹149</p>
        <p>once</p>
      </div>
    </div>
  );
}

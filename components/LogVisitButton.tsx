"use client";

import { useState } from "react";
import LogVisitDialog from "./LogVisitDialog";

export default function LogVisitButton({
  accountNumber,
  customerName,
  existingPeople = [],
  defaultPersonName,
  className,
  label = "Log visit",
}: {
  accountNumber: string;
  customerName?: string;
  existingPeople?: string[];
  defaultPersonName?: string;
  className?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className={className ?? "btn-primary"} onClick={() => setOpen(true)}>
        {label}
      </button>
      {open && (
        <LogVisitDialog
          accountNumber={accountNumber}
          customerName={customerName}
          existingPeople={existingPeople}
          defaultPersonName={defaultPersonName}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

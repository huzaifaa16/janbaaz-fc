import { ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date | undefined): string {
  if (!date) return "";
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(date: string | Date | undefined): string {
  if (!date) return "";
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getInitials(name: string): string {
  if (!name) return "FC";
  return name
    .split(" ")
    .map((word) => word[0])
    .filter(Boolean)
    .slice(0, 3)
    .join("")
    .toUpperCase();
}

/**
 * Calculates season end date as exactly one calendar month after start date.
 * Handles month-end boundaries safely (e.g. Jan 31 -> Feb 28/29, Mar 31 -> Apr 30).
 */
export function calculateSeasonEndDate(startDateStr: string): string {
  if (!startDateStr) return "";
  const [yearStr, monthStr, dayStr] = startDateStr.split("-");
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10); // 1-12
  const day = parseInt(dayStr, 10);

  if (isNaN(year) || isNaN(month) || isNaN(day)) return "";

  let targetYear = year;
  let targetMonth = month + 1;
  if (targetMonth > 12) {
    targetYear += 1;
    targetMonth = 1;
  }

  // Day 0 of targetMonth+1 gives last day of targetMonth
  const daysInTargetMonth = new Date(targetYear, targetMonth, 0).getDate();
  const targetDay = Math.min(day, daysInTargetMonth);

  const yyyy = targetYear.toString();
  const mm = targetMonth.toString().padStart(2, "0");
  const dd = targetDay.toString().padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Determines current status of a season based on local dates.
 */
export function getSeasonStatus(
  startDate: Date | string,
  endDate: Date | string
): "Upcoming" | "Active" | "Completed" {
  const now = new Date();
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);

  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  if (now < start) {
    return "Upcoming";
  }
  if (now > end) {
    return "Completed";
  }
  return "Active";
}

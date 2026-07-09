import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const MAX_QUOTA_SESSION = 5;
export const DURATION_SESSION = 60; // minutes
export const OPEN_HOUR = "08:00"; // 24 hours format
export const CLOSED_HOUR = "17:00"; // 24 hours format
export const ADMIN_WA_NUMBER = "6281234567890";
export const OPENING_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type WithoutChild<T> = T extends { child?: any } ? Omit<T, "child"> : T;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type WithoutChildren<T> = T extends { children?: any } ? Omit<T, "children"> : T;
export type WithoutChildrenOrChild<T> = WithoutChildren<WithoutChild<T>>;
export type WithElementRef<T, U extends HTMLElement = HTMLElement> = T & { ref?: U | null };

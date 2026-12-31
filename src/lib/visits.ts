import { useEffect } from "react";

/*
 * tabz.space counts views of its landing, sign-in and sign-up pages, without
 * cookies. Boards, links, the reader and everything after signing in are never
 * reported, and neither is anything of a copy you host yourself.
 */

const HOSTS = ["tabz.space", "www.tabz.space"];
const COUNTER =
	"https://app.bloodhog.com/t.js?k=bhp_rErsRhPdd2EF8znFI8SJ3kfDG6CeikQkjxO4kOt-fjo";

type Counter = { capture(name: string): void; page(): void };
declare global {
	interface Window {
		bloodhog?: Counter | [string][];
	}
}

/** With this in place, a script that arrives late stops at once. */
const off: Counter = { capture() {}, page() {} };
let counting = false;

function show() {
	counting = true;
	const counter = window.bloodhog;
	if (counter === off) window.bloodhog = [["page"]];
	else if (counter && !Array.isArray(counter)) counter.page();
	if (counter || !HOSTS.includes(window.location.hostname)) return;

	window.bloodhog = [["page"]];
	// The script also reports uncaught errors. Those of private pages stay here.
	for (const type of ["error", "unhandledrejection"])
		window.addEventListener(
			type,
			(event) => {
				if (!counting) event.stopImmediatePropagation();
			},
			true,
		);
	const tag = document.createElement("script");
	tag.referrerPolicy = "no-referrer";
	tag.dataset.manual = "";
	tag.text = `(async u=>{try{await fetch(u,{referrerPolicy:"no-referrer"});await import(u)}catch{}})("${COUNTER}")`;
	document.head.append(tag);
}

function hide() {
	counting = false;
	if (Array.isArray(window.bloodhog)) window.bloodhog = off;
}

/** For public pages only: counts a view while the component is on screen. */
export function useCountedPage() {
	useEffect(() => {
		show();
		return hide;
	}, []);
}

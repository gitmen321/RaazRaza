import { projects } from "../src/data.ts";
await Promise.all(
  [
    ...projects.flatMap((p) => Object.values(p.links)),
    "https://github.com/gitmen321",
    "https://www.linkedin.com/in/muhammad-raz-ch-a77535277/",
  ].map(async (url) => {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(25000) });
      console.log(url, res.status);
      await res.body?.cancel();
    } catch (e) {
      console.log(url, e.message);
    }
  }),
);

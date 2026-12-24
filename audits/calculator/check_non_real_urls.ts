import fs from "fs";

const { nonReal } = JSON.parse(fs.readFileSync("audits/calculator/classification_summary.json", "utf8"));

function csvEscape(v: string | number): string {
  const s = String(v ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

async function main() {
  const rows = ["slug,url,category,classification,reason,http_status,redirect_location,robots_meta"];
  for (const item of nonReal) {
    let status = 0;
    let location = "";
    let robots = "";
    try {
      const resp = await fetch(`http://localhost:3002${item.url}`, { redirect: "manual" });
      status = resp.status;
      location = resp.headers.get("location") || "";
      if (status === 200) {
        const html = await resp.text();
        const m = html.match(/<meta[^>]+name=["']robots["'][^>]+content=["']([^"']+)["']/i)
          || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']robots["']/i);
        robots = m ? m[1] : "index (no noindex meta)";
      }
    } catch (e: any) {
      status = -1;
      robots = e.message || "fetch error";
    }
    rows.push(
      [item.slug, item.url, item.category, item.classification, item.reason, status, location, robots]
        .map(csvEscape)
        .join(",")
    );
  }
  fs.writeFileSync("audits/calculator/non_real_calculators.csv", rows.join("\n"), "utf8");
  console.log(`Saved audits/calculator/non_real_calculators.csv (${nonReal.length} rows).`);
}

main();

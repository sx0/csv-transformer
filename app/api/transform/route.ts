import { NextResponse } from "next/server";
import { parse } from "csv-parse/sync";
import { stringify } from "csv-stringify/sync";
import { format } from "date-fns";

export async function POST(req: Request) {
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing file" }, { status: 400 });
  }

  // Power Query used Encoding=1252
  const buf = Buffer.from(await file.arrayBuffer());
  const text = buf.toString("latin1");

  const rows: string[][] = parse(text, {
    delimiter: ",",
    relax_column_count: true,
    skip_empty_lines: true,
  });

  const outRows = rows
    .filter((r) => r.length >= 5)
    .map((r) => {
      const col1 = r[0] ?? "";
      const col2 = r[1] ?? "";
      const col3 = r[2] ?? "";
      const col4 = r[3] ?? "";
      const col5 = r[4] ?? "";

      let outDate = col4;
      const d = new Date(col4);
      if (!isNaN(d.getTime())) {
        outDate = format(d, "MM/dd/yyyy");
      }

      return ["Check", outDate, col2, col1, col3, col5];
    });

  const csv = stringify(outRows, { header: false });

  const now = new Date();
  const pad = (n: number) => n.toString().padStart(2, "0");

  const fileName =
    `positive_pay_` +
    `${now.getFullYear()}` +
    `${pad(now.getMonth() + 1)}` +
    `${pad(now.getDate())}_` +
    `${pad(now.getHours())}` +
    `${pad(now.getMinutes())}` +
    `${pad(now.getSeconds())}.csv`;

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${fileName}"`,
    },
});

}

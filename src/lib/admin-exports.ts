import { ORDER_STATUS_META, type Order } from "@/data/seed";
import { formatDT } from "@/data/tunisia";

function csvEscape(value: string | number | undefined): string {
  const str = String(value ?? "");
  if (/[",\n\r;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadOrdersCsv(orders: Order[]) {
  const headers = [
    "N° Commande",
    "Date",
    "Statut",
    "Client",
    "Téléphone",
    "Email",
    "Gouvernorat",
    "Adresse",
    "Notes",
    "Articles",
    "Sous-total (DT)",
    "Livraison (DT)",
    "Total COD (DT)",
  ];

  const rows = orders.map((o) => {
    const itemsText = o.items
      .map((i) => `${i.quantity}x ${i.name} (${i.color}/${i.size})`)
      .join(" | ");

    return [
      o.orderNumber,
      new Date(o.createdAt).toLocaleString("fr-FR"),
      ORDER_STATUS_META[o.status].label,
      o.customer.fullName,
      o.customer.phone,
      o.customer.email ?? "",
      o.customer.governorate,
      o.customer.address,
      o.customer.notes ?? "",
      itemsText,
      o.subtotal,
      o.shippingFee,
      o.total,
    ]
      .map(csvEscape)
      .join(",");
  });

  // UTF-8 BOM so Excel opens French/Tunisian accents cleanly
  const csvContent = "\uFEFF" + [headers.map(csvEscape).join(","), ...rows].join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `marco-benucci-commandes-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadJsonFile(filename: string, content: string) {
  const blob = new Blob([content], { type: "application/json;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function printDeliverySlip(order: Order) {
  const win = window.open("", "_blank", "width=820,height=920");
  if (!win) return;

  const itemsHtml = order.items
    .map(
      (item) => `
      <tr>
        <td>${escapeHtml(item.name)}</td>
        <td>${escapeHtml(item.color)} / ${escapeHtml(item.size)}</td>
        <td style="text-align:center;">${item.quantity}</td>
        <td style="text-align:right;">${escapeHtml(formatDT(item.price * item.quantity))}</td>
      </tr>`,
    )
    .join("");

  const html = `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <title>Bon de livraison ${escapeHtml(order.orderNumber)}</title>
    <style>
      * { box-sizing: border-box; }
      body { font-family: system-ui, -apple-system, sans-serif; color: #111; margin: 0; padding: 32px; }
      .slip { max-width: 720px; margin: 0 auto; border: 1.5px solid #111; padding: 28px; }
      .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #ddd; padding-bottom: 18px; }
      .brand { font-family: Georgia, serif; font-size: 28px; letter-spacing: 0.02em; }
      .eyebrow { font-size: 10px; text-transform: uppercase; letter-spacing: 0.2em; color: #666; }
      .cod-box { border: 2px solid #111; padding: 12px 18px; text-align: right; background: #f8f6f2; }
      .cod-amount { font-size: 22px; font-weight: 700; margin-top: 4px; }
      .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 22px 0; }
      .card { border: 1px solid #ddd; padding: 14px; font-size: 13px; line-height: 1.55; }
      table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
      th, td { border-bottom: 1px solid #e5e5e5; padding: 10px 8px; text-align: left; }
      th { font-size: 10px; text-transform: uppercase; letter-spacing: 0.16em; color: #555; border-bottom: 1.5px solid #111; }
      .totals { margin-top: 16px; margin-left: auto; width: 260px; font-size: 13px; }
      .totals div { display: flex; justify-content: space-between; padding: 5px 0; }
      .totals .grand { border-top: 1.5px solid #111; margin-top: 6px; padding-top: 8px; font-size: 16px; font-weight: 700; }
      .footer { margin-top: 32px; display: flex; justify-content: space-between; font-size: 12px; color: #555; border-top: 1px dashed #bbb; padding-top: 16px; }
      .sig { width: 220px; border-top: 1px solid #999; padding-top: 6px; text-align: center; margin-top: 34px; }
      @media print { body { padding: 0; } .no-print { display: none; } }
    </style>
  </head>
  <body>
    <div class="slip">
      <div class="header">
        <div style="display:flex;align-items:flex-start;gap:14px;">
          <svg width="44" height="44" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" style="flex-shrink:0;">
            <path d="M12 5H52L59 12V52L52 59H12L5 52V12L12 5Z" fill="#131210" stroke="#111" stroke-width="2"/>
            <path d="M15.5 44.5V21.5L23.75 34.5L32 21.5V44.5" stroke="#fff" stroke-width="2.5" stroke-linecap="square"/>
            <path d="M36 21.5H43.4C46.7 21.5 48.9 23.4 48.9 26.4C48.9 28.9 47.3 30.6 44.8 31.3C47.8 32 49.7 34 49.7 37C49.7 40.7 47 43.2 43.1 43.2H36V21.5Z" stroke="#C29B6C" stroke-width="2.3"/>
            <path d="M36 31.6H44.3" stroke="#C29B6C" stroke-width="1.8"/>
          </svg>
          <div>
            <div class="brand">MARCO BENUCCI.</div>
            <div class="eyebrow" style="margin-top:4px;">Bon de livraison · Paiement à la livraison (COD)</div>
            <div style="margin-top:8px;font-size:13px;">
              <strong>Commande :</strong> ${escapeHtml(order.orderNumber)}<br/>
              <strong>Date :</strong> ${escapeHtml(new Date(order.createdAt).toLocaleString("fr-FR"))}
            </div>
          </div>
        </div>
        <div class="cod-box">
          <div class="eyebrow">Montant à encaisser</div>
          <div class="cod-amount">${escapeHtml(formatDT(order.total))}</div>
        </div>
      </div>

      <div class="grid">
        <div class="card">
          <div class="eyebrow" style="margin-bottom:6px;">Destinataire</div>
          <strong>${escapeHtml(order.customer.fullName)}</strong><br/>
          Tél : <strong>${escapeHtml(order.customer.phone)}</strong><br/>
          ${order.customer.email ? `${escapeHtml(order.customer.email)}<br/>` : ""}
          ${escapeHtml(order.customer.address)}<br/>
          <strong>${escapeHtml(order.customer.governorate)}, Tunisie</strong>
        </div>
        <div class="card">
          <div class="eyebrow" style="margin-bottom:6px;">Expéditeur & Instructions</div>
          <strong>Maison Marco Benucci</strong><br/>
          Statut : ${escapeHtml(ORDER_STATUS_META[order.status].label)}<br/>
          Mode : Espèces à la livraison (COD)<br/>
          ${order.customer.notes ? `<div style="margin-top:6px;"><em>Note : ${escapeHtml(order.customer.notes)}</em></div>` : ""}
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Article</th>
            <th>Variante</th>
            <th style="text-align:center;">Qté</th>
            <th style="text-align:right;">Montant</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>

      <div class="totals">
        <div><span>Sous-total</span><span>${escapeHtml(formatDT(order.subtotal))}</span></div>
        <div><span>Livraison</span><span>${order.shippingFee === 0 ? "Gratuite" : escapeHtml(formatDT(order.shippingFee))}</span></div>
        <div class="grand"><span>Total COD</span><span>${escapeHtml(formatDT(order.total))}</span></div>
      </div>

      <div class="footer">
        <div>
          Échange possible sous 7 jours · Merci pour votre confiance.
        </div>
        <div class="sig">Signature destinataire</div>
      </div>
    </div>
    <script>window.onload = function() { window.print(); };</script>
  </body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}

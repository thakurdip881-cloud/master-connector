/* 🔗 लिंक जाँच (कनेक्टर ऑडिट) — 20-12
   हुक्म: "लिंक जाँचो <लिंक / ID / नंबर>" — हर लिंक सही है या टूटा, बताता है।
   छोटी गलतियाँ खुद ठीक: t.me/... में https:// जोड़ना, ID में @ जोड़ना, नंबर की खाली जगह हटाना।
   सिर्फ़ मालिक के लिए। फ़ोन पर ही चलता है — कोई इंटरनेट/डेटा नहीं लगता। */
(function (root) {
  "use strict";

  const CONNECTOR_AUDIT_CONFIG = Object.freeze({
    ownerLocked: true,
    ownerAndBackupId: "@WorkforhomeIndia",
    expectedVersions: Object.freeze({
      dipApp: "dip-master-ai-v19",
      masterConnector: "mc-v67",
      mcApk: "v23"
    })
  });

  function normalizeValue(rawValue) {
    let value = String(rawValue || "").trim();
    // नंबर में खाली जगह/डैश, जैसे "91360 63435"
    if (/^\+?[0-9][0-9\s-]{8,20}$/.test(value)) value = value.replace(/[\s-]/g, "");
    // https:// के बिना Telegram लिंक, जैसे "t.me/abc"
    if (/^(www\.)?(t\.me|telegram\.me)\//i.test(value)) value = "https://" + value.replace(/^www\./i, "");
    // @ के बिना Telegram ID, जैसे "WorkforhomeIndia"
    if (/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(value)) value = "@" + value;
    return value;
  }

  function checkConnectorLink(rawValue) {
    const original = String(rawValue || "").trim();
    const value = normalizeValue(rawValue);
    const issues = [];
    if (!value) issues.push("EMPTY_LINK_OR_ID");
    if (/\s/.test(value)) issues.push("CONTAINS_WHITESPACE");
    if (/\.(crdownload|part|tmp)$/i.test(value)) issues.push("INCOMPLETE_DOWNLOAD_FILE");

    const isUrl = /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(value);
    const isTelegramLink = /^https?:\/\/(t\.me|telegram\.me)\/[A-Za-z0-9_]+/i.test(value);
    const isHandle = /^@[A-Za-z0-9_]{3,}$/.test(value);
    const isPhone = /^\+?[0-9]{10,15}$/.test(value);
    if (!isUrl && !isTelegramLink && !isHandle && !isPhone) issues.push("INVALID_LINK_OR_TARGET_FORMAT");

    return {
      valid: issues.length === 0,
      originalValue: original,
      checkedValue: value,
      autoFixed: original !== value,
      kind: isTelegramLink ? "TELEGRAM_LINK" : isUrl ? "WEB_URL" : isHandle ? "USERNAME_ID" : isPhone ? "PHONE_NUMBER" : "UNKNOWN",
      issues
    };
  }

  function checkVersions(actualVersions) {
    const expected = CONNECTOR_AUDIT_CONFIG.expectedVersions;
    const actual = actualVersions && typeof actualVersions === "object" ? actualVersions : {};
    const results = Object.keys(expected).map((name) => {
      const want = expected[name];
      const got = actual[name] == null ? "" : String(actual[name]).trim();
      return { name, expected: want, actual: got || null, status: !got ? "MISSING" : got === want ? "OK" : "MISMATCH" };
    });
    return { allOk: results.every((r) => r.status === "OK"), mismatchCount: results.filter((r) => r.status !== "OK").length, results };
  }

  function auditConnectorBatch(items, actualVersions) {
    const list = Array.isArray(items) ? items : [];
    const results = list.map(checkConnectorLink);
    const report = {
      checkedAt: new Date().toISOString(),
      ownerId: CONNECTOR_AUDIT_CONFIG.ownerAndBackupId,
      totalChecked: results.length,
      brokenCount: results.filter((r) => !r.valid).length,
      autoFixedCount: results.filter((r) => r.autoFixed).length,
      results
    };
    if (actualVersions) report.versions = checkVersions(actualVersions);
    return report;
  }

  // हुक्म के लिखे शब्दों में से लिंक / ID / नंबर निकालना
  function extractItems(text) {
    const s = String(text || "");
    const re = /(https?:\/\/[^\s,]+|(?:www\.)?(?:t|telegram)\.me\/[^\s,]+|@[A-Za-z0-9_]+|\+?\d[\d -]{8,18}\d|[^\s,]+\.(?:crdownload|part|tmp))/gi;
    return (s.match(re) || []).map((x) => x.trim()).filter(Boolean);
  }

  const KIND_HI = { TELEGRAM_LINK: "Telegram लिंक", WEB_URL: "वेब लिंक", USERNAME_ID: "Telegram ID", PHONE_NUMBER: "नंबर", UNKNOWN: "पहचान नहीं हुई" };
  const ISSUE_HI = {
    EMPTY_LINK_OR_ID: "खाली है",
    CONTAINS_WHITESPACE: "बीच में खाली जगह है",
    INCOMPLETE_DOWNLOAD_FILE: "फ़ाइल पूरी डाउनलोड नहीं हुई",
    INVALID_LINK_OR_TARGET_FORMAT: "लिंक/ID/नंबर सही नहीं"
  };

  function toHindi(report) {
    if (!report || !report.totalChecked) return "🔗 कोई लिंक, ID या नंबर नहीं मिला। ऐसे बोलें: \"लिंक जाँचो t.me/abc 9136063435\"";
    const ok = report.totalChecked - report.brokenCount;
    const lines = [`🔗 लिंक जाँच — कुल ${report.totalChecked} · ✅ सही ${ok} · ❌ टूटे ${report.brokenCount}`];
    report.results.forEach((r, i) => {
      const fix = r.autoFixed && r.valid ? ` (ठीक करके: ${r.checkedValue})` : "";
      const why = r.valid ? "" : " — " + r.issues.map((k) => ISSUE_HI[k] || k).join(", ");
      lines.push(`${i + 1}. ${r.valid ? "✅" : "❌"} ${r.originalValue || "(खाली)"} · ${KIND_HI[r.kind] || r.kind}${fix}${why}`);
    });
    if (report.versions) {
      lines.push("", "📦 वर्ज़न:");
      report.versions.results.forEach((v) => {
        const st = v.status === "OK" ? "✅ सही" : v.status === "MISSING" ? "⚠️ नहीं मिला" : `❌ अलग (${v.actual})`;
        lines.push(`• ${v.name}: ${v.expected} — ${st}`);
      });
    }
    return lines.join("\n");
  }

  const api = { CONNECTOR_AUDIT_CONFIG, normalizeValue, checkConnectorLink, checkVersions, auditConnectorBatch, extractItems, toHindi };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.ConnectorAudit = api;
})(typeof window !== "undefined" ? window : typeof globalThis !== "undefined" ? globalThis : null);

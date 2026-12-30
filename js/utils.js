/* ==========================================================================
   Qurio Utility Helpers
   ========================================================================== */

(function (global) {
  "use strict";

  const OPTION_LETTERS = ["A", "B", "C", "D"];

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function shuffle(array) {
    const copy = array.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, "0");
  }

  function formatDuration(totalSeconds) {
    const sec = Math.max(0, Math.round(totalSeconds || 0));
    const hours = Math.floor(sec / 3600);
    const minutes = Math.floor((sec % 3600) / 60);
    const seconds = sec % 60;
    if (hours > 0) {
      return `${hours}:${pad2(minutes)}:${pad2(seconds)}`;
    }
    return `${pad2(minutes)}:${pad2(seconds)}`;
  }

  function formatDate(isoString, includeTime) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "—";
    const datePart = date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    if (!includeTime) return datePart;
    const timePart = date.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return `${datePart}, ${timePart}`;
  }

  function getStanding(percentage) {
    if (percentage >= 90) {
      return {
        label: "Distinction",
        tagClass: "tag--pass",
        passed: true,
        summary: "Exceptional command of the material across foundational and advanced items.",
      };
    }
    if (percentage >= 80) {
      return {
        label: "Merit",
        tagClass: "tag--pass",
        passed: true,
        summary: "Strong, consistent accuracy exceeding the standard examination threshold.",
      };
    }
    if (percentage >= 70) {
      return {
        label: "Pass",
        tagClass: "tag--pass",
        passed: true,
        summary: "Satisfactory performance meeting the 70% pass requirement.",
      };
    }
    if (percentage >= 50) {
      return {
        label: "Below Pass",
        tagClass: "tag--warn",
        passed: false,
        summary: "Partial mastery demonstrated. Review the missed items and explanatory notes below.",
      };
    }
    return {
      label: "Fail",
      tagClass: "tag--fail",
      passed: false,
      summary: "Below the required threshold. Revisit the core concepts before reattempting this assessment.",
    };
  }

  function csvCell(value) {
    const str = String(value == null ? "" : value);
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function downloadCsv(filename, rows) {
    const content = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function uid(prefix) {
    return `${prefix || "id"}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  global.QurioUtils = {
    OPTION_LETTERS,
    escapeHtml,
    shuffle,
    pad2,
    formatDuration,
    formatDate,
    getStanding,
    downloadCsv,
    uid,
  };
})(window);

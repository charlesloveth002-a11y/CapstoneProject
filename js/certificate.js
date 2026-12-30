/* ==========================================================================
   Qurio Certificate Generator
   Renders a crisp, print-grade 2400×1700 PNG certificate using pure Canvas 2D
   with zero external dependencies or CORS constraints (works on file:// & HTTP).
   ========================================================================== */

(function (global) {
  "use strict";

  /**
   * Compute track completion status and certificate tier from local history.
   */
  function getTrackCertificateData(track, papers, history) {
    const bestAttemptByPaper = {};
    for (let i = 0; i < history.length; i += 1) {
      const a = history[i];
      if (!bestAttemptByPaper[a.paperId] || a.percentage > bestAttemptByPaper[a.paperId].percentage) {
        bestAttemptByPaper[a.paperId] = a;
      }
    }

    const modules = papers.map((paper) => {
      const best = bestAttemptByPaper[paper.id] || null;
      return {
        id: paper.id,
        order: paper.order,
        code: paper.code,
        title: paper.title,
        completed: Boolean(best),
        score: best ? best.percentage : null,
        completedAt: best ? best.completedAt : null,
      };
    });

    const completedModules = modules.filter((m) => m.completed);
    const completedCount = completedModules.length;
    const totalCount = modules.length;
    const eligible = totalCount > 0 && completedCount === totalCount;

    const avgScore = completedCount
      ? Math.round(completedModules.reduce((sum, m) => sum + m.score, 0) / completedCount)
      : null;

    let latestDateIso = null;
    if (completedModules.length) {
      completedModules.forEach((m) => {
        if (!latestDateIso || new Date(m.completedAt) > new Date(latestDateIso)) {
          latestDateIso = m.completedAt;
        }
      });
    }

    let heading = "Certificate of Participation";
    let honours = "Successful Completion of All Track Modules";
    let tierKey = "participation";

    if (eligible && avgScore >= 90) {
      heading = "Certificate of Distinction";
      honours = "Awarded with First-Class Distinction";
      tierKey = "distinction";
    } else if (eligible && avgScore >= 80) {
      heading = "Certificate of Merit";
      honours = "Awarded with Honours & Merit";
      tierKey = "merit";
    } else if (eligible && avgScore >= 70) {
      heading = "Certificate of Achievement";
      honours = "Passed Above the 70% Curriculum Threshold";
      tierKey = "pass";
    } else if (eligible) {
      heading = "Certificate of Participation";
      honours = "Completed All Prescribed Modules in Track";
      tierKey = "participation";
    }

    // Build a deterministic reference code from track id + completion dates
    const refSeed = `${track.id}:${modules.map((m) => `${m.code}=${m.score || 0}`).join("|")}`;
    let hash = 0;
    for (let i = 0; i < refSeed.length; i += 1) {
      hash = (hash * 31 + refSeed.charCodeAt(i)) >>> 0;
    }
    const refCode = `QUR-${track.id.slice(0, 2).toUpperCase()}-${hash.toString(36).toUpperCase().padStart(6, "0").slice(0, 6)}`;

    return {
      track,
      modules,
      completedCount,
      totalCount,
      eligible,
      avgScore,
      heading,
      honours,
      tierKey,
      issuedAt: latestDateIso || new Date().toISOString(),
      refCode,
    };
  }

  /**
   * Draw geometric corner ornament on Canvas 2D.
   */
  function drawCorner(ctx, x, y, dx, dy, size) {
    ctx.save();
    ctx.strokeStyle = "#b0853a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y + dy * size);
    ctx.lineTo(x, y);
    ctx.lineTo(x + dx * size, y);
    ctx.stroke();

    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + dx * 12, y + dy * (size - 10));
    ctx.lineTo(x + dx * 12, y + dy * 12);
    ctx.lineTo(x + dx * (size - 10), y + dy * 12);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Generate and download a high-resolution (2400×1700) PNG certificate.
   */
  function downloadCertificatePng(certData, candidateName) {
    const W = 2400;
    const H = 1700;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const name = (candidateName || "").trim() || "Distinguished Candidate";
    const issueDate = new Date(certData.issuedAt).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

    // Paper canvas background
    ctx.fillStyle = "#fcfaf3";
    ctx.fillRect(0, 0, W, H);

    // Subtle warm radial glow
    const glow = ctx.createRadialGradient(W / 2, H * 0.42, 120, W / 2, H / 2, 1300);
    glow.addColorStop(0, "rgba(255, 255, 255, 0.85)");
    glow.addColorStop(1, "rgba(225, 217, 198, 0.35)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Subtle drafting grid inside margin
    ctx.save();
    ctx.strokeStyle = "rgba(18, 41, 31, 0.025)";
    ctx.lineWidth = 1;
    for (let gx = 120; gx < W - 120; gx += 48) {
      ctx.beginPath();
      ctx.moveTo(gx, 120);
      ctx.lineTo(gx, H - 120);
      ctx.stroke();
    }
    for (let gy = 120; gy < H - 120; gy += 48) {
      ctx.beginPath();
      ctx.moveTo(120, gy);
      ctx.lineTo(W - 120, gy);
      ctx.stroke();
    }
    ctx.restore();

    // Outer forest frame
    ctx.strokeStyle = "#12291f";
    ctx.lineWidth = 10;
    ctx.strokeRect(72, 72, W - 144, H - 144);

    // Inner antique brass hairline frame
    ctx.strokeStyle = "#b0853a";
    ctx.lineWidth = 3;
    ctx.strokeRect(102, 102, W - 204, H - 204);

    // Fine innermost rule
    ctx.strokeStyle = "#d5bc8d";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(116, 116, W - 232, H - 232);

    // Corner ornaments
    drawCorner(ctx, 132, 132, 1, 1, 56);
    drawCorner(ctx, W - 132, 132, -1, 1, 56);
    drawCorner(ctx, 132, H - 132, 1, -1, 56);
    drawCorner(ctx, W - 132, H - 132, -1, -1, 56);

    // Top Qurio brand emblem
    const bx = W / 2;
    ctx.fillStyle = "#12291f";
    ctx.fillRect(bx - 34, 178, 68, 68);
    ctx.strokeStyle = "#c9a156";
    ctx.lineWidth = 2;
    ctx.strokeRect(bx - 34, 178, 68, 68);

    ctx.strokeStyle = "#f4f0e6";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(bx - 2, 211, 15, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#c9a156";
    ctx.beginPath();
    ctx.arc(bx - 2, 211, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#c9a156";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(bx + 6, 219);
    ctx.lineTo(bx + 17, 230);
    ctx.stroke();

    // Brand name & kicker
    ctx.textAlign = "center";
    ctx.fillStyle = "#12291f";
    ctx.font = '700 56px "Cormorant Garamond", Georgia, serif';
    ctx.fillText("Qurio.", bx, 314);

    ctx.fillStyle = "#875813";
    ctx.font = '500 22px "IBM Plex Mono", Consolas, monospace';
    ctx.fillText("TECHNICAL ASSESSMENT SERIES  ·  PROJECT WD-001", bx, 360);

    // Divider rule
    ctx.strokeStyle = "#b0853a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx - 180, 396);
    ctx.lineTo(bx + 180, 396);
    ctx.stroke();

    // Certificate heading
    ctx.fillStyle = "#12291f";
    ctx.font = '600 94px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(certData.heading, bx, 518);

    // Sub-kicker
    ctx.fillStyle = "#5c564d";
    ctx.font = '400 28px "IBM Plex Sans", Arial, sans-serif';
    ctx.fillText("This certifies that", bx, 594);

    // Candidate name
    const nameFontSize = name.length > 28 ? 78 : name.length > 20 ? 94 : 112;
    ctx.fillStyle = "#12291f";
    ctx.font = `italic 600 ${nameFontSize}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText(name, bx, 720);

    // Engraved underline beneath name
    ctx.strokeStyle = "#c4bba9";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx - 480, 756);
    ctx.lineTo(bx + 480, 756);
    ctx.stroke();

    // Body line
    ctx.fillStyle = "#46423c";
    ctx.font = '400 30px "IBM Plex Sans", Arial, sans-serif';
    ctx.fillText("has completed every prescribed assessment module in", bx, 832);

    ctx.fillStyle = "#184231";
    ctx.font = '600 58px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(`${certData.track.numeral} — ${certData.track.title}`, bx, 912);

    ctx.fillStyle = "#875813";
    ctx.font = '500 24px "IBM Plex Mono", Consolas, monospace';
    ctx.fillText(
      `${certData.honours.toUpperCase()}  ·  AVERAGE SCORE: ${certData.avgScore}%`,
      bx,
      968
    );

    // Modules strip
    const modCount = certData.modules.length;
    const stripW = Math.min(1820, modCount * 540);
    const startX = bx - stripW / 2;
    const colW = stripW / modCount;
    const stripY = 1044;

    ctx.fillStyle = "#f4f0e6";
    ctx.fillRect(startX, stripY, stripW, 130);
    ctx.strokeStyle = "#dfd8ca";
    ctx.lineWidth = 2;
    ctx.strokeRect(startX, stripY, stripW, 130);

    certData.modules.forEach((m, i) => {
      const cx = startX + colW * i + colW / 2;
      if (i > 0) {
        ctx.strokeStyle = "#dfd8ca";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(startX + colW * i, stripY + 20);
        ctx.lineTo(startX + colW * i, stripY + 110);
        ctx.stroke();
      }
      ctx.fillStyle = "#666057";
      ctx.font = '500 20px "IBM Plex Mono", Consolas, monospace';
      ctx.fillText(`${m.code}  ·  ${m.score}%`, cx, stripY + 52);

      ctx.fillStyle = "#171614";
      ctx.font = '600 28px "Source Serif 4", Georgia, serif';
      ctx.fillText(m.title, cx, stripY + 94);
    });

    // Bottom signatures & official crest
    const sigY = 1418;

    // Left signature
    ctx.strokeStyle = "#171614";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(310, sigY);
    ctx.lineTo(790, sigY);
    ctx.stroke();

    ctx.fillStyle = "#12291f";
    ctx.font = 'italic 500 38px "Cormorant Garamond", Georgia, serif';
    ctx.fillText("Qurio Assessment Board", 550, sigY - 22);

    ctx.fillStyle = "#666057";
    ctx.font = '500 20px "IBM Plex Mono", Consolas, monospace';
    ctx.fillText("ISSUING AUTHORITY  ·  SERIES WD-001", 550, sigY + 38);

    // Centre circular seal
    const sealY = sigY - 12;
    ctx.fillStyle = "#12291f";
    ctx.beginPath();
    ctx.arc(bx, sealY, 82, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#c9a156";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(bx, sealY, 70, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#c9a156";
    ctx.font = '600 17px "IBM Plex Mono", Consolas, monospace';
    ctx.fillText("VERIFIED", bx, sealY - 22);

    ctx.fillStyle = "#f4f0e6";
    ctx.font = '700 44px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(`${certData.avgScore}%`, bx, sealY + 18);

    ctx.fillStyle = "#b9c4bd";
    ctx.font = '500 14px "IBM Plex Mono", Consolas, monospace';
    ctx.fillText("TRACK COMPLETE", bx, sealY + 42);

    // Right date & reference
    ctx.strokeStyle = "#171614";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W - 790, sigY);
    ctx.lineTo(W - 310, sigY);
    ctx.stroke();

    ctx.fillStyle = "#12291f";
    ctx.font = '500 32px "Source Serif 4", Georgia, serif';
    ctx.fillText(issueDate, W - 550, sigY - 22);

    ctx.fillStyle = "#666057";
    ctx.font = '500 20px "IBM Plex Mono", Consolas, monospace';
    ctx.fillText(`REF: ${certData.refCode}`, W - 550, sigY + 38);

    // Footer disclaimer
    ctx.fillStyle = "#7c756b";
    ctx.font = '400 19px "IBM Plex Mono", Consolas, monospace';
    ctx.fillText("Issued locally by Qurio Front-End Assessment Portal  ·  Suitable for Capstone & Portfolio Records", bx, 1554);

    // Trigger PNG download
    const safeSlug = `${certData.track.id}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "candidate"}`;
    const link = document.createElement("a");
    link.download = `qurio-certificate-${safeSlug}.png`;
    link.href = canvas.toDataURL("image/png");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  global.QurioCertificate = {
    getTrackCertificateData,
    downloadCertificatePng,
  };
})(window);

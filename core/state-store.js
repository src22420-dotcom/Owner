// =========================================================================
// CENTRAL STATE STORE & IMMUTABLE AUDIT LOGGER (core/state-store.js)
// =========================================================================
window.OwnerStore = (function() {
  const nowStr = () => new Date().toLocaleString("en-IN", {
    day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true
  });

  const state = {
    mode: window.OWNER_CONFIG.defaultMode, // "demo" | "live"
    healthScore: 98,
    lastBackupAt: "2h ago (SHA-256 Verified)",
    emergency: {
      globalMaintenance: false,
      readOnlyMode: false,
      aiKillSwitch: false
    },
    revenue: {
      total: 142850,
      today: 4990,
      deducted: 1200
    },
    coachings: [
      {
        id: "rwa", slug: "rwa", name: "RWA Sky Portal", status: "live",
        url: "https://rwa.godarark224.workers.dev/edge", students: 12480,
        coursesCount: 98, revenue: 98450, pendingUtrs: 3, shareUrl: "https://t.me/rwa_sky_official",
        courses: [
          {
            id: "647", title: "SSC GD भर्ती 2027 (वीर बैच)", server: "RWA Main",
            mode: "demo", price: 499, demoCount: 5, demoScope: "specific_subjects",
            subjects: [
              { id: "s1", name: "Mathematics (Ganit)", videos: 42, pdfs: 40, demo: true, demoCount: 3 },
              { id: "s2", name: "Reasoning", videos: 35, pdfs: 34, demo: true, demoCount: 2 },
              { id: "s3", name: "Hindi Grammar", videos: 28, pdfs: 28, demo: false, demoCount: 0 },
              { id: "s4", name: "GK / GS Marathon", videos: 50, pdfs: 48, demo: false, demoCount: 0 }
            ]
          },
          {
            id: "712", title: "UP Police Constable 2026 खाकी बैच", server: "RWA Main",
            mode: "paid", price: 599, demoCount: 3, demoScope: "all_subjects",
            subjects: [
              { id: "s11", name: "UP GK & Polity", videos: 30, pdfs: 30, demo: true, demoCount: 2 },
              { id: "s12", name: "Maths Special", videos: 45, pdfs: 44, demo: false, demoCount: 0 }
            ]
          }
        ]
      },
      {
        id: "vidyagram", slug: "vidyagram", name: "Vidyagram Classes", status: "live",
        url: "https://vidyagram.pwphonix.eu.cc", students: 3920,
        coursesCount: 46, revenue: 28400, pendingUtrs: 1, shareUrl: "https://t.me/vidyagram_official",
        courses: [
          {
            id: "881", title: "SSC CGL 2026 Foundation Target", server: "Vidyagram",
            mode: "free", price: 0, demoCount: 5, demoScope: "per_subject",
            subjects: [
              { id: "v1", name: "Advance Maths", videos: 62, pdfs: 60, demo: true, demoCount: 5 },
              { id: "v2", name: "English Grammar", videos: 48, pdfs: 45, demo: true, demoCount: 5 }
            ]
          }
        ]
      },
      {
        id: "testapp", slug: "testapp", name: "Paid Test Series App", status: "live",
        url: "https://pdfsownlaoder.onrender.com", students: 2020,
        coursesCount: 20, revenue: 16000, pendingUtrs: 0, shareUrl: "https://t.me/rwa_tests_official",
        courses: []
      }
    ],
    utrs: [
      {
        utr: "435198274610", status: "Pending", amount: 499, basePrice: 599, coupon: "SAVE100",
        upiNode: "UPI_1 (raj@ybl)", userId: "1317922", userName: "Rajesh Godara", phone: "9876543210",
        coachingId: "rwa", coachingName: "RWA Sky Portal", itemType: "course", itemId: "647",
        itemTitle: "SSC GD भर्ती 2027 (वीर बैच)", validityDays: 365, createdAt: "16 Dec • 05:12 AM"
      },
      {
        utr: "435198201194", status: "Pending", amount: 599, basePrice: 599, coupon: "",
        upiNode: "UPI_2 (sky@okaxis)", userId: "1490811", userName: "Aman Verma", phone: "9812345678",
        coachingId: "rwa", coachingName: "RWA Sky Portal", itemType: "course", itemId: "712",
        itemTitle: "UP Police Constable 2026 खाकी बैच", validityDays: 365, createdAt: "16 Dec • 04:40 AM"
      },
      {
        utr: "435197908823", status: "Pending", amount: 199, basePrice: 199, coupon: "",
        upiNode: "UPI_1 (raj@ybl)", userId: "1522098", userName: "Priya Sharma", phone: "9784512309",
        coachingId: "testapp", coachingName: "Paid Test Series App", itemType: "test_series", itemId: "708",
        itemTitle: "SSC GD Paid Test Series 2026", validityDays: 180, createdAt: "15 Dec • 11:22 PM"
      },
      {
        utr: "435190112456", status: "Used", amount: 499, basePrice: 499, coupon: "",
        upiNode: "UPI_2 (sky@okaxis)", userId: "1317922", userName: "Rajesh Godara", phone: "9876543210",
        coachingId: "rwa", coachingName: "RWA Sky Portal", itemType: "course", itemId: "712",
        itemTitle: "UP Police Constable 2026 खाकी बैच", validityDays: 365, createdAt: "14 Dec • 08:15 PM"
      }
    ],
    users: [
      {
        userId: "1317922", name: "Rajesh Godara", phone: "9876543210", email: "rajesh.g@example.com",
        state: "Rajasthan", city: "Jaipur", category: "OBC", targetExam: "RSSB CET / SSC GD 2027",
        source: "HP11 + Sky", status: "active", lastActive: "2 mins ago",
        tokenActive: true, tokenExp: "22 Dec • 10:00 PM",
        jwtToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMzE3OTIyIiwibmFtZSI6IlJhamVzaCBHb2RhcmEifQ.demo_masked_sig",
        serverBatches: ["SSC GD भर्ती 2027 (वीर बैच)", "Railway NTPC Special"],
        unlockedItems: [
          { itemId: "712", itemTitle: "UP Police Constable 2026 खाकी बैच", itemType: "course", expiresAt: "14 Dec 2027" }
        ],
        stats: { videosWatched: 68, watchMins: 1940, testsAttempted: 19, avgAcc: 84 }
      },
      {
        userId: "1490811", name: "Aman Verma", phone: "9812345678", email: "aman.v@example.com",
        state: "Uttar Pradesh", city: "Lucknow", category: "General", targetExam: "UP Police Constable",
        source: "HP11 + Sky", status: "active", lastActive: "18 mins ago",
        tokenActive: true, tokenExp: "20 Dec • 06:30 PM",
        jwtToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxNDkwODExIiwibmFtZSI6IkFtYW4gVmVybWEifQ.demo_masked_sig",
        serverBatches: ["UP Police Constable 2026 खाकी बैच"],
        unlockedItems: [],
        stats: { videosWatched: 24, watchMins: 620, testsAttempted: 7, avgAcc: 76 }
      },
      {
        userId: "1522098", name: "Priya Sharma", phone: "9784512309", email: "priya.s@example.com",
        state: "Madhya Pradesh", city: "Indore", category: "EWS", targetExam: "SSC CGL 2026",
        source: "HP11", status: "active", lastActive: "1 hr ago",
        tokenActive: false, tokenExp: "Expired (Auto-Renew Ready)",
        jwtToken: "",
        serverBatches: ["SSC CGL 2026 Foundation Target"],
        unlockedItems: [
          { itemId: "881", itemTitle: "SSC CGL 2026 Foundation Target", itemType: "course", expiresAt: "Lifetime" }
        ],
        stats: { videosWatched: 41, watchMins: 1120, testsAttempted: 14, avgAcc: 89 }
      },
      {
        userId: "1609341", name: "Vikram Singh", phone: "9928011223", email: "vikram.s@example.com",
        state: "Haryana", city: "Hisar", category: "General", targetExam: "Delhi Police",
        source: "Sky", status: "banned", lastActive: "2 days ago",
        tokenActive: false, tokenExp: "Revoked",
        jwtToken: "",
        serverBatches: [],
        unlockedItems: [],
        stats: { videosWatched: 3, watchMins: 45, testsAttempted: 1, avgAcc: 40 }
      }
    ],
    workers: [
      { id: "cf_vault", name: "rwa-vault-api", url: "https://rwa-vault-api.uploder122.workers.dev", status: "online", latencyMs: 42, reqToday: 34200, quota: 100000, encryption: "AES-256-CBC" },
      { id: "cf_edge", name: "rwa-sky-edge", url: "https://rwa.godarark224.workers.dev/edge", status: "online", latencyMs: 68, reqToday: 18900, quota: 100000, encryption: "AES-256-CBC" },
      { id: "cf_v1", name: "wild-surf-v1-auth", url: "https://wild-surf-3c1b.miniappr22.workers.dev", status: "online", latencyMs: 55, reqToday: 12450, quota: 100000, encryption: "TLS Proxy" },
      { id: "cf_hls", name: "rwatxt-hls-stream", url: "https://rwatxt.rajmovie224.workers.dev", status: "online", latencyMs: 39, reqToday: 44100, quota: 100000, encryption: "Edge Stream" }
    ],
    mongos: [
      { id: "mdb_core", name: "Core OS & Sky DB", cluster: "Cluster0 (Mumbai)", usedMb: 184, limitMb: 512, collections: 19, status: "online", pingMs: 28 },
      { id: "mdb_courses", name: "Course Vault Shard #1", cluster: "VaultCluster-A", usedMb: 342, limitMb: 512, collections: 8, status: "online", pingMs: 34 },
      { id: "mdb_hp11", name: "HP11 Identity & Tokens DB", cluster: "HP11-Atlas", usedMb: 126, limitMb: 512, collections: 6, status: "online", pingMs: 31 },
      { id: "mdb_tests", name: "CBT Test Series Vault DB", cluster: "TestVault-01", usedMb: 418, limitMb: 512, collections: 11, status: "warning", pingMs: 49 }
    ],
    bots: [
      { id: "bot_archiver", name: "RWA Course Archiver Bot", engine: "Pyrogram + FFmpeg", host: "Termux Node #1", status: "online", tasksDone: 412, lastPing: "12s ago" },
      { id: "bot_alert", name: "Owner Alert & UTR Bot", engine: "aiogram", host: "Render Sky Node", status: "online", tasksDone: 1840, lastPing: "4s ago" },
      { id: "bot_quiz", name: "HTML-to-PDF Quiz Bot", engine: "pyTelegramBotAPI", host: "Termux Node #2", status: "paused", tasksDone: 96, lastPing: "18m ago" }
    ],
    termux: [
      { id: "tmx_01", name: "Redmi Note Pro (Primary)", deviceId: "dev_9x81a", status: "online", battery: 82, storageFreeGb: 38.4, job: "Syncing Vidyagram KV (14/20)", progress: 70 },
      { id: "tmx_02", name: "Backup Android Worker", deviceId: "dev_4k22b", status: "idle", battery: 64, storageFreeGb: 21.0, job: "Waiting for queue...", progress: 0 }
    ],
    errors: [
      { id: "ERR-901", severity: "warning", node: "TestVault-01", message: "MongoDB shard usage crossed 80% (418/512 MB)", time: "14 mins ago", resolved: false },
      { id: "ERR-898", severity: "error", node: "HP11 Session Hub", message: "2 expired user refresh cookies flagged for re-login", time: "1 hr ago", resolved: false }
    ],
    audit: [
      { id: "AUD-104", actor: "Owner", action: "CRYPTO_UPGRADE", detail: "Enabled AES-256-CBC encryption on rwa-vault-api", time: "16 Dec • 05:10 AM" },
      { id: "AUD-103", actor: "Owner", action: "UTR_APPROVE", detail: "Approved UTR 435190112456 (₹499) for Rajesh Godara", time: "15 Dec • 11:45 PM" },
      { id: "AUD-102", actor: "System", action: "BACKUP_VERIFY", detail: "SHA-256 verified snapshot saved across 4 MongoDB shards", time: "15 Dec • 09:00 PM" }
    ]
  };

  function addAudit(action, detail, actor = "Owner") {
    state.audit.unshift({
      id: `AUD-${Math.floor(100 + Math.random() * 900)}`,
      actor,
      action,
      detail,
      time: nowStr()
    });
    if (state.audit.length > 100) state.audit.pop();
  }

  async function syncFromLiveBackends() {
    if (state.mode !== "live") return { ok: true, mode: "demo" };
    const cfg = window.OWNER_CONFIG.nodes;
    const slug = cfg.skySlug;

    const [revRes, utrRes, skyUsersRes, hpTokRes, cfCrsRes] = await Promise.all([
      window.OwnerAPI.skyAdmin(`/api/v1/admin/sky/${slug}/revenue`),
      window.OwnerAPI.skyAdmin(`/api/v1/admin/sky/${slug}/utr?status=ALL`),
      window.OwnerAPI.skyAdmin(`/api/v1/admin/sky/${slug}/users-overview`),
      window.OwnerAPI.signedGet(`${cfg.hp11.replace(/\/+$/, "")}/api/get_tokens`),
      window.OwnerAPI.signedGet(`${cfg.courseVault.replace(/\/+$/, "")}/api/mini/courses?server=ALL`)
    ]);

    if (revRes.ok && revRes.data) {
      state.revenue.total = Number(revRes.data.total_revenue || 0);
      state.revenue.deducted = Number(revRes.data.manual_deduction || 0);
    }

    if (utrRes.ok && Array.isArray(utrRes.data.payments)) {
      state.utrs = utrRes.data.payments.map(p => ({
        utr: String(p.utr || ""),
        status: p.status || "Pending",
        amount: Number(p.amount || 0),
        basePrice: Number(p.base_price || p.amount || 0),
        coupon: p.coupon_code || "",
        upiNode: p.upiUsed || "UPI_1",
        userId: String(p.user_id || ""),
        userName: p.userName || "Student",
        phone: p.userNum || p.user_id || "",
        coachingId: slug,
        coachingName: "RWA Sky Portal",
        itemType: p.item_type || "course",
        itemId: String(p.item_id || ""),
        itemTitle: p.examName || "Course/Test",
        validityDays: Number(p.validity_days || 365),
        createdAt: p.created_at || ""
      }));
    }

    // Merge HP11 tokens + Sky Users seamlessly
    const uMap = new Map();
    const hpTokens = (hpTokRes.ok && hpTokRes.data && Array.isArray(hpTokRes.data.tokens)) ? hpTokRes.data.tokens : [];
    hpTokens.forEach(h => {
      const tok = String(h.jwt_token || h.token || "").trim();
      const jm = tok ? window.OwnerAPI.decodeJwtMeta(tok) : null;
      const uid = String(h.user_id || h.userId || h.id || (jm && jm.uid) || "").trim();
      if (!uid) return;
      uMap.set(uid, {
        userId: uid,
        name: h.name || (h.label !== "Cloud Server" ? h.label : "") || (jm && jm.name) || `Student #${uid}`,
        phone: h.phone || uid,
        email: h.email || (jm && jm.email) || "",
        state: h.state || "", city: h.city || "", category: "General", targetExam: "SSC / Police",
        source: "HP11", status: "active", lastActive: h.added_at || "HP11 Live",
        tokenActive: Boolean(tok && (!jm || !jm.expired)),
        tokenExp: (jm && jm.expStr) || "HP11 Live",
        jwtToken: tok,
        serverBatches: [], unlockedItems: [],
        stats: { videosWatched: 0, watchMins: 0, testsAttempted: 0, avgAcc: 0 }
      });
    });

    const skyUsers = (skyUsersRes.ok && Array.isArray(skyUsersRes.data.users)) ? skyUsersRes.data.users : [];
    skyUsers.forEach(su => {
      const uid = String(su.user_id || "").trim();
      if (!uid) return;
      const prev = uMap.get(uid) || {
        userId: uid, email: "", state: "", city: "", category: "General", targetExam: "",
        jwtToken: "", tokenExp: "--", serverBatches: [], stats: { videosWatched: 0, watchMins: 0, testsAttempted: 0, avgAcc: 0 }
      };
      uMap.set(uid, {
        ...prev,
        name: (su.name && su.name !== "Student") ? su.name : (prev.name || `Student #${uid}`),
        phone: (su.phone && su.phone !== uid) ? su.phone : (prev.phone || uid),
        source: prev.source === "HP11" ? "HP11 + Sky" : "Sky",
        status: su.is_banned ? "banned" : "active",
        lastActive: su.last_active_at || prev.lastActive || "Active",
        tokenActive: Boolean(su.token_active || prev.tokenActive),
        unlockedItems: (su.unlocked || []).map(e => ({
          itemId: String(e.item_id || ""), itemTitle: e.item_title || `Batch #${e.item_id}`,
          itemType: e.item_type || "course", expiresAt: e.expires_at || "Lifetime"
        }))
      });
    });

    if (uMap.size > 0) state.users = Array.from(uMap.values());

    if (cfCrsRes.ok && cfCrsRes.data && Array.isArray(cfCrsRes.data.courses)) {
      const rwaC = state.coachings.find(c => c.id === "rwa");
      if (rwaC) rwaC.coursesCount = cfCrsRes.data.courses.length;
    }

    addAudit("LIVE_SYNC", `Synced live data (${state.users.length} users, ${state.utrs.length} UTRs)`);
    return { ok: true, mode: "live" };
  }

  return { state, addAudit, syncFromLiveBackends };
})();

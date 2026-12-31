// Security utilities: validation, sanitization, magic-byte check, rate limiter, headers

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function stripDangerousKeys(value) {
  if (Array.isArray(value)) {
    return value.map(stripDangerousKeys);
  }
  if (value && typeof value === 'object') {
    const clean = {};
    for (const [k, v] of Object.entries(value)) {
      if (DANGEROUS_KEYS.has(k)) continue;
      clean[k] = stripDangerousKeys(v);
    }
    return clean;
  }
  return value;
}

export function sanitizeString(str, maxLen = 500) {
  if (typeof str !== 'string') return '';
  // Remove null bytes and dangerous control chars
  return str.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

export function sanitizeUrl(url, allowRelative = true) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim().slice(0, 1000);
  if (!trimmed) return null;
  if (allowRelative && (trimmed.startsWith('/images/') || trimmed.startsWith('/uploads/') || trimmed.startsWith('#'))) {
    if (trimmed.includes('..')) return null;
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function clampNumber(val, min, max, fallback = 0) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function sanitizeId(id) {
  if (typeof id !== 'string') return '';
  return id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}

export function sanitizeColor(color, fallback = '#39FF14') {
  if (typeof color !== 'string') return fallback;
  return /^#[0-9a-fA-F]{6}$/.test(color.trim()) ? color.trim() : fallback;
}

// Verify actual file magic bytes (prevents disguised HTML/SVG/JS uploads)
export function detectImageExtensionByMagicBytes(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'png';
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  // GIF: GIF87a / GIF89a
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) return 'gif';
  // WEBP: RIFF....WEBP
  if (
    buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 &&
    buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50
  ) {
    return 'webp';
  }
  return null;
}

// Strict schema sanitizers per collection (whitelist fields only)
export function sanitizeCollectionItem(collection, raw) {
  const obj = stripDangerousKeys(raw || {});
  const id = sanitizeId(obj.id) || undefined;

  switch (collection) {
    case 'teams':
      return {
        ...(id ? { id } : {}),
        nameEn: sanitizeString(obj.nameEn, 80),
        nameAr: sanitizeString(obj.nameAr, 80),
        shortName: sanitizeString(obj.shortName, 5).toUpperCase().replace(/[^A-Z0-9]/g, '') || 'FC',
        group: sanitizeString(obj.group, 4).toUpperCase().replace(/[^A-Z0-9]/g, '') || 'A',
        primaryColor: sanitizeColor(obj.primaryColor, '#39FF14'),
        secondaryColor: sanitizeColor(obj.secondaryColor, '#0A0E14'),
        captainEn: sanitizeString(obj.captainEn, 80),
        captainAr: sanitizeString(obj.captainAr, 80),
        coachEn: sanitizeString(obj.coachEn, 80),
        coachAr: sanitizeString(obj.coachAr, 80),
        foundedYear: Math.round(clampNumber(obj.foundedYear, 1900, 2100, 2024)),
        bonusPoints: Math.round(clampNumber(obj.bonusPoints, -30, 30, 0)),
        descriptionEn: sanitizeString(obj.descriptionEn, 600),
        descriptionAr: sanitizeString(obj.descriptionAr, 600),
        logoUrl: sanitizeUrl(obj.logoUrl),
      };

    case 'players':
      return {
        ...(id ? { id } : {}),
        teamId: sanitizeId(obj.teamId),
        nameEn: sanitizeString(obj.nameEn, 80),
        nameAr: sanitizeString(obj.nameAr, 80),
        position: ['GK', 'DEF', 'MID', 'FWD'].includes(obj.position) ? obj.position : 'FWD',
        number: Math.round(clampNumber(obj.number, 0, 99, 10)),
        age: Math.round(clampNumber(obj.age, 12, 65, 22)),
        photoUrl: sanitizeUrl(obj.photoUrl),
        goals: Math.round(clampNumber(obj.goals, 0, 500, 0)),
        assists: Math.round(clampNumber(obj.assists, 0, 500, 0)),
        cleanSheets: Math.round(clampNumber(obj.cleanSheets, 0, 100, 0)),
        saves: Math.round(clampNumber(obj.saves, 0, 500, 0)),
        yellowCards: Math.round(clampNumber(obj.yellowCards, 0, 50, 0)),
        redCards: Math.round(clampNumber(obj.redCards, 0, 20, 0)),
        matchesPlayed: Math.round(clampNumber(obj.matchesPlayed, 0, 100, 0)),
        mvpAwards: Math.round(clampNumber(obj.mvpAwards, 0, 50, 0)),
        rating: Number(clampNumber(obj.rating, 1, 10, 7.5).toFixed(1)),
        isCaptain: Boolean(obj.isCaptain),
        isSubstitute: Boolean(obj.isSubstitute),
      };

    case 'matches': {
      const events = Array.isArray(obj.events)
        ? obj.events.slice(0, 60).map((ev) => ({
            id: sanitizeId(ev?.id) || `ev-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            minute: Math.round(clampNumber(ev?.minute, 0, 150, 1)),
            type: ['GOAL', 'PENALTY', 'YELLOW', 'RED', 'ASSIST'].includes(ev?.type) ? ev.type : 'GOAL',
            teamId: sanitizeId(ev?.teamId),
            playerNameEn: sanitizeString(ev?.playerNameEn, 80),
            playerNameAr: sanitizeString(ev?.playerNameAr, 80),
          }))
        : [];
      return {
        ...(id ? { id } : {}),
        stage: ['GROUP', 'R16', 'QF', 'SF', 'FINAL'].includes(obj.stage) ? obj.stage : 'GROUP',
        group: obj.group ? sanitizeString(obj.group, 4).toUpperCase() : null,
        matchday: Math.round(clampNumber(obj.matchday, 1, 50, 1)),
        bracketSlot: obj.bracketSlot ? sanitizeString(obj.bracketSlot, 16) : null,
        homeTeamId: obj.homeTeamId ? sanitizeId(obj.homeTeamId) : null,
        awayTeamId: obj.awayTeamId ? sanitizeId(obj.awayTeamId) : null,
        homePlaceholderEn: sanitizeString(obj.homePlaceholderEn, 60),
        homePlaceholderAr: sanitizeString(obj.homePlaceholderAr, 60),
        awayPlaceholderEn: sanitizeString(obj.awayPlaceholderEn, 60),
        awayPlaceholderAr: sanitizeString(obj.awayPlaceholderAr, 60),
        homeScore: obj.homeScore === null || obj.homeScore === undefined || obj.homeScore === '' ? null : Math.round(clampNumber(obj.homeScore, 0, 99, 0)),
        awayScore: obj.awayScore === null || obj.awayScore === undefined || obj.awayScore === '' ? null : Math.round(clampNumber(obj.awayScore, 0, 99, 0)),
        homePenalties: obj.homePenalties === null || obj.homePenalties === undefined || obj.homePenalties === '' ? null : Math.round(clampNumber(obj.homePenalties, 0, 50, 0)),
        awayPenalties: obj.awayPenalties === null || obj.awayPenalties === undefined || obj.awayPenalties === '' ? null : Math.round(clampNumber(obj.awayPenalties, 0, 50, 0)),
        status: ['UPCOMING', 'LIVE', 'COMPLETED', 'POSTPONED'].includes(obj.status) ? obj.status : 'UPCOMING',
        minute: Math.round(clampNumber(obj.minute, 0, 150, 0)),
        kickoffAt: sanitizeString(obj.kickoffAt, 40) || new Date().toISOString(),
        stadiumEn: sanitizeString(obj.stadiumEn, 100),
        stadiumAr: sanitizeString(obj.stadiumAr, 100),
        refereeEn: sanitizeString(obj.refereeEn, 80),
        refereeAr: sanitizeString(obj.refereeAr, 80),
        featured: Boolean(obj.featured),
        events,
      };
    }

    case 'news':
      return {
        ...(id ? { id } : {}),
        type: ['NEWS', 'REPORT', 'ANNOUNCEMENT'].includes(obj.type) ? obj.type : 'NEWS',
        titleEn: sanitizeString(obj.titleEn, 180),
        titleAr: sanitizeString(obj.titleAr, 180),
        summaryEn: sanitizeString(obj.summaryEn, 400),
        summaryAr: sanitizeString(obj.summaryAr, 400),
        contentEn: sanitizeString(obj.contentEn, 8000),
        contentAr: sanitizeString(obj.contentAr, 8000),
        imageUrl: sanitizeUrl(obj.imageUrl),
        authorEn: sanitizeString(obj.authorEn, 80),
        authorAr: sanitizeString(obj.authorAr, 80),
        publishedAt: sanitizeString(obj.publishedAt, 40) || new Date().toISOString(),
        featured: Boolean(obj.featured),
      };

    case 'gallery':
      return {
        ...(id ? { id } : {}),
        kind: obj.kind === 'VIDEO' ? 'VIDEO' : 'PHOTO',
        titleEn: sanitizeString(obj.titleEn, 120),
        titleAr: sanitizeString(obj.titleAr, 120),
        url: sanitizeUrl(obj.url) || '/images/gallery-celebration.jpg',
        thumbnailUrl: sanitizeUrl(obj.thumbnailUrl) || '/images/gallery-crowd.jpg',
        category: sanitizeString(obj.category, 30).toUpperCase() || 'MATCH',
      };

    case 'notifications':
      return {
        ...(id ? { id } : {}),
        level: ['INFO', 'LIVE', 'ALERT', 'RESULT'].includes(obj.level) ? obj.level : 'INFO',
        titleEn: sanitizeString(obj.titleEn, 140),
        titleAr: sanitizeString(obj.titleAr, 140),
        messageEn: sanitizeString(obj.messageEn, 400),
        messageAr: sanitizeString(obj.messageAr, 400),
        createdAt: sanitizeString(obj.createdAt, 40) || new Date().toISOString(),
        active: obj.active !== false,
      };

    case 'sponsors':
      return {
        ...(id ? { id } : {}),
        nameEn: sanitizeString(obj.nameEn, 80),
        nameAr: sanitizeString(obj.nameAr, 80),
        tier: ['PLATINUM', 'GOLD', 'OFFICIAL'].includes(obj.tier) ? obj.tier : 'OFFICIAL',
        websiteUrl: sanitizeUrl(obj.websiteUrl) || '#contact',
        logoUrl: sanitizeUrl(obj.logoUrl),
      };

    default:
      return obj;
  }
}

export function sanitizeSettings(raw, current) {
  const obj = stripDangerousKeys(raw || {});
  return {
    ...current,
    tournamentNameEn: sanitizeString(obj.tournamentNameEn ?? current.tournamentNameEn, 80),
    tournamentNameAr: sanitizeString(obj.tournamentNameAr ?? current.tournamentNameAr, 80),
    subtitleEn: sanitizeString(obj.subtitleEn ?? current.subtitleEn, 140),
    subtitleAr: sanitizeString(obj.subtitleAr ?? current.subtitleAr, 140),
    kickoffDate: sanitizeString(obj.kickoffDate ?? current.kickoffDate, 40),
    season: sanitizeString(obj.season ?? current.season, 12),
    stadiumEn: sanitizeString(obj.stadiumEn ?? current.stadiumEn, 100),
    stadiumAr: sanitizeString(obj.stadiumAr ?? current.stadiumAr, 100),
    contactEmail: sanitizeString(obj.contactEmail ?? current.contactEmail, 120),
    contactPhone: sanitizeString(obj.contactPhone ?? current.contactPhone, 40),
    prizePoolEn: sanitizeString(obj.prizePoolEn ?? current.prizePoolEn, 100),
    prizePoolAr: sanitizeString(obj.prizePoolAr ?? current.prizePoolAr, 100),
    playersPerTeam: Math.round(clampNumber(obj.playersPerTeam ?? current.playersPerTeam ?? 5, 3, 15, 5)),
    subsTbd: typeof obj.subsTbd === 'boolean' ? obj.subsTbd : Boolean(current.subsTbd),
    maxSubstitutes:
      obj.maxSubstitutes === null || obj.maxSubstitutes === ''
        ? null
        : Math.round(clampNumber(obj.maxSubstitutes ?? current.maxSubstitutes ?? 3, 0, 20, 3)),
    matchDurationMinutes: Math.round(clampNumber(obj.matchDurationMinutes ?? current.matchDurationMinutes ?? 40, 10, 120, 40)),
    socialLinks: {
      facebook: sanitizeUrl(obj.socialLinks?.facebook ?? current.socialLinks?.facebook, false) || 'https://facebook.com',
      instagram: sanitizeUrl(obj.socialLinks?.instagram ?? current.socialLinks?.instagram, false) || 'https://instagram.com',
      youtube: sanitizeUrl(obj.socialLinks?.youtube ?? current.socialLinks?.youtube, false) || 'https://youtube.com',
      twitter: sanitizeUrl(obj.socialLinks?.twitter ?? current.socialLinks?.twitter, false) || 'https://x.com',
    },
  };
}

// In-memory sliding window rate limiter
export function createRateLimiter({ windowMs, maxAttempts, message }) {
  const buckets = new Map();
  // Periodic cleanup
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of buckets.entries()) {
      if (now > entry.resetAt) buckets.delete(key);
    }
  }, windowMs).unref?.();

  return (req, res, next) => {
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    let entry = buckets.get(ip);
    if (!entry || now > entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      buckets.set(ip, entry);
    }
    entry.count += 1;
    if (entry.count > maxAttempts) {
      const retrySec = Math.ceil((entry.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(retrySec));
      return res.status(429).json({ error: message || `Too many requests. Try again in ${retrySec}s.` });
    }
    next();
  };
}

// Security headers middleware (OWASP best practices)
export function securityHeaders(_req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob: https:",
      "frame-src https://www.youtube.com https://player.vimeo.com",
      "connect-src 'self' https://*.supabase.co",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; '),
  );
  next();
}

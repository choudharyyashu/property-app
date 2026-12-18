const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export interface DateRangeValidation {
  ready: boolean;
  valid: boolean;
  error: string | null;
  queryString: string;
}

/**
 * Validates user-entered report startDate / endDate (YYYY-MM-DD) and builds
 * the query string for backend report endpoints.
 */
export function buildReportDateQuery(startDate: string, endDate: string): DateRangeValidation {
  const s = startDate.trim();
  const e = endDate.trim();

  if ((s && !ISO_DATE_RE.test(s)) || (e && !ISO_DATE_RE.test(e))) {
    // Still typing if shorter than 10 chars; invalid if >= 10 chars and malformed
    const malformed = (s.length >= 10 && !ISO_DATE_RE.test(s)) || (e.length >= 10 && !ISO_DATE_RE.test(e));
    return {
      ready: false,
      valid: !malformed,
      error: malformed ? 'Use YYYY-MM-DD format (e.g. 2026-12-01).' : null,
      queryString: '',
    };
  }

  if (s) {
    const parsedStart = new Date(`${s}T00:00:00.000Z`);
    if (Number.isNaN(parsedStart.getTime()) || parsedStart.toISOString().slice(0, 10) !== s) {
      return { ready: false, valid: false, error: 'Invalid start date.', queryString: '' };
    }
  }

  if (e) {
    const parsedEnd = new Date(`${e}T00:00:00.000Z`);
    if (Number.isNaN(parsedEnd.getTime()) || parsedEnd.toISOString().slice(0, 10) !== e) {
      return { ready: false, valid: false, error: 'Invalid end date.', queryString: '' };
    }
  }

  if (s && e && s > e) {
    return {
      ready: false,
      valid: false,
      error: 'Start date cannot be after end date.',
      queryString: '',
    };
  }

  const params = new URLSearchParams();
  if (s) params.set('startDate', s);
  if (e) params.set('endDate', e);
  const qs = params.toString();

  return {
    ready: true,
    valid: true,
    error: null,
    queryString: qs ? `?${qs}` : '',
  };
}

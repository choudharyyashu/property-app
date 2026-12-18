import { BadRequestException } from '@nestjs/common';

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Parses optional startDate and endDate query parameters into a Prisma DateTime filter.
 * Date-only values (YYYY-MM-DD) expand endDate to 23:59:59.999Z so records on the
 * selected end date are never excluded by their time component.
 */
export function parseDateRangeFilter(
  startDate?: string,
  endDate?: string,
): { gte?: Date; lte?: Date } | undefined {
  const startTrimmed = typeof startDate === 'string' ? startDate.trim() : '';
  const endTrimmed = typeof endDate === 'string' ? endDate.trim() : '';

  if (!startTrimmed && !endTrimmed) {
    return undefined;
  }

  let startObj: Date | undefined;
  let endObj: Date | undefined;

  if (startTrimmed) {
    startObj = DATE_ONLY_REGEX.test(startTrimmed)
      ? new Date(`${startTrimmed}T00:00:00.000Z`)
      : new Date(startTrimmed);
    if (Number.isNaN(startObj.getTime())) {
      throw new BadRequestException('Invalid startDate parameter');
    }
  }

  if (endTrimmed) {
    endObj = DATE_ONLY_REGEX.test(endTrimmed)
      ? new Date(`${endTrimmed}T23:59:59.999Z`)
      : new Date(endTrimmed);
    if (Number.isNaN(endObj.getTime())) {
      throw new BadRequestException('Invalid endDate parameter');
    }
  }

  if (startObj && endObj && startObj.getTime() > endObj.getTime()) {
    throw new BadRequestException('startDate cannot be after endDate');
  }

  return {
    ...(startObj ? { gte: startObj } : {}),
    ...(endObj ? { lte: endObj } : {}),
  };
}

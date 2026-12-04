/* =====================================================================
 * tenure-pipe.ts — the "tenure" pipe.
 * ---------------------------------------------------------------------
 * GIST: Turns a job's start and end dates into a friendly length.
 *         {{ job.start | tenure: job.end }}   →   "2 yrs 10 mos"
 *
 * ANALOGY: A coffee filter.
 *   Raw data goes in the top ('2022-09', '2024-07'),
 *   something nicer drips out the bottom ("1 yr 10 mos").
 *   The original data isn't changed. You only change how it LOOKS.
 *
 * TERM: "pipe"
 *   A formatter you use inside templates with the | symbol.
 *   Angular has built-in ones (date, currency, uppercase...).
 *   This is a custom one.
 *
 * WHY PARSE THE DATE BY HAND?
 *   new Date('2025-07-01') is read as midnight in London (UTC).
 *   In Arizona, that's still June 30! So "July" would turn into "June".
 *   Splitting the text ourselves avoids that time-zone trap.
 * ===================================================================== */
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'tenure' })
export class TenurePipe implements PipeTransform {
  /**
   * transform() is the filter. Angular calls it with:
   *   start = the value on the LEFT of the |
   *   end   = the value after the colon (:)
   */
  transform(start: string, end: string | null): string {
    // '2022-09' → ['2022', '09'] → [2022, 9]
    const [startYear, startMonth] = start.split('-').map(Number);

    // No end date means "still here", so measure up to today.
    const today = new Date();
    const [endYear, endMonth] = end ? end.split('-').map(Number) : [today.getFullYear(), today.getMonth() + 1];

    // Count the months between the two dates. At least 1.
    const months = Math.max(1, (endYear - startYear) * 12 + (endMonth - startMonth));
    const years = Math.floor(months / 12); // whole years
    const rest = months % 12; // leftover months

    const parts: string[] = [];
    if (years > 0) parts.push(`${years} yr${years === 1 ? '' : 's'}`);
    if (rest > 0) parts.push(`${rest} mo${rest === 1 ? '' : 's'}`);
    return parts.join(' ');
  }
}

import { toast } from '@ponchia/ui/behaviors';
import { t } from '../i18n.js';
import { renderResultPicture, shareOrSavePicture } from '../lib/result-picture.js';

/**
 * Draw a result as a picture and hand it to the share sheet or a download.
 * Messages appear only while the result it came from is still on screen.
 *
 * @param {{
 *   draw: Parameters<typeof renderResultPicture>[0]['draw'],
 *   question: string,
 *   route: string,
 *   locale: string,
 *   title: string,
 *   ownsResult: () => boolean,
 * }} options
 */
export async function shareResultPicture({ draw, question, route, locale, title, ownsResult }) {
  try {
    const blob = await renderResultPicture({
      draw,
      question,
      route,
      locale,
      direction: document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr',
    });
    const outcome = await shareOrSavePicture({ blob, name: `sense6-${route}.png`, title });
    if (outcome === 'saved' && ownsResult()) toast(t('Picture saved'), { tone: 'success' });
  } catch {
    if (ownsResult())
      toast(t('The picture could not be made. Copy the summary instead.'), { tone: 'danger' });
  }
}

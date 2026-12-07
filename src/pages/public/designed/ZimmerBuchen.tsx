// Generated from the plan — the page „zimmer-buchen“: its workings are the hook, its look the block list.
import { DesignedPage, type BlockDrawers } from '@/components/public/DesignedPage';
import { DesignedEntry } from '@/components/public/DesignedEntry';
import { PAGE_BLOCKS } from '@/config/designs';
import { useZimmerBuchenPage } from '@/lib/journey/pages/ZimmerBuchen';

// the drawers of the block types this page has — nothing else is loaded with it
const DRAW = { entry: DesignedEntry } as unknown as BlockDrawers;

export default function ZimmerBuchen() {
  return <DesignedPage slug="zimmer-buchen" blocks={PAGE_BLOCKS['zimmer-buchen']} page={useZimmerBuchenPage()} draw={DRAW} />;
}

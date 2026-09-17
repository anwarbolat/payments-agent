"use client"

/**
 * Business feed entry — v2 customisable canvas only (v1 two-column retired for business owner).
 * Version files remain for reference; uifork can be promoted with `npx uifork promote BusinessFeed v2`.
 */
import BusinessFeedV2 from "./BusinessFeed.v2"
import { VERSIONS } from "./BusinessFeed.versions"

export default function BusinessFeed(props: Record<string, never>) {
  return <BusinessFeedV2 {...props} />
}

export { VERSIONS }

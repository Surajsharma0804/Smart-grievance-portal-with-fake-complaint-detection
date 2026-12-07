# Nagrik Setu - Detailed Technical Explanation of Suraj's Contributions

**Author / Contributor:** Suraj  
**Project:** Nagrik Setu - Smart Grievance Redressal & Fake Complaint Detection Portal  
**Scope Covered in This Document:**
1. **UI/UX Design & Frontend Architecture** (Next.js 15 App Router, React 19 Hooks, Tailwind CSS, Custom SVG Brand Logo)
2. **OpenStreetMap (OSM), Leaflet & Geospatial Frontend Setup** (Interactive Map Explorer, Nominatim Reverse Geocoding, GPS Pinning)
3. **Fake Complaint & Image Forensics Engine** (Error Level Analysis, Noise Variance, pHash/dHash, EXIF/GPS Integrity, Trust Scoring)
4. **Intelligent Duplicate Detection & Clustering System** (MongoDB `2dsphere` Indexing, Vector Embeddings, Hamming Distance, Hybrid Scoring, Logarithmic Cluster Priority, Analysis Orchestrator)

---

## Table of Contents
1. [Part 1: Why Key React & JavaScript Concepts Are Used (`async`, `useState`, `useEffect`, `useRef`, etc.)](#part-1-why-key-react--javascript-concepts-are-used)
2. [Part 2: UI/UX Design & Frontend Architecture](#part-2-uiux-design--frontend-architecture)
3. [Part 3: OpenStreetMap (OSM) & Leaflet Setup](#part-3-openstreetmap-osm--leaflet-setup)
4. [Part 4: Fake Complaint & Image Forensics Engine (Backend)](#part-4-fake-complaint--image-forensics-engine-backend)
5. [Part 5: Intelligent Duplicate Detection & Clustering (Backend)](#part-5-intelligent-duplicate-detection--clustering-backend)
6. [Part 6: End-to-End Execution Flow (From Citizen Click to Clustered Database Record)](#part-6-end-to-end-execution-flow)
7. [Part 7: Quick Viva / Interview Q&A Reference](#part-7-quick-viva--interview-qa-reference)

---

## Part 1: Why Key React & JavaScript Concepts Are Used

Before diving into each module, here is a complete reference explaining **why** specific React hooks, Next.js directives, and asynchronous JavaScript primitives are used across Suraj's code.

| Concept / Keyword | Where It Is Used | Why It Is Used (Technical Reason) |
| :--- | :--- | :--- |
| `'use client'` | `nearby/page.tsx`, `report/page.tsx`, `SiteShell.tsx`, `LiveStats.tsx`, `QuickTrackForm.tsx`, `TrackActions.tsx`, `SavedAreasClient.tsx`, `DepartmentsList.tsx` | Next.js 15 App Router renders components on the server by default (zero client JS). Adding `'use client'` tells Next.js to hydrate that file in the browser so it can access browser APIs (`window`, `navigator.geolocation`, `document`) and React hooks (`useState`, `useEffect`). |
| **Server Components (no directive)** | `page.tsx` (Landing), `track/[id]/page.tsx`, `my/page.tsx`, `stats/page.tsx` | Keeps large static/SSR markup and sensitive cookie/API calls on the server, reducing JavaScript bundle size sent to citizens' mobile phones and improving SEO. |
| `useState` | `nearby/page.tsx`, `report/page.tsx`, `SiteShell.tsx`, `LiveStats.tsx`, `QuickTrackForm.tsx`, `DepartmentsList.tsx`, `TrackActions.tsx`, `SavedAreasClient.tsx` | Holds reactive UI state that changes over time (e.g., GPS `location`, `complaints` list, `radius`, `loading`, `error`, mobile menu open/closed, star `rating`). Updating state triggers a clean React re-render of only the affected DOM nodes. |
| `useEffect` | `nearby/page.tsx`, `report/page.tsx`, `LiveStats.tsx` | Runs side effects **after** the browser paints the UI: dynamically injecting Leaflet CSS/JS `<script>` tags, generating client-side `crypto.randomUUID()` after hydration (avoiding SSR mismatch), fetching live stats, and synchronizing/destroying the Leaflet map instance on unmount. |
| `useRef` | `nearby/page.tsx` (`mapRef`, `mapInstanceRef`, `markersRef`) | Stores mutable references to the DOM `<div>` container, the Leaflet map object, and active markers **without** triggering React re-renders when they are mutated. Crucial because Leaflet mutates the DOM outside React's virtual DOM. |
| `useCallback` | `nearby/page.tsx`, `report/page.tsx` (`reverseGeocode`, `fetchNearby`, `requestLocation`, `handleManualLocation`) | Memoizes function identities between renders so passing them into `useEffect` dependency arrays or event handlers does not trigger infinite effect loops. |
| `useActionState` (React 19) | `report/page.tsx`, `SavedAreasClient.tsx` | Binds HTML `<form action={action}>` directly to Next.js Server Actions (`submitComplaintAction`, `createSavedAreaAction`), automatically tracking `pending` submission state and returning Zod `fieldErrors` or API `error` without manual `fetch` boilerplate. |
| `useOptimistic` (React 19) | `TrackActions.tsx` | Immediately increments the upvote counter in the UI (`+1`) the instant the citizen clicks **Upvote**, then reverts automatically (`-1`) if the server action returns an error (such as unauthenticated or duplicate owner upvote). |
| `useTransition` (React 19) | `TrackActions.tsx`, `SavedAreasClient.tsx` | Marks server-action calls (reopen, feedback, appeal, area deletion) as non-urgent background transitions (`isPending`) so the browser UI never freezes during network requests. |
| `async` / `await` (Frontend) | `reverseGeocode`, `fetchNearby`, `handleFileSelect`, `complaint-actions.ts` | Network requests to OpenStreetMap Nominatim, `/api/complaints/nearby`, presigned image uploads, and Next.js Server Actions take milliseconds to seconds. `async`/`await` pauses execution cleanly on Promises without blocking the browser's main UI thread. |
| `async` / `await` (Backend) | `forensics.ts`, `hashing.ts`, `exif.ts`, `candidate-search.ts`, `cluster.ts`, `analysis-orchestrator.ts` | Node.js is single-threaded on the event loop. `sharp` runs C++ libvips image processing on worker threads, `exifr` parses binary streams asynchronously, and Mongoose queries communicate with MongoDB over the network. `async`/`await` ensures the Express API continues serving other citizens concurrently while heavy image forensics and database queries complete. |

---

## Part 2: UI/UX Design & Frontend Architecture

### 2.1 Visual Design System & Color Hierarchy
The UI/UX was crafted to feel like an authentic, high-trust civic portal rather than a generic template:
- **Primary Brand Color (`teal-700` / `#0f766e`):** Chosen for high contrast, accessibility, and alignment with modern Indian digital public infrastructure. Used on primary CTAs (`Report an Issue`, `Register`, `Submit Complaint`), brand icons, and active navigation pills.
- **Secondary Contractor Accent (`amber-600` / `#f59e0b`):** Visually separates the open municipal Contractor Bidding Portal and verification warnings/appeals from standard citizen actions.
- **Staff Console Dark Contrast (`slate-900`):** Used on the landing page Staff Console banner to distinguish administrative governance from citizen self-service.
- **Clean Typography & Micro-copy:** Solid colors without distracting gradients or glowing shadows, tabular numerals (`tabular-nums`) on statistics counters so numbers do not jitter during animation, and bilingual branding (`Nagrik Setu` paired with Devanagari `नागरिक सेतु`).

### 2.2 Custom Vector Logo System (`apps/web/src/components/Logo.tsx`, `apps/web/src/app/icon.svg`, `apps/web/public/logo.svg`, `apps/web/public/logo-icon.svg`)
Instead of relying on raster PNGs or emoji placeholders, a resolution-independent inline SVG emblem (**"Setu Crown"**) was created:
- **Parabolic Arch & Deck:** Represents *Setu* (the bridge connecting *Nagrik* / citizens directly to municipal redressal).
- **Amber Beacon at the Apex:** Symbolizes vigilance, anti-fraud detection, and transparency.
- **4 Golden Suspension Stays:** Represent the 4 core workflow stages (*Report -> Analysis -> Routing -> Verified Resolution*).
- **Dual Waterlines:** Represent smooth, unobstructed grievance resolution.
- **Why Inline SVG Component (`NagrikSetuIcon` & `NagrikSetuLogo`):** Zero extra HTTP requests, crisp rendering from 16px browser tab favicons (`icon.svg`) up to hero headers (`lg`/`xl`), and reusable across `SiteShell.tsx`, `(citizen)/layout.tsx`, `login/page.tsx`, and the Vite Admin console.

### 2.3 Navigation, Landing & Public Discovery Pages
1. **Global Shell (`apps/web/src/app/(public)/SiteShell.tsx`):**
   - Sticky translucent header (`sticky top-0 z-50 bg-white/80 backdrop-blur-lg`) keeping navigation accessible while scrolling.
   - `usePathname()` highlights the active route in `teal-50 text-teal-700`.
   - `useState(false)` (`mobileOpen`) drives a collapsible hamburger menu for mobile viewports (`md:hidden`).
   - Structured 4-column `SiteFooter` with quick links, municipal departments, staff portal links, and live system status indicator.
2. **Landing Page (`apps/web/src/app/(public)/page.tsx`):**
   - Server Component structured for fast First Contentful Paint: Hero section, quick grievance tracking bar (`QuickTrackForm`), 5 trust badges, real-time database metrics (`LiveStats`), 4-step workflow cards, citizen testimonials, Contractor Bidding callout, and Staff Console link.
3. **Quick Track Form (`apps/web/src/app/(public)/QuickTrackForm.tsx`):**
   - Uses `useState` for the tracking ID input, normalizes input with `.trim().toUpperCase()`, and redirects via Next.js `useRouter().push('/track/' + trimmed)`.
4. **Live Statistics Dashboard (`apps/web/src/app/(public)/LiveStats.tsx` & `stats/page.tsx`):**
   - `LiveStats.tsx` fetches `/api/public/stats` inside `useEffect` and uses an internal `AnimatedCounter` component (`useState` + `setInterval` at ~60fps, `16ms` ticks) with cleanup `clearInterval` on unmount.
   - `stats/page.tsx` renders server-fetched public transparency data (`revalidate = 60`), including an overdue SLA alert banner, a pure-CSS `conic-gradient` status distribution donut chart, horizontal volume bars per category, and a 5-column resolution pipeline grid.
5. **Searchable Departments (`apps/web/src/app/(public)/departments/DepartmentsList.tsx`):**
   - Client component using `useState` (`search`) to filter departments in real time across department name, department code (e.g., `RD`, `SN`, `WS`), and supported complaint categories, displaying each department's SLA target (`defaultSlaHours`).

### 2.4 Citizen Workflows (`report`, `track`, `my`, `saved-areas`)
1. **Grievance Submission Form (`apps/web/src/app/(citizen)/report/page.tsx` & `apps/web/src/lib/complaint-actions.ts`):**
   - **Idempotency Guard:** Generates a UUID (`crypto.randomUUID()`) inside `useEffect` and passes it in a hidden input so network retries never create duplicate records in MongoDB.
   - **Direct Media Upload (`handleFileSelect`):** Validates max 4 photos (`JPEG`, `PNG`, `WebP`), shows instant local thumbnails via `URL.createObjectURL(f)` (and cleans memory with `URL.revokeObjectURL` on removal), calls Next.js Server Action `getPresignedUploadUrlsAction` to obtain signed upload URLs, and `PUT`s each image file directly.
   - **Server Action Validation (`submitComplaintAction`):** Parses `FormData` against `complaintCreateSchema` (Zod) from `@nagrik-setu/shared`, returning granular `fieldErrors` on invalid input or redirecting directly to `/track/[publicId]` on success.
2. **Complaint Tracking & Interactive Actions (`apps/web/src/app/(citizen)/track/[id]/page.tsx` & `TrackActions.tsx`):**
   - Displays visual 7-stage progress stepper, resolution before/after photos, and audit timeline.
   - `TrackActions.tsx` enables:
     - **Community Upvotes** (`useOptimistic` + `upvoteComplaintAction`), disabled if the user is the owner.
     - **Appeals** (for `LINKED_DUPLICATE` or `NEEDS_REVIEW` complaints) creating a `ReviewTask` for human staff.
     - **5-Star Feedback & 7-Day Reopen Window** (for `RESOLVED` complaints).
3. **Watch Areas & Notification Preferences (`apps/web/src/app/(citizen)/saved-areas/SavedAreasClient.tsx`):**
   - Allows citizens to bookmark up to 5 geographic watch areas using browser GPS, configure radius (`500m` to `5km`), filter categories, and delete saved areas smoothly via `useTransition`.

---

## Part 3: OpenStreetMap (OSM) & Leaflet Setup

OpenStreetMap provides open, royalty-free street maps and geocoding without proprietary API key billing limits. Suraj integrated OSM in two core places: **Interactive Nearby Explorer** and **Grievance GPS Reverse Geocoding**.

### 3.1 Interactive Nearby Issues Map (`apps/web/src/app/(public)/nearby/page.tsx`)
1. **Zero-SSR-Conflict Dynamic Leaflet Loading:**
   - Leaflet directly touches `window` and `document`, which crash if imported normally during Next.js Server-Side Rendering.
   - Inside `useEffect`, the component injects Leaflet `1.9.4` stylesheet and script from CDN (`https://unpkg.com/leaflet@1.9.4/dist/leaflet.css` and `leaflet.js`), sets `leafletReady(true)` on `script.onload`, and removes the tags cleanly in the cleanup function.
   - Helper `leaflet()` checks `typeof window !== 'undefined' && 'L' in window` and provides strict TypeScript interfaces (`LeafletStatic`, `LeafletMap`, `LeafletMarker`, `LeafletBounds`) without needing heavy global ambient types.
2. **DOM & Instance Lifecycle Management with `useRef`:**
   - `mapRef` attaches to `<div ref={mapRef} />` where Leaflet renders the map canvas.
   - `mapInstanceRef` stores the singleton Leaflet `L.map(...)` instance so radius/location updates call `.setView(...)` instead of throwing Leaflet's `"Map container is already initialized"` error.
   - `markersRef` tracks every marker and radius circle added to the map so they can be cleanly removed (`.remove()`) before re-drawing updated pins, preventing memory leaks and ghost markers.
   - A dedicated unmount `useEffect` destroys `mapInstanceRef.current.remove()`.
3. **OpenStreetMap Tile Layer & Custom Visual Overlays:**
   - Connects to OSM's standard tile server:
     ```ts
     L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
       attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
       maxZoom: 19,
     }).addTo(mapInstanceRef.current);
     ```
   - **User Location Pulse Marker:** Uses `L.divIcon` with custom inline CSS `@keyframes ping` around a blue GPS dot, displaying address and GPS accuracy (`±m`) in a popup.
   - **Search Radius Circle:** Uses `L.circle([lat, lng], { radius, dashArray: '5, 5', fillOpacity: 0.05 })` to visually highlight the active `500m` to `10km` search boundary.
   - **Color-Coded Category Pins:** Maps each complaint's category (`ROADS`, `WATER`, `SANITATION`, `ELECTRICITY`, etc.) to a distinct hex color (`CATEGORY_COLORS`) and icon (`CATEGORY_ICONS`). Clicking a marker binds a rich HTML popup with status badge, distance away, and direct `/track/[publicId]` link, while `marker.on('click', () => setActivePin(c.publicId))` highlights the matching card in the adjacent list.
   - **Auto-Fit Viewport (`fitBounds`):** Uses `L.latLngBounds` extended across the user's location and all returned complaints with `.pad(0.1)` so every pin is visible on load.

### 3.2 Browser Geolocation & OpenStreetMap Nominatim Reverse Geocoding
Used in both `apps/web/src/app/(public)/nearby/page.tsx` and `apps/web/src/app/(citizen)/report/page.tsx`:
1. **High-Accuracy GPS Capture (`requestLocation`):**
   - Calls `navigator.geolocation.getCurrentPosition(..., { enableHighAccuracy: true, timeout: 15000 })`.
   - Handles every browser geolocation failure code gracefully (`PERMISSION_DENIED`, `POSITION_UNAVAILABLE`, `TIMEOUT`), falling back on the report page to a manual Latitude/Longitude form validated to `[-90, 90]` and `[-180, 180]`.
2. **OpenStreetMap Nominatim Reverse Geocoding (`reverseGeocode`):**
   - Calls `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1` (with a compliant `User-Agent: NagrikSetu/1.0` header).
   - Extracts structured Indian civic fields from `data.address`: `house_number`, `road` / `pedestrian`, `neighbourhood` / `suburb` (ward/sector), `city` / `town` / `county`, `state`, and `postcode` (`pincode`), displaying them as chips on the submission form.
3. **Geospatial API Integration & Haversine Sorting:**
   - Frontend `fetchNearby` calls `GET /api/complaints/nearby?lat=...&lng=...&radius=...` (backed by `apps/api/src/routes/complaints.ts`, which executes a MongoDB `2dsphere` `$near` query excluding `anonymous: true` complaints and hiding `media.embedding`).
   - Client-side `haversineDistance(lat1, lon1, lat2, lon2)` computes exact meter distance from the user to each complaint and sorts the side list closest-first.

---

## Part 4: Fake Complaint & Image Forensics Engine (Backend)

Located inside `packages/domain/src/services/`, the anti-fraud pipeline inspects every uploaded complaint photo through four sequential verification layers before computing a unified 0-100 Trust Score.

### 4.1 Layer 1: Error Level Analysis (ELA) & Noise Variance (`packages/domain/src/services/forensics.ts`)
Error Level Analysis detects whether a photo has been doctored (e.g., pasting a pothole onto an empty road or modifying text/dates in an image).
- **Security & Normalization (`analyzeELA`):**
  - Uses `sharp(imageBuffer, { limitInputPixels: 100_000_000 })` to guard against decompression-bomb attacks.
  - Resizes large images to a maximum of `1280x1280` (`fit: 'inside'`), strips the alpha channel (`removeAlpha()`), and extracts uncompressed RGB pixel bytes (`.raw()`).
- **Recompression Differential Math:**
  - Recompresses the normalized image as a JPEG at `ELA_QUALITY = 90`, decodes it back to raw RGB pixels, and computes per-channel absolute difference:
    $$\text{diff}_i = |\text{Original}_i - \text{Recompressed}_i|$$
  - Computes global error `mean` and standard deviation `std` across all RGB channels.
  - Amplifies diffs by `AMPLIFY_FACTOR = 20` (clamped at 255) so an optional visual ELA forensic PNG heatmap (`overlayPath`) can be saved for human reviewers.
- **16x16 Block Localization & Region Variance Ratio:**
  - Partitions the image into `16x16` pixel blocks (`BLOCK_SIZE = 16`), computing each block's average ELA delta and tracking `maxBlockMean`.
  - Calculates:
    $$\text{regionVarianceRatio} = \frac{\text{maxBlockMean}}{\text{mean}}$$
  - Authentic photos degrade uniformly on recompression (low ratio). A spliced/edited patch shows sharp compression discontinuity, spiking `regionVarianceRatio` above `3.0`.
- **Grayscale Noise Anomaly Detection:**
  - Computes grayscale luminance variance per `16x16` block, calculates global variance and noise standard deviation, and counts `anomalousBlocks` exceeding `NOISE_SIGMA_THRESHOLD = 3` standard deviations from the global mean.

### 4.2 Layer 2: Cryptographic & Perceptual Image Hashing (`packages/domain/src/services/hashing.ts`)
Prevents citizens or spammers from re-uploading identical files or slightly altered/cropped photos downloaded from Google Images or prior complaints.
1. **`sha256(buffer)`:** Computes an exact 256-bit cryptographic digest via `node:crypto` to catch byte-for-byte duplicate files immediately.
2. **`pHash(buffer)` (2D Discrete Cosine Transform Perceptual Hash):**
   - Downsamples the image to `32x32` grayscale raw pixels using `sharp`.
   - Applies a custom 1-D DCT-II (`dct1d`) across all 32 rows, then across all 32 columns (`dct2d`) to move into the frequency domain:
     $$X_k = \sum_{n=0}^{N-1} x_n \cos\left(\frac{\pi (2n + 1) k}{2N}\right)$$
   - Extracts the top-left `8x8` low-frequency structural coefficients, skipping the DC component at `[0, 0]` (which only measures average brightness).
   - Computes the median of the remaining 63 AC coefficients and emits a 64-bit fingerprint (`1` if coefficient $\ge$ median, `0` otherwise, `0` for DC), encoded as 16 hexadecimal characters.
   - Because low frequencies survive scaling, aspect tweaks, and JPEG re-encoding, visually similar photos produce nearly identical pHashes.
3. **`dHash(buffer)` (Difference Hash):**
   - Resizes the image to `9x8` grayscale via `sharp`.
   - Compares each pixel against its right neighbor (`left < right ? '1' : '0'`), emitting a 64-bit (16 hex char) horizontal gradient fingerprint.
4. **`hammingDistance(a, b)`:**
   - Parses each hex nibble of `a` and `b`, computes `nibA ^ nibB` (bitwise XOR), and counts set bits. A Hamming distance $\le 6$ out of 64 bits indicates the images are perceptually the same scene/photo.

### 4.3 Layer 3: EXIF & Metadata Integrity Verification (`packages/domain/src/services/exif.ts`)
Inspects embedded camera metadata asynchronously using `exifr`:
- **`extractExif(buffer)`:**
  - Dynamically imports `exifr` and extracts `GPSLatitude`, `GPSLongitude`, `DateTimeOriginal`, `Make`, `Model`, and `Software`.
  - Normalizes GPS coordinates (`{ lat, lng }`), parses capture timestamps safely, and wraps parsing in `try/catch` so stripped or malformed headers degrade gracefully to `{}` instead of crashing the pipeline.
- **`hasEditingSoftware(summary)`:**
  - Checks `exif.software` (case-insensitively) against known post-processing tools in `EDITING_SOFTWARE`: `photoshop`, `gimp`, `snapseed`, `lightroom`, `afterlight`, `vsco`, `pixlr`, `canva`, `picsart`, `facetune`.

### 4.4 Layer 4: Multi-Factor Trust Scoring Engine (`packages/domain/src/services/trust-scorer.ts`)
`computeTrustScore(input, config)` starts every complaint at **100 points**, deducts weighted fraud penalties, adds a verified camera bonus, clamps to `[0, 100]`, and outputs both explainable `TrustSignal[]` audit reasons and a routing verdict:

| # | Signal Name | Detection Condition | Penalty / Bonus | Why It Matters |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `EXIF_GPS_MISMATCH` | `haversineDistance(exif.gps, claimedLocation) > 500m` | `-30` to `-40` (scales `+2` per km over 500m) | Detects photo taken far away from pinned location. |
| 2 | `EXIF_TIME_STALE` | Image age $> 72$ hours (`staleHours`) | `-15` | Flags recycled old photos reported as fresh emergencies. |
| 3 | `EDITING_SOFTWARE` | `hasEditingSoftware(exif)` is true | `-15` | Flags Photoshop/Canva/PicsArt edited evidence. |
| 4 | `NO_EXIF_GALLERY` | `source === 'GALLERY'` and zero EXIF tags | `-5` | Slight caution for web/WhatsApp downloads (which strip EXIF). |
| 5 | `ELA_ANOMALY` | `ela.regionVarianceRatio > 3.0` | `-10` to `-20` (scales `+5` per unit above 3.0) | Catches localized pixel tampering/splicing. |
| 6 | `CROSS_USER_MATCH` | Perceptual Hamming $\le 6$ against another user's photo | `-40` | Strongest fake-repost indicator. |
| 7 | `TEXT_IMAGE_MISMATCH` | VLM `textImageConsistency < 0.4` | `-25` | Description contradicts what is visible in the photo. |
| 8 | `VLM_FLAGS` | `screenshot`, `stockPhoto`, `possiblyAiGenerated`, `irrelevantImage` | `-15`, `-30`, `-15`, `-30` | Vision model flags AI fakes, stock watermarks, or off-topic photos. |
| 9 | `REPUTATION` | `priorFakeCount > 0` | `-5` per fake (max `-20`) | Penalizes repeat bad-faith reporters. |
| 10 | `BURST` | `recentComplaintCount > 5` in 10 mins | `-15` | Throttles automated spam flooding. |
| 11 | `CAMERA_BONUS` | `source === 'CAMERA'` and EXIF GPS within `50m` | `+10` (capped at 100) | Rewards live on-site verified photography. |

- **Verdict Bands:**
  - `score >= 70` -> **`PASS`** (proceeds automatically to department/officer routing)
  - `40 <= score < 70` -> **`REVIEW`** (routed to `NEEDS_REVIEW` + creates `ReviewTask`)
  - `score < 40` -> **`REVIEW_HIGH`** (routed to `NEEDS_REVIEW` + high-priority fraud review)

---

## Part 5: Intelligent Duplicate Detection & Clustering (Backend)

Instead of comparing every new complaint against the entire database ($O(N)$), Suraj's hybrid duplicate system filters spatially first using MongoDB `2dsphere`, then computes multi-modal similarity, and links duplicates into priority-boosted clusters.

### 5.1 GeoJSON Schema & MongoDB `2dsphere` Index (`packages/domain/src/models/complaint.ts` & `services/geo.ts`)
- **GeoJSON Storage:** `complaintSchema` stores `location` strictly in GeoJSON `[longitude, latitude]` order (`type: 'Point'`).
- **Spatial Indexing:** `complaintSchema.index({ location: '2dsphere' })` enables MongoDB to compute spherical Earth geometry queries (`$near` and `$geoIntersects`) in $O(\log N)$ time.
- **Hidden Embedding Storage:** `mediaSchema` defines `embedding: { type: [Number], select: false }` so heavy 512-float vectors are **not** loaded during normal list/feed API calls, saving bandwidth and memory unless explicitly requested for duplicate scoring.
- **Geospatial Helpers (`geo.ts`):**
  - `haversineDistance(a, b)` computes exact spherical distance in meters using Earth radius $R = 6{,}371{,}000\,\text{m}$.
  - `geoPoint(lng, lat)`, `isWithinRadius(...)`, and `coordsToLatLng(...)` ensure safe coordinate conversion across services.

### 5.2 Spatial-Temporal Candidate Search (`packages/domain/src/services/candidate-search.ts`)
`findCandidates(opts)` queries MongoDB with a 3-part filter before any expensive vector/hash math runs:
1. **Status Filter:** Only `OPEN_STATES` (`SUBMITTED`, `ANALYZING`, `ROUTED`, `ASSIGNED`, `IN_PROGRESS`, `NEEDS_REVIEW`, `REOPENED`). Terminal `CLOSED` or already-merged `LINKED_DUPLICATE` records are skipped.
2. **Time Window (`windowDays`):** Only compares against complaints created after `Date.now() - windowDays * 86400000` (so last year's fixed pothole does not block a new report at the same intersection).
3. **`$near` Spherical Filter:** Uses the `2dsphere` index with `$maxDistance: opts.radiusM`, excludes `excludeId`, explicitly projects `.select('+media.embedding')`, and caps results at `opts.limit ?? 20`.

### 5.3 Semantic Text & Image Vector Embeddings (`packages/domain/src/services/embedding.ts`)
- **`l2Normalize(vec)`:** Scales any vector to unit Euclidean length ($\|\vec{v}\|_2 = 1$).
- **`cosineSimilarity(a, b)`:** Because vectors are L2-normalized, cosine similarity simplifies to a fast dot product $\sum a_i b_i$.
- **`ImageEmbedder` & `StubEmbedder`:** Pluggable interface returning 512-dimensional L2-normalized image feature vectors (with a deterministic buffer-seeded `StubEmbedder` for offline/test environments).
- **`simpleTextEmbedding(text, dim = 512)`:** Tokenizes grievance title/description into lowercase terms, hashes each word via polynomial rolling hash (`hash * 31 + charCode`) into a 512-dimensional bucket space, and L2-normalizes the resulting semantic vector.

### 5.4 Hybrid Multi-Signal Duplicate Scorer (`packages/domain/src/services/duplicate-scorer.ts`)
`scoreCandidate(target, candidate, textSim, config)` computes five normalized signals in `[0, 1]`:
1. **`imageSim` (Perceptual Hash via Hamming Distance):** Compares every image pair `(a.phash, b.phash)` using `hammingDistance`, rescaled smoothly:
   - $\text{Hamming} \le 6 \implies 1.0$
   - $\text{Hamming} \ge 20 \implies 0.0$
   - Linear interpolation $1 - \frac{\text{hamming} - 6}{14}$ between `6` and `20`.
2. **`embedSim` (Image Embedding Cosine Similarity):** Best `cosineSimilarity(a.embedding, b.embedding)` across image pairs.
3. **`textSim`:** Semantic text similarity between complaint titles/descriptions.
4. **`distScore` (Spatial Closeness):** `Math.max(0, 1 - haversineDistance / radiusM)`. Closer complaints score near `1.0`.
5. **`sameCat`:** `1` if both complaints share the same resolved category, else `0`.

- **Hybrid Fusion Formula (When Embeddings Exist):**
  $$\text{dupScore} = 0.35 \cdot \text{imageSim} + 0.30 \cdot \text{embedSim} + 0.15 \cdot \text{textSim} + 0.10 \cdot \text{distScore} + 0.10 \cdot \text{sameCat}$$
- **Graceful Renormalization (When Embeddings Are Absent):**
  Divides the remaining weighted sum by `0.70` (`0.35 + 0.15 + 0.10 + 0.10`), automatically scaling weights so missing embeddings never suppress genuine duplicates.
- **Exact SHA-256 Override & Verdict Thresholds:**
  - Exact SHA-256 match by the **same user** forces `verdict = 'HIGH'`.
  - Otherwise: `score >= 0.82` -> **`HIGH`**, `0.65 <= score < 0.82` -> **`GREY`** (logged for reviewer verification), `< 0.65` -> **`NONE`**.

### 5.5 Grievance Clustering & Priority Scaling (`packages/domain/src/services/cluster.ts`)
- **`linkToCluster(duplicateId, headId)`:**
  - Uses `head.clusterId ?? head._id` as the canonical cluster ID.
  - Atomically sets `clusterId` and increments `clusterSize` (`$inc: { clusterSize: 1 }`) on the primary complaint.
  - Updates the duplicate complaint with `clusterId`, `primaryId: head._id`, sets its status to `LINKED_DUPLICATE`, and appends an audit entry to `statusHistory`.
  - Recalculates the cluster head's dispatch priority using `computeClusterPriority`:
    $$\text{priority} = \text{severity} + \min\left(2,\ \lfloor \log_2(\text{clusterSize}) \rfloor\right)$$
    Logarithmic scaling boosts urgent neighborhood-wide issues (+1 at 2+ reports, +2 at 4+ reports) while preventing spam storms from dominating city-wide SLA queues.
- **`splitFromCluster(complaintId)`:**
  - Allows citizens (via Appeal) or reviewers to detach a mistakenly clustered complaint: unsets `clusterId`/`primaryId`, moves status to `NEEDS_REVIEW`, decrements `clusterSize` on the head, and recomputes head priority.

### 5.6 Resumable Stage-by-Stage Orchestrator (`packages/domain/src/services/analysis-orchestrator.ts`)
`runAnalysis(complaintId, config)` ties forensics and clustering together in an idempotent, retry-safe 10-stage pipeline:
1. `INGEST` -> Fetches buffers from storage, validates pixels via `sharp`, generates sanitized 1280px `publicKey` (metadata stripped for citizen privacy) and 224px `thumbKey`.
2. `FINGERPRINT` -> Computes `sha256`, `pHash`, and `dHash` per photo.
3. `METADATA` -> Extracts EXIF (`GPS`, timestamp, camera `make`/`model`, editing `software`).
4. `FORENSICS` -> Runs `analyzeELA(buffer)` and persists `ela` + `noise` stats.
5. `EMBEDDING` -> Generates 512-dim visual embeddings via `config.embedder.embed(buffer)`.
6. `VLM` -> Calls Vision-Language provider (`analyzeWithRetry`) with automatic fallback if provider fails.
7. `DUPLICATES` -> Runs `findCandidates` (`2dsphere`), `scoreCandidates`, persists top 5 matches to `analysis.dup`, and auto-calls `linkToCluster` if `best.verdict === 'HIGH'`.
8. `TRUST` -> Runs `computeTrustScore` combining EXIF, forensics, and VLM signals.
9. `ROUTING` -> Assigns municipal department/ward/officer via `routeComplaint`, or diverts to `NEEDS_REVIEW` + creates a `ReviewTask` whenever `trustResult.verdict !== 'PASS'`.
10. `NOTIFY` -> Pipeline completion hook.

If any stage throws an unexpected error, `saveProgress` records `FAILED` at the exact last completed stage (allowing safe resume on retry without redoing prior work) and creates a manual `ReviewTask` so no citizen complaint is ever silently dropped.

---

## Part 6: End-to-End Execution Flow

```
Citizen Opens /report (UI/UX by Suraj)
   │
   ├─► Clicks "Use GPS" ──► navigator.geolocation ──► OpenStreetMap Nominatim reverseGeocode()
   ├─► Selects Photos   ──► getPresignedUploadUrlsAction() ──► Direct PUT to Storage
   └─► Submits Form     ──► useActionState(submitComplaintAction) + Zod + idempotencyKey
           │
           ▼
Express API creates Complaint + OutboxEvent (MongoDB 2dsphere Point [lng, lat])
           │
           ▼
Analysis Orchestrator (async stage-by-stage pipeline)
   ├─► FINGERPRINT : sha256 + 2D DCT pHash + gradient dHash
   ├─► METADATA    : exifr (GPS, DateTimeOriginal, Software tag)
   ├─► FORENSICS   : Sharp ELA (Q90 diff, 16x16 regionVarianceRatio, 3-sigma noise)
   ├─► EMBEDDING   : 512-dim L2-normalized vectors
   ├─► DUPLICATES  : 2dsphere $near -> Hamming + Cosine + Haversine -> linkToCluster()
   └─► TRUST       : 100 - Fraud Penalties + Camera Bonus -> PASS / REVIEW / REVIEW_HIGH
           │
           ▼
Citizen Opens /nearby (OpenStreetMap + Leaflet UI by Suraj)
   └─► OSM TileLayer + L.circle radius + category L.divIcon pins + distance-sorted cards
```

---

## Part 7: Quick Viva / Interview Q&A Reference

- **Why did you use MongoDB `2dsphere` instead of calculating Haversine distance across all documents in JavaScript?**  
  Fetching all complaints into Node.js memory is $O(N)$ and crashes at city scale. A `2dsphere` index lets MongoDB filter candidates inside a geographic sphere in $O(\log N)$ time inside the database engine, so Node.js only scores the top ~20 nearby open complaints.
- **Why combine `pHash` + `dHash` + `SHA-256` instead of just `SHA-256`?**  
  Changing a single pixel, cropping by 1%, or sending an image through WhatsApp completely changes the `SHA-256` hash. `pHash` (frequency domain via 2D DCT) and `dHash` (spatial gradients) remain close under Hamming distance even after compression or resizing.
- **Why does ELA use `maxBlockMean / mean` (`regionVarianceRatio`) instead of only looking at global `mean`?**  
  An untouched high-resolution photo naturally has higher uniform JPEG compression error than a smooth photo. Taking the ratio of the highest-error `16x16` block to the image's average error isolates **localized** splicing where one edited patch was compressed at a different quality level than its surroundings.
- **Why did you load Leaflet inside `useEffect` and store the map inside `useRef`?**  
  Next.js pre-renders pages on the server where `window` and `document` do not exist. Loading Leaflet inside `useEffect` guarantees browser-only execution, while storing the `L.map` object in `useRef` keeps it persistent across React state updates (like changing search radius) without destroying or re-initializing the DOM container.
- **Why use `useOptimistic` and `useActionState` in React 19?**  
  `useActionState` handles progressive form submission, pending states, and Zod validation errors directly with Server Actions, while `useOptimistic` gives citizens instant feedback on community upvotes while remaining rollback-safe if the API rejects the action.

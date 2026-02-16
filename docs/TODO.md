# Virtual Try-On App — TODO

## Phase 1: Project Setup

- [x] Initialize Next.js project with TypeScript
- [x] Install dependencies (`replicate`, image processing libs)
- [x] Set up environment variables (`REPLICATE_API_TOKEN`)
- [x] Configure ESLint and basic project structure
- [x] Add `.gitignore` and initialize git repo

## Phase 2: Backend API

- [x] Create `POST /api/try-on` route
- [x] Add image validation (file type, file size, dimensions)
- [x] Integrate Replicate SDK — call IDM-VTON model
- [x] Handle prediction polling (wait for result)
- [x] Return generated image URL to client
- [x] Add error handling (model failures, timeouts, invalid input)

## Phase 3: Frontend UI

- [x] Build upload page with two image inputs (person + garment)
- [x] Add image preview after selection
- [x] Add "Generate" button that calls the API
- [x] Show loading state with progress indicator (~10-30s wait)
- [x] Display result image with download button
- [x] Add basic input guidelines (what kind of photos work best)

## Phase 4: Storage

- [ ] Set up object storage (Cloudflare R2 or AWS S3)
- [ ] Upload input images to storage before sending to Replicate
- [ ] Store generated results in storage
- [ ] Generate signed/time-limited URLs for results
- [ ] Add auto-expiration policy for stored images

## Phase 5: Polish & Deploy

- [x] Add responsive design / mobile support
- [ ] Add rate limiting to API route
- [x] Add basic error UI (friendly error messages)
- [ ] Deploy to Vercel
- [ ] Test end-to-end flow in production
- [ ] Monitor Replicate usage and costs

## Phase 6: Future Enhancements (Post-MVP)

- [ ] User accounts and history
- [x] Support multiple garment types (upper, lower, full body)
- [ ] Auto-generate garment descriptions with a vision model
- [ ] Gallery of sample garments to try
- [ ] Batch processing mode
- [ ] Self-host model for cost optimization at scale

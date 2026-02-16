# Virtual Try-On App — Plan

## Overview

A web app where users upload an image of themselves and an image of a clothing article. The app generates a realistic image of the person wearing that garment using AI-powered virtual try-on.

## Tech Stack

| Layer | Choice | Rationale |
|---|---|---|
| Frontend | Next.js (React) | Single framework for UI + API routes, easy Vercel deploy |
| Backend/API | Next.js API Routes | No separate server needed for MVP |
| Try-On Model | Replicate API — IDM-VTON | $0.025/run, no GPU infra, one HTTP call |
| Storage | Cloudflare R2 or S3 | Cheap object storage for input/output images |
| Hosting | Vercel | Free tier works for MVP, seamless Next.js support |

## Architecture

```
User (Browser)
  │
  ├── Upload person image
  ├── Upload garment image
  │
  ▼
Next.js API Route: POST /api/try-on
  │
  ├── 1. Validate images (type, size)
  ├── 2. Upload images to object storage → get URLs
  ├── 3. Call Replicate API (IDM-VTON) with image URLs
  ├── 4. Poll Replicate for prediction completion (~10-30s)
  ├── 5. Store result image in object storage
  ├── 6. Return result URL to client
  │
  ▼
User sees generated try-on image
```

## API Design

### `POST /api/try-on`

**Request:** `multipart/form-data`
- `personImage` — JPEG/PNG, max 10MB
- `garmentImage` — JPEG/PNG, max 10MB

**Response:**
```json
{
  "status": "succeeded",
  "resultUrl": "https://storage.example.com/results/abc123.png"
}
```

**Error Response:**
```json
{
  "error": "Invalid image format. Please upload JPEG or PNG."
}
```

### `GET /api/try-on/:id` (optional, for async flow)

Returns job status and result URL when complete.

## Replicate Integration

- Model: `cuuupid/idm-vton`
- SDK: `replicate` npm package
- Flow: create prediction → poll until complete → get output URL
- Cost: ~$0.025 per generation
- Latency: 10-30 seconds per generation

### Input Parameters

| Parameter | Description |
|---|---|
| `human_img` | URL of the person image |
| `garm_img` | URL of the garment image |
| `garment_des` | Text description of the garment (optional, improves quality) |

## Image Requirements

- Person image: full or half body, front-facing, clear background preferred
- Garment image: flat-lay or on-hanger, clean background preferred
- Both resized to 1024x768 before model input
- Accepted formats: JPEG, PNG
- Max upload size: 10MB per image

## Cost Estimate (MVP, ~1000 generations/month)

| Component | Monthly Cost |
|---|---|
| Replicate (IDM-VTON) | ~$25 |
| Object storage (R2/S3) | ~$1 |
| Vercel hosting | $0 (free tier) |
| **Total** | **~$26** |

## Future Enhancements (Post-MVP)

- User accounts and generation history
- Multiple garment categories (upper body, lower body, full body)
- Garment description auto-generation via vision model
- Batch processing for e-commerce catalogs
- Self-hosted model on RunPod/GPU server for cost savings at scale
- Mobile-optimized UI / PWA

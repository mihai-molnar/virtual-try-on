import { NextRequest, NextResponse } from "next/server";
import Replicate from "replicate";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function POST(request: NextRequest) {
  const apiToken = process.env.REPLICATE_API_TOKEN;
  if (!apiToken || apiToken === "your_replicate_api_token_here") {
    return NextResponse.json(
      { error: "REPLICATE_API_TOKEN is not configured." },
      { status: 500 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid form data." },
      { status: 400 }
    );
  }

  const personImage = formData.get("personImage") as File | null;
  const garmentImage = formData.get("garmentImage") as File | null;
  const category = (formData.get("category") as string) || "upper_body";
  const garmentDescription =
    (formData.get("garmentDescription") as string) || "";

  if (!personImage || !garmentImage) {
    return NextResponse.json(
      { error: "Both person image and garment image are required." },
      { status: 400 }
    );
  }

  for (const [label, file] of [
    ["Person image", personImage],
    ["Garment image", garmentImage],
  ] as const) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: `${label}: unsupported format. Use JPEG, PNG, or WebP.` },
        { status: 400 }
      );
    }
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `${label}: file too large. Maximum is 10MB.` },
        { status: 400 }
      );
    }
  }

  try {
    const replicate = new Replicate({ auth: apiToken });

    // Convert files to data URIs for Replicate
    const [personBuffer, garmentBuffer] = await Promise.all([
      personImage.arrayBuffer(),
      garmentImage.arrayBuffer(),
    ]);

    const personDataUri = `data:${personImage.type};base64,${Buffer.from(personBuffer).toString("base64")}`;
    const garmentDataUri = `data:${garmentImage.type};base64,${Buffer.from(garmentBuffer).toString("base64")}`;

    const output = await replicate.run("cuuupid/idm-vton:0513734a452173b8173e907e3a59d19a36266e55b48528559432bd21c7d7e985", {
      input: {
        human_img: personDataUri,
        garm_img: garmentDataUri,
        garment_des: garmentDescription || "clothing item",
        category: category,
        crop: true,
        steps: 40,
      },
    });

    // Replicate SDK v1+ returns FileOutput objects with a .url() method
    let resultUrl: string;
    if (output && typeof output === "object" && "url" in output) {
      resultUrl = (output as { url: () => string }).url().toString();
    } else if (typeof output === "string") {
      resultUrl = output;
    } else {
      throw new Error("Unexpected output format from model.")
    }

    return NextResponse.json({ resultUrl });
  } catch (err) {
    console.error("Replicate API error:", err);
    const message =
      err instanceof Error ? err.message : "Failed to generate try-on image.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

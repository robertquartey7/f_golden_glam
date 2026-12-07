import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = {
  "image/jpeg": (bytes: Buffer) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  "image/png": (bytes: Buffer) => bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  "image/webp": (bytes: Buffer) => bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP",
} as const;

export async function POST(request: Request) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
  }

  const image = formData.get("image");
  if (!(image instanceof File) || image.size === 0) {
    return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
  }
  if (image.size > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "Images must be 5 MB or smaller." }, { status: 413 });
  }

  const isImageType = IMAGE_TYPES[image.type as keyof typeof IMAGE_TYPES];
  if (!isImageType) {
    return NextResponse.json({ error: "Use a JPG, PNG, or WebP image." }, { status: 400 });
  }

  const bytes = Buffer.from(await image.arrayBuffer());
  if (!isImageType(bytes)) {
    return NextResponse.json({ error: "The selected file is not a valid image." }, { status: 400 });
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json(
      { error: "Image uploads are not configured. Add the Cloudinary credentials to the server environment." },
      { status: 503 },
    );
  }

  const cloudinaryForm = new FormData();
  cloudinaryForm.set("file", new Blob([bytes], { type: image.type }), image.name);
  cloudinaryForm.set("folder", "golden-glam/services");
  cloudinaryForm.set("public_id", `service-${randomUUID()}`);
  try {
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString("base64")}`,
        },
        body: cloudinaryForm,
        signal: AbortSignal.timeout(30_000),
      },
    );
    if (!response.ok) {
      console.error("[admin/services] Cloudinary upload failed with status", response.status);
      return NextResponse.json({ error: "Cloudinary could not upload the image." }, { status: 502 });
    }

    const result = await response.json() as { secure_url?: string };
    if (!result.secure_url) {
      console.error("[admin/services] Cloudinary response did not include a secure image URL");
      return NextResponse.json({ error: "Cloudinary returned an invalid image response." }, { status: 502 });
    }

    return NextResponse.json({ imageUrl: result.secure_url }, { status: 201 });
  } catch (error) {
    console.error("[admin/services] Cloudinary request failed", error);
    return NextResponse.json({ error: "Could not connect to Cloudinary. Please try again." }, { status: 502 });
  }
}

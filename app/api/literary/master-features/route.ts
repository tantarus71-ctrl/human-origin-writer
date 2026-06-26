import { NextResponse } from "next/server";
import { literaryMasterFeatures } from "@/engines/literary/literaryMasterFeatureReference";

export async function GET() {
  return NextResponse.json({
    count: literaryMasterFeatures.length,
    features: literaryMasterFeatures,
  });
}

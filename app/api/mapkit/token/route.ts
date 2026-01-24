import { NextResponse } from "next/server";

export async function GET() {
    // Placeholder for MapKit token generation
    // Need to use jsonwebtoken (or jose) to sign the token using env vars

    return NextResponse.json({
        token: "placeholder-mapkit-token",
        expiresIn: 1800
    });
}

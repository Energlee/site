import { NextResponse } from "next/server";

export async function POST(request: Request) {
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${process.env.INTERNAL_API_KEY}`) {
        // For now, simpler check or skip if env not set
        // return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Placeholder for outbox draining logic
    return NextResponse.json({
        sent: 0,
        pending: 0,
        errors: 0,
        message: "Outbox drain placeholder"
    });
}


import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!apiUrl) {
      return NextResponse.json(
        { error: "AI API URL is not configured" },
        { status: 500 }
      );
    }

    const response = await fetch(`${apiUrl}/api/priority`, {
      method: "POST",
      headers: {
  "Content-Type": "application/json",
  "ngrok-skip-browser-warning": "true",
},
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const responseText = await response.text();

    console.log("AI API STATUS:", response.status);
    console.log(
      "AI API CONTENT TYPE:",
      response.headers.get("content-type")
    );
    console.log("AI API RAW RESPONSE:", responseText);

    let responseData;

    try {
      responseData = JSON.parse(responseText);
    } catch {
      return NextResponse.json(
        {
          error: "AI API returned a non-JSON response",
          details: responseText.slice(0, 500),
        },
        { status: 502 }
      );
    }

    return NextResponse.json(responseData, {
      status: response.status,
    });
  } catch (error) {
    console.error("Priority API proxy error:", error);

    return NextResponse.json(
      {
        error: "Unable to connect to AI priority service",
      },
      { status: 502 }
    );
  }
}

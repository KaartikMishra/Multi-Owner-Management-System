import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import Gym from "@/model/Gym";

/* =======================
   GET → Fetch Gym
======================= */
export async function GET() {
  try {
    await dbConnect();

    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const gym = await Gym.findOne({
      ownerId: session.user.id,
    });

    return NextResponse.json({
      success: true,
      data: gym,
    });
  } catch (error: any) {
    console.error("Gym GET Error:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Failed to fetch gym",
      },
      { status: 500 }
    );
  }
}

/* =======================
   POST → Create Gym
======================= */
export async function POST(request: Request) {
  try {
    await dbConnect();

    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    // optional: check if gym already exists
    const existingGym = await Gym.findOne({
      ownerId: session.user.id,
    });

    if (existingGym) {
      return NextResponse.json(
        { success: false, message: "Gym already exists" },
        { status: 400 }
      );
    }

    const gym = await Gym.create({
      ...body,
      ownerId: session.user.id,
    });

    return NextResponse.json(
      {
        success: true,
        data: gym,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Gym POST Error:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Failed to create gym",
      },
      { status: 500 }
    );
  }
}

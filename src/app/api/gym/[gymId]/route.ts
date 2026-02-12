import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import Gym from "@/model/Gym";

/* =======================
   GET → Single Gym by ID
======================= */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ gymId: string }> }
) {
  try {
    await dbConnect();

    const { gymId } = await context.params;

    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const gym = await Gym.findOne({
      _id: gymId,
      ownerId: session.user.id,
    });

    if (!gym) {
      return NextResponse.json(
        { success: false, message: "Gym not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: gym,
    });
  } catch (error: any) {
    console.error("Gym GET by ID Error:", error);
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
   PUT → Update Gym
======================= */
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ gymId: string }> }
) {
  try {
    await dbConnect();

    const { gymId } = await context.params;

    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const updatedGym = await Gym.findOneAndUpdate(
      {
        _id: gymId,
        ownerId: session.user.id,
      },
      body,
      { new: true }
    );

    if (!updatedGym) {
      return NextResponse.json(
        { success: false, message: "Gym not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updatedGym,
    });
  } catch (error: any) {
    console.error("Gym PUT Error:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Failed to update gym",
      },
      { status: 500 }
    );
  }
}

/* =======================
   DELETE → Delete Gym
======================= */
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ gymId: string }> }
) {
  try {
    await dbConnect();

    const { gymId } = await context.params;

    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const deletedGym = await Gym.findOneAndDelete({
      _id: gymId,
      ownerId: session.user.id,
    });

    if (!deletedGym) {
      return NextResponse.json(
        { success: false, message: "Gym not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Gym deleted successfully",
    });
  } catch (error: any) {
    console.error("Gym DELETE Error:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Failed to delete gym",
      },
      { status: 500 }
    );
  }
}

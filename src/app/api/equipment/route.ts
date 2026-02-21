import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import Gym from "@/model/Gym";
import Equipment from "@/model/Equipment";
import cloudinary from "@/lib/cloudinary";

export const dynamic = "force-dynamic";

// 🔹 Helper: Get logged-in user id
async function getSessionUserId() {
  const session = await getServerSession(authOptions);
  return session?.user?.id || null;
}

// 🔹 Helper: Get gym owned by user
async function getUserGym(userId: string) {
  return await Gym.findOne({ ownerId: userId });
}

//
// ==================== GET EQUIPMENT ====================
//
export async function GET() {
  try {
    await dbConnect();

    const userId = await getSessionUserId();
    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const gym = await getUserGym(userId);
    if (!gym) {
      return NextResponse.json(
        { success: false, message: "Gym not found" },
        { status: 404 }
      );
    }

    const equipment = await Equipment.find({ gymId: gym._id }).sort({
      createdAt: -1,
    });

    return NextResponse.json({ success: true, data: equipment });
  } catch (error) {
    console.error("GET Equipment Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch equipment" },
      { status: 500 }
    );
  }
}

//
// ==================== CREATE EQUIPMENT ====================
//
export async function POST(request: Request) {
  try {
    await dbConnect();

    const userId = await getSessionUserId();
    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const gym = await getUserGym(userId);
    if (!gym) {
      return NextResponse.json(
        { success: false, message: "Gym not found" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { name, quantity, condition, imageFile } = body;

    if (!name) {
      return NextResponse.json(
        { success: false, message: "Equipment name required" },
        { status: 400 }
      );
    }

    let uploadedImageUrl = "";

    // 🔹 Upload to Cloudinary if image exists
    if (imageFile) {
      const uploaded = await cloudinary.uploader.upload(imageFile, {
        folder: "equipment",
      });
      uploadedImageUrl = uploaded.secure_url;
    }

    const equipment = await Equipment.create({
      gymId: gym._id,
      name,
      quantity: quantity || 1,
      condition: condition || "Good",
      imageUrl: uploadedImageUrl,
    });

    return NextResponse.json(
      { success: true, data: equipment },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST Equipment Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create equipment" },
      { status: 500 }
    );
  }
}

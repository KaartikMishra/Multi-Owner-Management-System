import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import Gym from "@/model/Gym";
import Equipment from "@/model/Equipment";
// import cloudinary from "@/lib/cloudinary"; // use if deleting images

// ==========================
// UPDATE EQUIPMENT
// ==========================
export async function PUT(
  request: Request,
  context: { params: Promise<{ equipmentId: string }> }
) {
  try {
    await dbConnect();

    const { equipmentId } = await context.params; // ⭐ important (Next.js 15)

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const gym = await Gym.findOne({ ownerId: session.user.id });
    if (!gym) {
      return NextResponse.json(
        { success: false, message: "Gym not found" },
        { status: 404 }
      );
    }

    const equipment = await Equipment.findOneAndUpdate(
      { _id: equipmentId, gymId: gym._id },
      body,
      { new: true }
    );

    if (!equipment) {
      return NextResponse.json(
        { success: false, message: "Equipment not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: equipment });

  } catch (error) {
    console.error("UPDATE EQUIPMENT ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update equipment" },
      { status: 500 }
    );
  }
}


// ==========================
// DELETE EQUIPMENT
// ==========================
export async function DELETE(
  request: Request,
  context: { params: Promise<{ equipmentId: string }> }
) {
  try {
    await dbConnect();

    const { equipmentId } = await context.params; // ⭐ important

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const gym = await Gym.findOne({ ownerId: session.user.id });
    if (!gym) {
      return NextResponse.json(
        { success: false, message: "Gym not found" },
        { status: 404 }
      );
    }

    const deletedEquipment = await Equipment.findOneAndDelete({
      _id: equipmentId,
      gymId: gym._id,
    });

    if (!deletedEquipment) {
      return NextResponse.json(
        { success: false, message: "Equipment not found" },
        { status: 404 }
      );
    }

    // optional: cloudinary image delete
    // if (deletedEquipment.imagePublicId) {
    //   await cloudinary.uploader.destroy(deletedEquipment.imagePublicId);
    // }

    return NextResponse.json({
      success: true,
      message: "Equipment deleted successfully",
    });

  } catch (error) {
    console.error("DELETE EQUIPMENT ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import GymModel from "@/model/Gym";
import MemberModel from "@/model/GymMember";


export async function PUT(
  request: Request,
  context: { params: Promise<{ memberId: string }> }
) {
  try {
    await dbConnect();

    const { memberId } = await context.params; 

    const session = await getServerSession(authOptions);
    if (!session?.user?._id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { name, phone, plan } = await request.json();

    const gym = await GymModel.findOne({ ownerId: session.user._id });
    if (!gym) {
      return NextResponse.json({ message: "Gym not found" }, { status: 404 });
    }

    const updatedMember = await MemberModel.findOneAndUpdate(
      {
        _id: memberId,
        gymId: gym._id,
      },
      { name, phone, plan },
      { new: true }
    );

    if (!updatedMember) {
      return NextResponse.json(
        { message: "Member not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updatedMember,
    });
  } catch (error) {
    console.error("UPDATE MEMBER ERROR:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}


export async function DELETE(
  request: Request,
  context: { params: Promise<{ memberId: string }> }
) {
  try {
    await dbConnect();

    const { memberId } = await context.params; 

    const session = await getServerSession(authOptions);
    if (!session?.user?._id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const gym = await GymModel.findOne({ ownerId: session.user._id });
    if (!gym) {
      return NextResponse.json({ message: "Gym not found" }, { status: 404 });
    }

    const deletedMember = await MemberModel.findOneAndDelete({
      _id: memberId,
      gymId: gym._id,
    });

    if (!deletedMember) {
      return NextResponse.json(
        { message: "Member not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Member deleted successfully",
    });
  } catch (error) {
    console.error("DELETE MEMBER ERROR:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

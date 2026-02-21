import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import GymModel from "@/model/Gym";
import MemberModel from "@/model/GymMember";
import { success } from "zod";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    await dbConnect();

    const session = await getServerSession(authOptions);
    if (!session?.user?._id) {
      return NextResponse.json({
        success: false,
        message: "Unauthorized",
      }, { status: 401 })
    }

    const { name, phone, plan } = await request.json();

    if (!name || !phone || !plan) {
      return NextResponse.json(
        { message: "All fields required" },
        { status: 400 }
      );
    }


    let finalPlan: "Monthly" | "Yearly";

    if (plan === "1" || plan === 1) {
      finalPlan = "Monthly";
    } else if (plan === "12" || plan === 12) {
      finalPlan = "Yearly";
    } else {
      return NextResponse.json(
        { message: "Invalid plan value" },
        { status: 400 }
      );
    }


    const expiryDate = new Date();
    if (finalPlan === "Monthly") {
      expiryDate.setMonth(expiryDate.getMonth() + 1);
    } else {
      expiryDate.setFullYear(expiryDate.getFullYear() + 1);
    }

    const gym = await GymModel.findOne({
      ownerId: session.user._id,
    });

    if (!gym) {
      return NextResponse.json({ message: "Gym not found" }, { status: 404 });
    }

    const member = await MemberModel.create({
      gymId: gym._id,
      name,
      phone,
      plan: finalPlan,
      expiryDate, // ✅ NOW PROVIDED
    });

    return NextResponse.json({
      success: true,
      data: member,
    });
  } catch (error) {
    console.error("CREATE MEMBER ERROR:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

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

    // 🔥 Make sure field name matches your schema (ownerId)
    const gym = await GymModel.findOne({
      ownerId: session.user.id,
    });

    if (!gym) {
      return NextResponse.json({
        success: true,
        data: [],
      });
    }

    const members = await MemberModel.find({
      gymId: gym._id,
    }).sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      data: members,
    });
  } catch (error) {
    console.error("GET MEMBERS ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Internal Server Error" },
      { status: 500 }
    );
  }
}


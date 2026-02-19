import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import LibraryModel from "@/model/Library";


// ======================================================
// GET CURRENT USER LIBRARY
// ======================================================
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

    const library = await LibraryModel.findOne({
      ownerId: session.user.id,
    });

    return NextResponse.json({
      success: true,
      data: library || null,
    });

  } catch (error) {
    console.error("Library GET error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch library" },
      { status: 500 }
    );
  }
}


// ======================================================
// CREATE LIBRARY (ONE PER USER)
// ======================================================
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

    const { name, address, phone } = await request.json();

    // check if THIS USER already has a library
    const existingLibrary = await LibraryModel.findOne({
      ownerId: session.user.id,
    });

    if (existingLibrary) {
      return NextResponse.json(
        { success: false, message: "You already created a library" },
        { status: 400 }
      );
    }

    const newLibrary = await LibraryModel.create({
      ownerId: session.user.id,
      name,
      address,
      phone,
    });

    return NextResponse.json(
      {
        success: true,
        data: newLibrary,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Library POST error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to create library" },
      { status: 500 }
    );
  }
}

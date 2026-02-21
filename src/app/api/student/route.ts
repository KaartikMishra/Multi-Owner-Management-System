import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import StudentModel from "@/model/Student";
import LibraryModel from "@/model/Library";

export const dynamic = "force-dynamic";


// ============================================
// GET ALL STUDENTS OF CURRENT LIBRARY
// ============================================
export async function GET(request: Request) {
  try {
    await dbConnect();

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    // find library of this owner
    const library = await LibraryModel.findOne({
      ownerId: session.user.id,
    });

    if (!library) {
      return NextResponse.json(
        { success: false, message: "Library not found" },
        { status: 404 }
      );
    }

    // 🔥 return ALL students of this library
    const students = await StudentModel.find({
      libraryId: library._id,
    });

    return NextResponse.json({
      success: true,
      data: students,
    });

  } catch (error) {
    console.error("Student GET error", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch students" },
      { status: 500 }
    );
  }
}


// ============================================
// CREATE STUDENT
// ============================================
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

    const library = await LibraryModel.findOne({
      ownerId: session.user.id,
    });

    if (!library) {
      return NextResponse.json(
        { success: false, message: "Library not found" },
        { status: 404 }
      );
    }

    const newStudent = await StudentModel.create({
      libraryId: library._id,
      name,
      address,
      phone,
    });

    return NextResponse.json(
      {
        success: true,
        data: newStudent,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Student POST error", error);
    return NextResponse.json(
      { success: false, message: "Failed to create student" },
      { status: 500 }
    );
  }
}

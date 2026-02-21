import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import dbConnect from "@/lib/dbConnect";
import Books from "@/model/Books";
import { authOptions } from "../auth/[...nextauth]/options";
import Library from "@/model/Library";

export const dynamic = "force-dynamic";

// ================================
// HELPERS
// ================================
async function getSessionUserId() {
  const session = await getServerSession(authOptions);
  return session?.user?.id || null;
}

async function getUserLibrary(userId: string) {
  return await Library.findOne({ ownerId: userId });
}


// ================================
// GET ALL BOOKS (USER LIBRARY)
// ================================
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

    const library = await getUserLibrary(userId);
    if (!library) {
      return NextResponse.json(
        { success: false, message: "Library not found" },
        { status: 404 }
      );
    }

    const books = await Books.find({ libraryId: library._id })
      .sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      data: books,
    });

  } catch (error) {
    console.error("Book GET error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch books" },
      { status: 500 }
    );
  }
}


// ================================
// CREATE BOOK
// ================================
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const userId = await getSessionUserId();
    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const library = await getUserLibrary(userId);
    if (!library) {
      return NextResponse.json(
        { success: false, message: "Library not found" },
        { status: 404 }
      );
    }

    const body = await request.json();

    const {
      titile,
      author,
      totalQuantity,
      availableQuantity
    } = body;

    if (!titile) {
      return NextResponse.json(
        { success: false, message: "Book title is required" },
        { status: 400 }
      );
    }

    const total = Number(totalQuantity) || 1;

    const book = await Books.create({
      libraryId: library._id,
      titile,
      author,
      totalQuantity: total,
      availableQuantity: availableQuantity ?? total,
    });

    return NextResponse.json(
      {
        success: true,
        data: book,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Book POST error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to create book" },
      { status: 500 }
    );
  }
}
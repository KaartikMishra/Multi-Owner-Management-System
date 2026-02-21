import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import Library from "@/model/Library";
import Books from "@/model/Books";

/* ================================
   UPDATE BOOK
================================ */

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ bookId: string }> }
) {
  await dbConnect();

  try {
    const { bookId } = await context.params;

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const userLibrary = await Library.findOne({
      ownerId: session.user.id,
    });

    if (!userLibrary) {
      return NextResponse.json(
        { success: false, message: "Library not found" },
        { status: 404 }
      );
    }

    const updatedBook = await Books.findOneAndUpdate(
      {
        _id: bookId,
        libraryId: userLibrary._id,
      },
      body,
      { new: true }
    );

    if (!updatedBook) {
      return NextResponse.json(
        { success: false, message: "Book not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updatedBook,
    });

  } catch (error) {
    console.error("Book update error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update book" },
      { status: 500 }
    );
  }
}


/* ================================
   DELETE BOOK
================================ */

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ bookId: string }> }
) {
  await dbConnect();

  try {
    const { bookId } = await context.params;

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const library = await Library.findOne({
      ownerId: session.user.id,
    });

    if (!library) {
      return NextResponse.json(
        { success: false, message: "Library not found" },
        { status: 404 }
      );
    }

    const deletedBook = await Books.findOneAndDelete({
      _id: bookId,
      libraryId: library._id,
    });

    if (!deletedBook) {
      return NextResponse.json(
        { success: false, message: "Book not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Book deleted successfully",
    });

  } catch (error) {
    console.error("Book delete error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete book" },
      { status: 500 }
    );
  }
}
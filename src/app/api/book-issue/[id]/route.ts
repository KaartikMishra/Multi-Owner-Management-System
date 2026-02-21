import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import Library from "@/model/Library";
import BookIssue from "@/model/BookIssue";
import Books from "@/model/Books";

/* ================================
   RETURN BOOK (UPDATE ISSUE)
================================ */

export async function PUT(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    await dbConnect();

    try {
        const { id } = await context.params;

        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        const library = await Library.findOne({ ownerId: session.user.id });
        if (!library) {
            return NextResponse.json(
                { success: false, message: "Library not found" },
                { status: 404 }
            );
        }

        const issue = await BookIssue.findOne({
            _id: id,
            libraryId: library._id,
        });

        if (!issue) {
            return NextResponse.json(
                { success: false, message: "Book Issue record not found" },
                { status: 404 }
            );
        }

        if (issue.status === "returned") {
            return NextResponse.json(
                { success: false, message: "Book is already returned" },
                { status: 400 }
            );
        }

        // Mark as returned
        issue.status = "returned";
        issue.returnDate = new Date();
        await issue.save();

        // Increment available quantity
        await Books.findByIdAndUpdate(issue.bookId, {
            $inc: { availableQuantity: 1 },
        });

        return NextResponse.json({
            success: true,
            data: issue,
        });
    } catch (error) {
        console.error("Book Return error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to process return" },
            { status: 500 }
        );
    }
}

/* ================================
   DELETE BOOK ISSUE RECORD
================================ */

export async function DELETE(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    await dbConnect();

    try {
        const { id } = await context.params;

        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        const library = await Library.findOne({ ownerId: session.user.id });
        if (!library) {
            return NextResponse.json(
                { success: false, message: "Library not found" },
                { status: 404 }
            );
        }

        const issue = await BookIssue.findOne({
            _id: id,
            libraryId: library._id,
        });

        if (!issue) {
            return NextResponse.json(
                { success: false, message: "Book issue not found" },
                { status: 404 }
            );
        }

        // If it was still issued, must return the book to stock first before deleting record
        if (issue.status === "issued") {
            await Books.findByIdAndUpdate(issue.bookId, {
                $inc: { availableQuantity: 1 },
            });
        }

        await BookIssue.findByIdAndDelete(issue._id);

        return NextResponse.json({
            success: true,
            message: "Issue record deleted successfully",
        });
    } catch (error) {
        console.error("Issue delete error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to delete issue" },
            { status: 500 }
        );
    }
}

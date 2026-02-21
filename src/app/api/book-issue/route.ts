import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import BookIssue from "@/model/BookIssue";
import Books from "@/model/Books";
import Student from "@/model/Student";
import Library from "@/model/Library";

export const dynamic = "force-dynamic";

// ================================
// GET ALL ISSUED BOOKS
// ================================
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

        const library = await Library.findOne({ ownerId: session.user.id });
        if (!library) {
            return NextResponse.json(
                { success: false, message: "Library not found" },
                { status: 404 }
            );
        }

        const issues = await BookIssue.find({ libraryId: library._id })
            .populate("studentId", "name")
            .populate("bookId", "titile")
            .sort({ createdAt: -1 });

        return NextResponse.json({
            success: true,
            data: issues,
        });
    } catch (error) {
        console.error("BookIssue GET error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to fetch book issues" },
            { status: 500 }
        );
    }
}

// ================================
// CREATE NEW BOOK ISSUE
// ================================
export async function POST(request: NextRequest) {
    try {
        await dbConnect();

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

        const body = await request.json();
        const { studentId, bookId, duedate } = body;

        if (!studentId || !bookId || !duedate) {
            return NextResponse.json(
                { success: false, message: "Student, Book, and Due Date are required" },
                { status: 400 }
            );
        }

        // Verify Book Existence and Quantity
        const book = await Books.findOne({ _id: bookId, libraryId: library._id });
        if (!book) {
            return NextResponse.json(
                { success: false, message: "Book not found in this library" },
                { status: 404 }
            );
        }

        if (book.availableQuantity <= 0) {
            return NextResponse.json(
                { success: false, message: "Book is currently out of stock" },
                { status: 400 }
            );
        }

        // Verify Student Existence
        const student = await Student.findOne({ _id: studentId, libraryId: library._id });
        if (!student) {
            return NextResponse.json(
                { success: false, message: "Student not found in this library" },
                { status: 404 }
            );
        }

        // Deduct available quantity from the book
        book.availableQuantity -= 1;
        await book.save();

        // Create the Issue
        const newIssue = await BookIssue.create({
            libraryId: library._id,
            studentId: student._id,
            bookId: book._id,
            duedate: new Date(duedate),
            status: "issued",
            issueDate: new Date(),
        });

        return NextResponse.json(
            { success: true, data: newIssue },
            { status: 201 }
        );
    } catch (error) {
        console.error("BookIssue POST error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to issue book" },
            { status: 500 }
        );
    }
}

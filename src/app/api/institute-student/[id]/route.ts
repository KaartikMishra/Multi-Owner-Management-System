import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import Institute from "@/model/Institute";
import InstituteStudent from "@/model/InstituteStudent";

// ================================
// UPDATE STUDENT
// ================================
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

        const body = await request.json();
        const { name, phone, course, batchId } = body;

        const student = await InstituteStudent.findById(id);
        if (!student) {
            return NextResponse.json({ success: false, message: "Student not found" }, { status: 404 });
        }

        // Map through institute to verify owner
        const institute = await Institute.findOne({
            _id: student.instituteId,
            ownerId: session.user.id,
        });

        if (!institute) {
            return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
        }

        student.name = name || student.name;
        student.phone = phone || student.phone;
        student.course = course || student.course;

        // Explicit null/empty check to allow removing batch
        if (batchId !== undefined) {
            student.batchId = batchId ? batchId : undefined;
        }

        await student.save();

        return NextResponse.json({ success: true, data: student });
    } catch (error) {
        console.error("Update Student error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to update student" },
            { status: 500 }
        );
    }
}

// ================================
// DELETE STUDENT
// ================================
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

        const student = await InstituteStudent.findById(id);
        if (!student) {
            return NextResponse.json({ success: false, message: "Student not found" }, { status: 404 });
        }

        const institute = await Institute.findOne({
            _id: student.instituteId,
            ownerId: session.user.id,
        });

        if (!institute) {
            return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
        }

        await InstituteStudent.findByIdAndDelete(id);

        return NextResponse.json({ success: true, message: "Student deleted" });
    } catch (error) {
        console.error("Delete error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to delete student" },
            { status: 500 }
        );
    }
}

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import Institute from "@/model/Institute";
import InstituteTeacher from "@/model/InstituteTeacher";

// ================================
// UPDATE TEACHER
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
        const { name, phone, subjects, salary } = body;

        const teacher = await InstituteTeacher.findById(id);
        if (!teacher) {
            return NextResponse.json({ success: false, message: "Teacher not found" }, { status: 404 });
        }

        const institute = await Institute.findOne({
            _id: teacher.instituteId,
            ownerId: session.user.id,
        });

        if (!institute) {
            return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
        }

        teacher.name = name || teacher.name;
        teacher.phone = phone || teacher.phone;
        teacher.subjects = subjects || teacher.subjects;

        if (salary !== undefined) {
            teacher.salary = salary;
        }

        await teacher.save();

        return NextResponse.json({ success: true, data: teacher });
    } catch (error) {
        console.error("Update Teacher error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to update teacher" },
            { status: 500 }
        );
    }
}

// ================================
// DELETE TEACHER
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

        const teacher = await InstituteTeacher.findById(id);
        if (!teacher) {
            return NextResponse.json({ success: false, message: "Teacher not found" }, { status: 404 });
        }

        const institute = await Institute.findOne({
            _id: teacher.instituteId,
            ownerId: session.user.id,
        });

        if (!institute) {
            return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
        }

        await InstituteTeacher.findByIdAndDelete(id);

        return NextResponse.json({ success: true, message: "Teacher pos deleted" });
    } catch (error) {
        console.error("Delete error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to delete teacher" },
            { status: 500 }
        );
    }
}

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import Institute from "@/model/Institute";
import InstituteBatch from "@/model/InstituteBatch";

// ================================
// UPDATE BATCH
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
        const { name, subject, timing, teacherId } = body;

        const batch = await InstituteBatch.findById(id);
        if (!batch) {
            return NextResponse.json({ success: false, message: "Batch not found" }, { status: 404 });
        }

        const institute = await Institute.findOne({
            _id: batch.instituteId,
            ownerId: session.user.id,
        });

        if (!institute) {
            return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
        }

        batch.name = name || batch.name;
        batch.subject = subject || batch.subject;
        batch.timing = timing || batch.timing;

        if (teacherId !== undefined) {
            batch.teacherId = teacherId ? teacherId : undefined;
        }

        await batch.save();

        return NextResponse.json({ success: true, data: batch });
    } catch (error) {
        console.error("Update Batch error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to update batch" },
            { status: 500 }
        );
    }
}

// ================================
// DELETE BATCH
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

        const batch = await InstituteBatch.findById(id);
        if (!batch) {
            return NextResponse.json({ success: false, message: "Batch not found" }, { status: 404 });
        }

        const institute = await Institute.findOne({
            _id: batch.instituteId,
            ownerId: session.user.id,
        });

        if (!institute) {
            return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
        }

        await InstituteBatch.findByIdAndDelete(id);

        return NextResponse.json({ success: true, message: "Batch deleted" });
    } catch (error) {
        console.error("Delete Batch error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to delete batch" },
            { status: 500 }
        );
    }
}

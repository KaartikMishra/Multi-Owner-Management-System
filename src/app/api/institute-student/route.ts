import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import Institute from "@/model/Institute";
import InstituteStudent from "@/model/InstituteStudent";

export const dynamic = "force-dynamic";

// ================================
// GET STUDENTS
// ================================
export async function GET(request: NextRequest) {
    try {
        await dbConnect();

        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        const { searchParams } = new URL(request.url);
        const instituteId = searchParams.get("instituteId");

        if (!instituteId) {
            return NextResponse.json(
                { success: false, message: "instituteId is required" },
                { status: 400 }
            );
        }

        // Verify ownership
        const institute = await Institute.findOne({
            _id: instituteId,
            ownerId: session.user.id,
        });

        if (!institute) {
            return NextResponse.json(
                { success: false, message: "Institute not found or unauthorized" },
                { status: 404 }
            );
        }

        const students = await InstituteStudent.find({ instituteId }).populate('batchId', 'name');

        return NextResponse.json({
            success: true,
            data: students,
        });
    } catch (error) {
        console.error("Student GET error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to fetch students" },
            { status: 500 }
        );
    }
}

// ================================
// CREATE STUDENT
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

        const body = await request.json();
        const { instituteId, name, phone, course, batchId } = body;

        if (!instituteId || !name || !phone || !course) {
            return NextResponse.json(
                { success: false, message: "Missing required fields" },
                { status: 400 }
            );
        }

        // Verify ownership
        const institute = await Institute.findOne({
            _id: instituteId,
            ownerId: session.user.id,
        });

        if (!institute) {
            return NextResponse.json(
                { success: false, message: "Unauthorized or institute not found" },
                { status: 403 }
            );
        }

        const payload: any = { instituteId, name, phone, course };
        if (batchId) payload.batchId = batchId;

        const newStudent = await InstituteStudent.create(payload);

        return NextResponse.json(
            { success: true, message: "Student created", data: newStudent },
            { status: 201 }
        );
    } catch (error) {
        console.error("Student POST error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to create student" },
            { status: 500 }
        );
    }
}

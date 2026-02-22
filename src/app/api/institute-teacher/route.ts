import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import Institute from "@/model/Institute";
import InstituteTeacher from "@/model/InstituteTeacher";

export const dynamic = "force-dynamic";

// ================================
// GET TEACHERS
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

        const teachers = await InstituteTeacher.find({ instituteId });

        return NextResponse.json({
            success: true,
            data: teachers,
        });
    } catch (error) {
        console.error("Teacher GET error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to fetch teachers" },
            { status: 500 }
        );
    }
}

// ================================
// CREATE TEACHER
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
        const { instituteId, name, phone, subjects, salary } = body;

        if (!instituteId || !name || !phone || !subjects || subjects.length === 0) {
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

        const newTeacher = await InstituteTeacher.create({
            instituteId,
            name,
            phone,
            subjects,
            salary: salary || 0,
        });

        return NextResponse.json(
            { success: true, message: "Teacher created", data: newTeacher },
            { status: 201 }
        );
    } catch (error) {
        console.error("Teacher POST error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to create teacher" },
            { status: 500 }
        );
    }
}

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import Institute from "@/model/Institute";
import InstituteBatch from "@/model/InstituteBatch";

export const dynamic = "force-dynamic";

// ================================
// GET BATCHES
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

        const batches = await InstituteBatch.find({ instituteId }).populate('teacherId', 'name');

        return NextResponse.json({
            success: true,
            data: batches,
        });
    } catch (error) {
        console.error("Batch GET error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to fetch batches" },
            { status: 500 }
        );
    }
}

// ================================
// CREATE BATCH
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
        const { instituteId, name, subject, timing, teacherId } = body;

        if (!instituteId || !name || !subject || !timing) {
            return NextResponse.json(
                { success: false, message: "Missing required fields" },
                { status: 400 }
            );
        }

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

        const payload: any = { instituteId, name, subject, timing };
        if (teacherId) payload.teacherId = teacherId;

        const newBatch = await InstituteBatch.create(payload);

        return NextResponse.json(
            { success: true, message: "Batch created", data: newBatch },
            { status: 201 }
        );
    } catch (error) {
        console.error("Batch POST error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to create batch" },
            { status: 500 }
        );
    }
}

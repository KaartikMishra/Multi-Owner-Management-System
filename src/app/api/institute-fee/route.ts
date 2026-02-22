import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import Institute from "@/model/Institute";
import InstituteFee from "@/model/InstituteFee";

export const dynamic = "force-dynamic";

// ================================
// GET FEES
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

        const fees = await InstituteFee.find({ instituteId }).populate('studentId', 'name phone course');

        return NextResponse.json({
            success: true,
            data: fees,
        });
    } catch (error) {
        console.error("Fee GET error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to fetch fees" },
            { status: 500 }
        );
    }
}

// ================================
// CREATE FEE RECORD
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
        const { instituteId, studentId, totalFee, paidAmount } = body;

        if (!instituteId || !studentId || !totalFee) {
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

        // Calculate status dynamically
        let status = "pending";
        const paid = paidAmount || 0;

        if (paid >= totalFee) {
            status = "paid";
        } else if (paid > 0) {
            status = "partial";
        }

        const newFee = await InstituteFee.create({
            instituteId,
            studentId,
            totalFee: Number(totalFee),
            paidAmount: Number(paid),
            status
        });

        return NextResponse.json(
            { success: true, message: "Fee record created", data: newFee },
            { status: 201 }
        );
    } catch (error) {
        console.error("Fee POST error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to create fee record" },
            { status: 500 }
        );
    }
}

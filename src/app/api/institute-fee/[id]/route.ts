import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import Institute from "@/model/Institute";
import InstituteFee from "@/model/InstituteFee";

// ================================
// UPDATE FEE RECORD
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
        const { totalFee, paidAmount } = body;

        const fee = await InstituteFee.findById(id);
        if (!fee) {
            return NextResponse.json({ success: false, message: "Fee record not found" }, { status: 404 });
        }

        const institute = await Institute.findOne({
            _id: fee.instituteId,
            ownerId: session.user.id,
        });

        if (!institute) {
            return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
        }

        if (totalFee !== undefined) fee.totalFee = Number(totalFee);
        if (paidAmount !== undefined) fee.paidAmount = Number(paidAmount);

        // Recalculate status dynamically
        if (fee.paidAmount >= fee.totalFee) {
            fee.status = "paid";
        } else if (fee.paidAmount > 0) {
            fee.status = "partial";
        } else {
            fee.status = "pending";
        }

        await fee.save();

        return NextResponse.json({ success: true, data: fee });
    } catch (error) {
        console.error("Update Fee error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to update fee record" },
            { status: 500 }
        );
    }
}

// ================================
// DELETE FEE RECORD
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

        const fee = await InstituteFee.findById(id);
        if (!fee) {
            return NextResponse.json({ success: false, message: "Fee record not found" }, { status: 404 });
        }

        const institute = await Institute.findOne({
            _id: fee.instituteId,
            ownerId: session.user.id,
        });

        if (!institute) {
            return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
        }

        await InstituteFee.findByIdAndDelete(id);

        return NextResponse.json({ success: true, message: "Fee record deleted" });
    } catch (error) {
        console.error("Delete Fee error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to delete fee record" },
            { status: 500 }
        );
    }
}

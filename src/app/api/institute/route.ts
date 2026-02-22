import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import Institute from "@/model/Institute";

export const dynamic = "force-dynamic";

// ================================
// GET INSTITUTE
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

        const institute = await Institute.findOne({ ownerId: session.user.id });

        return NextResponse.json({
            success: true,
            data: institute,
        });
    } catch (error) {
        console.error("Institute GET error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to fetch institute" },
            { status: 500 }
        );
    }
}

// ================================
// CREATE INSTITUTE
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

        // Check if user already owns an institute
        const existingInstitute = await Institute.findOne({ ownerId: session.user.id });
        if (existingInstitute) {
            return NextResponse.json(
                { success: false, message: "User already owns an institute" },
                { status: 400 }
            );
        }

        const body = await request.json();
        const { name, address, phone } = body;

        if (!name || !address || !phone) {
            return NextResponse.json(
                { success: false, message: "Name, address, and phone are required" },
                { status: 400 }
            );
        }

        const newInstitute = await Institute.create({
            ownerId: session.user.id,
            name,
            address,
            phone,
        });

        return NextResponse.json(
            { success: true, message: "Institute created successfully", data: newInstitute },
            { status: 201 }
        );
    } catch (error) {
        console.error("Institute POST error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to create institute" },
            { status: 500 }
        );
    }
}

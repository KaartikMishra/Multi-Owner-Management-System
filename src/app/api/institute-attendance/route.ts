import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import Institute from "@/model/Institute";
import InstituteAttendance from "@/model/InstituteAttendance";

export const dynamic = "force-dynamic";

// ================================
// GET ATTENDANCE (BY DATE & INSTITUTE)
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
        const dateStr = searchParams.get("date"); // YYYY-MM-DD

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

        const query: any = { instituteId };

        // Narrow down query to a specific date if selected
        if (dateStr) {
            const targetDate = new Date(dateStr);
            // Start of day
            const start = new Date(targetDate.setUTCHours(0, 0, 0, 0));
            // End of day
            const end = new Date(targetDate.setUTCHours(23, 59, 59, 999));

            query.date = { $gte: start, $lte: end };
        }

        const attendance = await InstituteAttendance.find(query).populate('studentId', 'name course');

        return NextResponse.json({
            success: true,
            data: attendance,
        });
    } catch (error) {
        console.error("Attendance GET error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to fetch attendance" },
            { status: 500 }
        );
    }
}

// ================================
// POST ATTENDANCE RECORD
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
        const { instituteId, studentId, date, status } = body;

        if (!instituteId || !studentId || !date || !status) {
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

        const targetDate = new Date(date);
        const start = new Date(targetDate.setUTCHours(0, 0, 0, 0));
        const end = new Date(targetDate.setUTCHours(23, 59, 59, 999));

        // Upsert behavior: find existing record for this student on this date
        let record = await InstituteAttendance.findOne({
            instituteId,
            studentId,
            date: { $gte: start, $lte: end }
        });

        if (record) {
            // Overwrite the status
            record.status = status;
            await record.save();
        } else {
            // Create new
            record = await InstituteAttendance.create({
                instituteId,
                studentId,
                date: new Date(date),
                status
            });
        }

        return NextResponse.json(
            { success: true, message: "Attendance marked", data: record },
            { status: 201 }
        );
    } catch (error) {
        console.error("Attendance POST error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to mark attendance" },
            { status: 500 }
        );
    }
}

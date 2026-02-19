import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import StudentModel, { Student } from "@/model/Student";
import LibraryModel from "@/model/Library";
import { success } from "zod";

export async function PUT(request : Request , context : {params : Promise<{studentId : string}>}){
    try{
    await dbConnect();

    const {studentId} = await context.params;

    const session = await getServerSession(authOptions);
    if(!session?.user?.id){
        return NextResponse.json({
            successj : false,
            message : "Unauthorized" ,
        },{status : 401})
    }

    const {name,address,phone} = await request.json();

    const library = await LibraryModel.findOne({
        ownerId : session.user.id
    });
    if(!library){
        return NextResponse.json({
            success : false,
            message : "Libary not found",
        },{status : 404})
    }
 
    const updateStudent = await StudentModel.findOneAndUpdate({
        _id : studentId,
        libraryId : library._id,
    },
    {name,address,phone},{new : true});

    if(!updateStudent){
        return NextResponse.json({
            success : false,
            message : "Student not found",
        },{status : 404})
    }
    return NextResponse.json({
        success : true,
        data : updateStudent,
    })
    }catch(error){
        console.error("Student Put error",error);

        return NextResponse.json({
            success : false,
            message : "Student is not update",
        },{status : 500})
    }
}

export async function DELETE(request : Request , context : {params : Promise<{studentId : string}>}){
   try{
    await dbConnect();

    const {studentId} = await context.params;
 
    const session = await getServerSession(authOptions);
    if(!session?.user?.id){
        return NextResponse.json({
            success : false,
            message : "Unauthorized" ,
        },{status : 401})
    }

    const library = await LibraryModel.findOne({
        ownerId : session.user.id,
    });
    if(!library){
        return NextResponse.json({
            success : false,
            message : "Libary is found",
        },{status : 404})
    }

    const deleteStudent = await StudentModel.findOneAndDelete({
        _id : studentId,
        libraryId : library._id
    });
    if(!deleteStudent){
        return NextResponse.json({
            success : false,
            message : "Student not found"
        },{status : 404})
    }
    return NextResponse.json({
        success : true,
        message : "Student deleted successfully"
    });
   }catch(error){
    console.error("Student Delete error",error);

    return NextResponse.json({
        success : false,
        message : "Student is not Deleted",
    },{status : 500})
   }
}
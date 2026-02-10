// /app/api/students/route.js

import { connectDB } from "@/lib/db";
import Student from "@/lib/models/Student";

// GET all students
export async function GET() {
  try {
    await connectDB();

    const students = await Student.find({}).lean(); // returns plain JS objects
    return new Response(JSON.stringify(students), { status: 200 });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ message: "Failed to fetch students" }), { status: 500 });
  }
}

// POST a new student
export async function POST(req) {
  try {
    await connectDB();

    const { name, age, major } = await req.json();

    if (!name || !age || !major) {
      return new Response(JSON.stringify({ message: "Missing fields" }), { status: 400 });
    }

    const newStudent = await Student.create({ name, age, major });
    return new Response(JSON.stringify(newStudent), { status: 201 });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ message: "Failed to create student" }), { status: 500 });
  }
}

// PATCH endpoint for updating a student
export async function PATCH(req) {
  try {
    await connectDB();

    const { id, name, age, major } = await req.json();

    if (!id) {
      return new Response(JSON.stringify({ message: "Student ID is required" }), { status: 400 });
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      id,
      { name, age, major },
      { new: true, runValidators: true }
    );

    if (!updatedStudent) {
      return new Response(JSON.stringify({ message: "Student not found" }), { status: 404 });
    }

    return new Response(JSON.stringify(updatedStudent), { status: 200 });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ message: "Failed to update student" }), { status: 500 });
  }
}

// DELETE endpoint for removing a student (Option A: query string)
export async function DELETE(req) {
  try {
    await connectDB();

    const url = new URL(req.url);
    const id = url.searchParams.get("id");

    if (!id) {
      return new Response(JSON.stringify({ message: "Student ID is required" }), { status: 400 });
    }

    const deletedStudent = await Student.findByIdAndDelete(id);

    if (!deletedStudent) {
      return new Response(JSON.stringify({ message: "Student not found" }), { status: 404 });
    }

    return new Response(JSON.stringify({ message: "Student deleted", student: deletedStudent }), { status: 200 });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ message: "Failed to delete student" }), { status: 500 });
  }
}

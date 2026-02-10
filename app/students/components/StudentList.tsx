"use client";
import { useState } from "react";

type Student = {
  id: number;
  name: string;
  age: number;
  major: string;
};

interface StudentListProps {
  students: Student[];
  refreshStudents: () => void; // function to reload the student list after updates
}

export default function StudentList({ students, refreshStudents }: StudentListProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editAge, setEditAge] = useState<number | "">("");
  const [editMajor, setEditMajor] = useState("");

  // Start editing a student
  const handleEdit = (student: Student) => {
    setEditingId(student.id);
    setEditName(student.name);
    setEditAge(student.age);
    setEditMajor(student.major);
  };

  // Cancel editing
  const handleCancel = () => {
    setEditingId(null);
    setEditName("");
    setEditAge("");
    setEditMajor("");
  };

  // Save changes via PATCH
  const handleSave = async () => {
    try {
      const response = await fetch("/api/students", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          name: editName,
          age: Number(editAge),
          major: editMajor,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        alert("Error: " + errorData.message);
        return;
      }

      setEditingId(null);
      refreshStudents(); // reload student list after update
    } catch (error) {
      console.error("Update failed:", error);
    }
  };

  // Delete student
  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this student?")) return;

    try {
      const response = await fetch("/api/students", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        alert("Error: " + errorData.message);
        return;
      }

      refreshStudents(); // reload student list after deletion
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  return (
    <ul className="space-y-2">
      {students.map((student) => (
        <li
          key={student.id}
          className="p-2 border rounded shadow-sm hover:bg-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-2"
        >
          {editingId === student.id ? (
            <div className="flex flex-col md:flex-row md:items-center gap-2 w-full">
              <input
                className="border p-1 rounded"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Name"
              />
              <input
                className="border p-1 rounded w-20"
                type="number"
                value={editAge}
                onChange={(e) => setEditAge(Number(e.target.value))}
                placeholder="Age"
              />
              <input
                className="border p-1 rounded"
                value={editMajor}
                onChange={(e) => setEditMajor(e.target.value)}
                placeholder="Major"
              />
              <div className="flex gap-2">
                <button
                  className="bg-green-500 text-white px-3 py-1 rounded"
                  onClick={handleSave}
                >
                  Save
                </button>
                <button
                  className="bg-gray-300 px-3 py-1 rounded"
                  onClick={handleCancel}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col md:flex-row md:items-center md:justify-between w-full gap-2">
              <div>
                <p><strong>Name:</strong> {student.name}</p>
                <p><strong>Age:</strong> {student.age}</p>
                <p><strong>Major:</strong> {student.major}</p>
              </div>
              <div className="flex gap-2">
                <button
                  className="bg-blue-500 text-white px-3 py-1 rounded"
                  onClick={() => handleEdit(student)}
                >
                  Edit
                </button>
                <button
                  className="bg-red-500 text-white px-3 py-1 rounded"
                  onClick={() => handleDelete(student.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          )}
        </li>
      ))}
      {students.length === 0 && (
        <li className="text-center p-2 border rounded">No students found.</li>
      )}
    </ul>
  );
}

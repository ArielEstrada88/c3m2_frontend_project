'use client';

import { useEffect, useState, FormEvent } from 'react';

type Student = {
  _id: string;
  name: string;
  age: number;
  major: string;
};

export default function HomePage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [name, setName] = useState('');
  const [age, setAge] = useState<number | ''>('');
  const [major, setMajor] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editAge, setEditAge] = useState<number | ''>('');
  const [editMajor, setEditMajor] = useState('');

  const fetchStudents = async () => {
    try {
      const res = await fetch('/api/students');
      if (!res.ok) throw new Error('Failed to fetch students');
      const data: Student[] = await res.json();
      setStudents(data);
    } catch (err) {
      console.error('Error fetching students:', err);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleDelete = async (studentId: string) => {
    if (!confirm('Are you sure you want to delete this student?')) return;
    try {
      const res = await fetch(`/api/students?id=${studentId}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to delete');
      fetchStudents();
    } catch (err: unknown) {
      if (err instanceof Error) alert(`Error: ${err.message}`);
      else alert('An unknown error occurred');
    }
  };

  const handleAddStudent = async (e: FormEvent) => {
    e.preventDefault();
    if (!name || !age || !major) {
      alert('Please fill out all fields');
      return;
    }
    try {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, age, major }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to add student');
      setName(''); setAge(''); setMajor('');
      fetchStudents();
    } catch (err: unknown) {
      if (err instanceof Error) alert(`Error: ${err.message}`);
      else alert('An unknown error occurred');
    }
  };

  const startEdit = (student: Student) => {
    setEditingId(student._id);
    setEditName(student.name);
    setEditAge(student.age);
    setEditMajor(student.major);
  };

  const handleEditStudent = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    try {
      const res = await fetch('/api/students', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editingId, name: editName, age: editAge, major: editMajor }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to edit student');
      setEditingId(null);
      fetchStudents();
    } catch (err: unknown) {
      if (err instanceof Error) alert(`Error: ${err.message}`);
      else alert('An unknown error occurred');
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <h1 className="text-4xl font-bold text-center mb-8 text-gray-800 dark:text-gray-100">
        Student Management
      </h1>

      {/* Add Student Form */}
      <form
        onSubmit={handleAddStudent}
        className="bg-white dark:bg-gray-800 p-6 rounded shadow mb-8 space-y-4"
      >
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Add New Student</h2>
        <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-2 sm:space-y-0">
          <input type="text" placeholder="Name" value={name} onChange={e => setName(e.target.value)} className="flex-1 p-2 border rounded" />
          <input type="number" placeholder="Age" value={age} onChange={e => setAge(Number(e.target.value))} className="flex-1 p-2 border rounded" />
          <input type="text" placeholder="Major" value={major} onChange={e => setMajor(e.target.value)} className="flex-1 p-2 border rounded" />
        </div>
        <button type="submit" className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded transition-colors">
          Add Student
        </button>
      </form>

      {/* Student List */}
      <ul className="space-y-4">
        {students.map(student => (
          <li key={student._id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white dark:bg-gray-800 p-4 rounded shadow">
            {editingId === student._id ? (
              // Edit Form
              <form onSubmit={handleEditStudent} className="flex flex-col sm:flex-row sm:space-x-2 space-y-2 sm:space-y-0 flex-1">
                <input type="text" value={editName} onChange={e => setEditName(e.target.value)} className="p-2 border rounded flex-1" />
                <input type="number" value={editAge} onChange={e => setEditAge(Number(e.target.value))} className="p-2 border rounded w-20" />
                <input type="text" value={editMajor} onChange={e => setEditMajor(e.target.value)} className="p-2 border rounded flex-1" />
                <button type="submit" className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded transition-colors">Save</button>
                <button type="button" onClick={() => setEditingId(null)} className="bg-gray-400 hover:bg-gray-500 text-white px-3 py-1 rounded transition-colors">Cancel</button>
              </form>
            ) : (
              // Display student
              <>
                <span className="text-gray-800 dark:text-gray-200 flex-1">
                  {student.name} - {student.age} - {student.major}
                </span>
                <div className="flex space-x-2 mt-2 sm:mt-0">
                  <button onClick={() => startEdit(student)} className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded transition-colors">Edit</button>
                  <button onClick={() => handleDelete(student._id)} className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded transition-colors">Delete</button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

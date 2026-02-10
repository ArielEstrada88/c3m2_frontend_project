'use client';

import { useEffect, useState } from 'react';

// Define a Student type for MongoDB
type Student = {
  _id: string;      // MongoDB document ID
  name: string;
  age: number;
  major: string;
};

export default function HomePage() {
  const [students, setStudents] = useState<Student[]>([]); // Student list
  const [name, setName] = useState('');
  const [age, setAge] = useState<number | ''>('');
  const [major, setMajor] = useState('');

  // Fetch students from backend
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

  // DELETE a student
  const handleDelete = async (studentId: string) => {
    if (!confirm(`Are you sure you want to delete this student?`)) return;

    try {
      const res = await fetch(`/api/students?id=${studentId}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to delete');
      alert(data.message);
      fetchStudents();
    } catch (err: unknown) {
      if (err instanceof Error) alert(`Error: ${err.message}`);
      else alert('An unknown error occurred');
    }
  };

  // POST a new student
  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !age || !major) {
      alert('All fields are required');
      return;
    }

    try {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, age: Number(age), major }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'Failed to add student');

      alert('Student added successfully!');

      // Clear form
      setName('');
      setAge('');
      setMajor('');

      // Refresh student list
      fetchStudents();
    } catch (err: unknown) {
      if (err instanceof Error) alert(`Error: ${err.message}`);
      else alert('An unknown error occurred');
    }
  };

  return (
    <div>
      <h1>Student List</h1>

      {/* Add Student Form */}
      <form onSubmit={handleAddStudent} style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={e => setName(e.target.value)}
          required
        />
        <input
          type="number"
          placeholder="Age"
          value={age}
          onChange={e => setAge(Number(e.target.value))}
          required
        />
        <input
          type="text"
          placeholder="Major"
          value={major}
          onChange={e => setMajor(e.target.value)}
          required
        />
        <button type="submit">Add Student</button>
      </form>

      {/* Student List */}
      <ul>
        {students.map(student => (
          <li key={student._id}>
            {student.name} - {student.age} - {student.major}{' '}
            <button onClick={() => handleDelete(student._id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

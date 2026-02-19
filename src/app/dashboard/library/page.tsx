"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type LibraryType = {
  _id: string;
  name: string;
  address: string;
  phone: string;
};

type StudentType = {
  _id: string;
  name: string;
  address: string;
  phone: string;
  libraryId: string;
};

export default function LibraryPage() {
  const [library, setLibrary] = useState<LibraryType | null>(null);
  const [students, setStudents] = useState<StudentType[]>([]);
  const [loading, setLoading] = useState(true);

  const [creatingStudent, setCreatingStudent] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentType | null>(null);

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");

  // ==============================
  // FETCH LIBRARY
  // ==============================
  const fetchLibrary = async () => {
    const res = await fetch("/api/library");
    const data = await res.json();
    if (data.success) setLibrary(data.data);
  };

  // ==============================
  // FETCH STUDENTS
  // ==============================
  const fetchStudents = async (libraryId: string) => {
    const res = await fetch(`/api/student?libraryId=${libraryId}`);
    const data = await res.json();
    if (data.success) setStudents(data.data || []);
  };

  // ==============================
  // LOAD PAGE
  // ==============================
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await fetchLibrary();
      setLoading(false);
    };
    load();
  }, []);

  useEffect(() => {
    if (library?._id) fetchStudents(library._id);
  }, [library]);

  // ==============================
  // CREATE STUDENT
  // ==============================
  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!library) return;

    const res = await fetch("/api/student", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        address,
        phone,
        libraryId: library._id,
      }),
    });

    const data = await res.json();

    if (data.success) {
      setName("");
      setAddress("");
      setPhone("");
      setCreatingStudent(false);
      fetchStudents(library._id);
    }
  };

  // ==============================
  // UPDATE STUDENT
  // ==============================
  const handleUpdateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    const res = await fetch(`/api/student/${editingStudent._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, address, phone }),
    });

    const data = await res.json();

    if (data.success && library) {
      setEditingStudent(null);
      setName("");
      setAddress("");
      setPhone("");
      fetchStudents(library._id);
    }
  };

  // ==============================
  // DELETE STUDENT
  // ==============================
  const handleDeleteStudent = async (id: string) => {
    if (!confirm("Delete student?")) return;

    await fetch(`/api/student/${id}`, { method: "DELETE" });

    if (library) fetchStudents(library._id);
  };

  if (loading) return <p className="p-6">Loading...</p>;

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">

      {/* ================= LIBRARY INFO ================= */}
      {library && (
        <Card>
          <CardHeader>
            <CardTitle>{library.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{library.address}</p>
            <p>{library.phone}</p>
          </CardContent>
        </Card>
      )}

      {/* ================= STUDENTS ================= */}
      <Card>
        <CardHeader className="flex flex-row justify-between items-center">
          <CardTitle>Students</CardTitle>
          <Button onClick={() => {
            setCreatingStudent(!creatingStudent);
            setEditingStudent(null);
          }}>
            Add Student
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">

          {/* ===== CREATE FORM ===== */}
          {creatingStudent && (
            <form onSubmit={handleCreateStudent} className="space-y-3">
              <Input placeholder="Name" value={name} onChange={(e)=>setName(e.target.value)} required />
              <Input placeholder="Address" value={address} onChange={(e)=>setAddress(e.target.value)} required />
              <Input placeholder="Phone" value={phone} onChange={(e)=>setPhone(e.target.value)} required />
              <Button type="submit">Save</Button>
            </form>
          )}

          {/* ===== EDIT FORM ===== */}
          {editingStudent && (
            <form onSubmit={handleUpdateStudent} className="space-y-3 border p-3 rounded">
              <p className="font-semibold">Edit Student</p>

              <Input value={name} onChange={(e)=>setName(e.target.value)} required />
              <Input value={address} onChange={(e)=>setAddress(e.target.value)} required />
              <Input value={phone} onChange={(e)=>setPhone(e.target.value)} required />

              <div className="flex gap-2">
                <Button type="submit">Update</Button>
                <Button type="button" variant="secondary" onClick={()=>{
                  setEditingStudent(null);
                  setName("");
                  setAddress("");
                  setPhone("");
                }}>
                  Cancel
                </Button>
              </div>
            </form>
          )}

          {/* ===== STUDENT LIST ===== */}
          {students.length === 0 ? (
            <p>No students</p>
          ) : (
            students.map((s)=>(
              <div key={s._id} className="border rounded p-3 flex justify-between">
                <div>
                  <p className="font-semibold">{s.name}</p>
                  <p>{s.address}</p>
                  <p>{s.phone}</p>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    onClick={()=>{
                      setEditingStudent(s);
                      setCreatingStudent(false);
                      setName(s.name);
                      setAddress(s.address);
                      setPhone(s.phone);
                    }}
                  >
                    Edit
                  </Button>

                  <Button
                    variant="destructive"
                    onClick={()=>handleDeleteStudent(s._id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))
          )}

        </CardContent>
      </Card>

    </div>
  );
}

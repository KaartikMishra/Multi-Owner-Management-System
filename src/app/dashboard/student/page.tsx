"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const API = "/api/student";

type Student = {
  _id: string;
  name: string;
  address: string;
  phone: string;
};

export default function StudentPage() {

  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");

  const fetchStudents = async () => {
    const res = await fetch(API, { cache: "no-store" });
    const data = await res.json();
    if (data.success) setStudents(data.data || []);
    setLoading(false);
  };

  useEffect(() => { fetchStudents(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    const method = editingId ? "PUT" : "POST";
    const url = editingId ? `${API}/${editingId}` : API;

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, address, phone }),
    });

    const data = await res.json();

    if (data.success) {
      setName(""); setAddress(""); setPhone("");
      setEditingId(null);
      fetchStudents();
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete?")) return;
    await fetch(`${API}/${id}`, { method: "DELETE" });
    fetchStudents();
  };

  if (loading) return <p className="p-6">Loading...</p>;

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">

      <Card>
        <CardHeader>
          <CardTitle>{editingId ? "Update Student" : "Create Student"}</CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={submit} className="space-y-3">
            <Input placeholder="Name" value={name} onChange={(e)=>setName(e.target.value)} required />
            <Input placeholder="Address" value={address} onChange={(e)=>setAddress(e.target.value)} required />
            <Input placeholder="Phone" value={phone} onChange={(e)=>setPhone(e.target.value)} required />
            <Button type="submit">{editingId ? "Update" : "Create"}</Button>
          </form>
        </CardContent>
      </Card>

      {students.map((s) => (
        <Card key={s._id}>
          <CardContent className="pt-6">
            <p>{s.name}</p>
            <p>{s.address}</p>
            <p>{s.phone}</p>

            <div className="flex gap-2 pt-3">
              <Button onClick={()=>{
                setEditingId(s._id);
                setName(s.name);
                setAddress(s.address);
                setPhone(s.phone);
              }}>
                Edit
              </Button>

              <Button variant="destructive" onClick={()=>remove(s._id)}>
                Delete
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}

    </div>
  );
}

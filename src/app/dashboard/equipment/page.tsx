"use client";

import { useEffect, useState } from "react";
import axios, { AxiosError } from "axios";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Equipment {
  _id: string;
  name: string;
  quantity: number;
  condition?: string;
  imageUrl?: string;
}

export default function EquipmentPage() {
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [condition, setCondition] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  // Fetch equipment
  const fetchEquipment = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/equipment");
      setEquipment(res.data.data || []);
    } catch (error) {
      toast.error("Failed to load equipment");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEquipment();
  }, []);

  // Convert file to Base64
  const toBase64 = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });

  // Add equipment
  const createEquipment = async () => {
    if (!name || !quantity) {
      toast.error("Name & quantity required");
      return;
    }

    try {
      setLoading(true);

      let imageBase64: string | undefined;
      if (imageFile) imageBase64 = await toBase64(imageFile);

      await axios.post("/api/equipment", {
        name,
        quantity: Number(quantity),
        condition,
        imageFile: imageBase64,
      });

      toast.success("Equipment added");
      setName("");
      setQuantity("");
      setCondition("");
      setImageFile(null);
      fetchEquipment();
    } catch (error) {
      const err = error as AxiosError<any>;
      toast.error(err.response?.data?.message || "Failed to add equipment");
    } finally {
      setLoading(false);
    }
  };

  // Delete equipment
  const deleteEquipment = async (id: string) => {
    if (!confirm("Are you sure to delete this equipment?")) return;
    try {
      await axios.delete(`/api/equipment/${id}`);
      toast.success("Equipment deleted");
      fetchEquipment();
    } catch (error) {
      toast.error("Failed to delete equipment");
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Gym Equipment</h1>

      {/* Add Equipment */}
      <Card>
        <CardHeader>
          <CardTitle>Add Equipment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input placeholder="Equipment name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input placeholder="Quantity" type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
          <Input placeholder="Condition (New / good / average / poor)" value={condition} onChange={(e) => setCondition(e.target.value)} />
          <Input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />

          <Button onClick={createEquipment} disabled={loading}>
            {loading ? "Please wait..." : "Add Equipment"}
          </Button>
        </CardContent>
      </Card>

      {/* Equipment List */}
      <Card>
        <CardHeader>
          <CardTitle>Equipment List</CardTitle>
        </CardHeader>
        <CardContent>
          {equipment.length === 0 ? (
            <p className="text-gray-500">No equipment found</p>
          ) : (
            <div className="space-y-3">
              {equipment.map((item) => (
                <div key={item._id} className="flex justify-between items-center border rounded-lg p-3">
                  <div className="flex items-center gap-3">
                    {item.imageUrl && <img src={item.imageUrl} className="w-16 h-16 object-cover rounded" />}
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-gray-500">
                        Qty: {item.quantity}
                        {item.condition && ` • ${item.condition}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => (window.location.href = `/dashboard/equipment/${item._id}`)}>
                      Edit
                    </Button>
                    <Button variant="destructive" onClick={() => deleteEquipment(item._id)}>
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

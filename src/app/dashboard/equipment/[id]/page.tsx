"use client";

import { useEffect, useState } from "react";
import axios, { AxiosError } from "axios";
import { useParams, useRouter } from "next/navigation";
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

export default function EquipmentEditPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id;

  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [condition, setCondition] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  // Fetch single equipment
  const fetchEquipment = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/equipment");
      const item = res.data.data.find((eq: Equipment) => eq._id === id);
      if (!item) throw new Error("Equipment not found");

      setEquipment(item);
      setName(item.name);
      setQuantity(String(item.quantity));
      setCondition(item.condition || "");
    } catch (error) {
      toast.error("Failed to load equipment");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEquipment();
  }, [id]);

  // Convert file to Base64
  const toBase64 = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });

  // Update equipment
  const updateEquipment = async () => {
    if (!name || !quantity) {
      toast.error("Name & quantity required");
      return;
    }

    try {
      setLoading(true);

      let imageBase64: string | undefined;
      if (imageFile) imageBase64 = await toBase64(imageFile);

      await axios.put(`/api/equipment/${id}`, {
        name,
        quantity: Number(quantity),
        condition,
        imageFile: imageBase64,
      });

      toast.success("Equipment updated");
      router.push("/dashboard/equipment");
    } catch (error) {
      const err = error as AxiosError<any>;
      toast.error(err.response?.data?.message || "Failed to update equipment");
    } finally {
      setLoading(false);
    }
  };

  if (!equipment) return <p>Loading...</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Edit Equipment</h1>

      <Card>
        <CardHeader>
          <CardTitle>Edit Equipment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input placeholder="Equipment name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input placeholder="Quantity" type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
          <Input placeholder="Condition (New / good / average / poor)" value={condition} onChange={(e) => setCondition(e.target.value)} />
          <Input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />

          {equipment.imageUrl && <img src={equipment.imageUrl} className="w-32 h-32 object-cover rounded" />}

          <Button onClick={updateEquipment} disabled={loading}>
            {loading ? "Please wait..." : "Update Equipment"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
 
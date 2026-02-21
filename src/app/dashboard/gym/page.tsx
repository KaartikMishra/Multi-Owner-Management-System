"use client";

import { useEffect, useState } from "react";
import axios, { AxiosError } from "axios";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiResponse } from "@/types/ApiResponse";

type Gym = {
  _id: string;
  gymname: string;
  address?: string;
  phone?: string;
};

interface Member {
  _id: string;
  name: string;
  phone: string;
  plan: string;
}

interface EquipmentItem {
  _id: string;
  name: string;
  quantity: number;
  condition?: string;
  imageUrl?: string;
}

const GymPage = () => {
  const [gym, setGym] = useState<Gym | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [gymname, setGymname] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");

  // ====== MEMBERS STATE ======
  const [members, setMembers] = useState<Member[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [memberName, setMemberName] = useState("");
  const [memberPhone, setMemberPhone] = useState("");
  const [memberPlan, setMemberPlan] = useState("");

  // ====== EQUIPMENT STATE ======
  const [equipment, setEquipment] = useState<EquipmentItem[]>([]);
  const [loadingEquipment, setLoadingEquipment] = useState(false);
  const [eqName, setEqName] = useState("");
  const [eqQuantity, setEqQuantity] = useState("");
  const [eqCondition, setEqCondition] = useState("");
  const [eqImageFile, setEqImageFile] = useState<File | null>(null);


  useEffect(() => {
    const fetchGym = async () => {
      try {
        const response = await axios.get<ApiResponse & { data: Gym | null }>(
          "/api/gym"
        );
        setGym(response.data.data || null);
      } catch (error) {
        const axiosError = error as AxiosError<ApiResponse>;
        toast.error(
          axiosError.response?.data.message || "Failed to load gym"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchGym();
  }, []);


  const handleCreateGym = async () => {
    if (!gymname.trim()) {
      toast.error("Gym name is required");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await axios.post<ApiResponse & { gym: Gym }>(
        "/api/gym",
        { gymname, address, phone }
      );

      toast.success(response.data.message || "Gym created successfully");
      setGym(response.data.gym);
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
      toast.error(
        axiosError.response?.data.message || "Failed to create gym"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // ==============================
  // FETCH MEMBERS & EQUIPMENT
  // ==============================
  const fetchMembers = async () => {
    try {
      setLoadingMembers(true);
      const res = await axios.get("/api/gym-member");
      setMembers(res.data.data || []);
    } catch (error) {
      toast.error("Failed to load members");
    } finally {
      setLoadingMembers(false);
    }
  };

  const fetchEquipment = async () => {
    try {
      setLoadingEquipment(true);
      const res = await axios.get("/api/equipment");
      setEquipment(res.data.data || []);
    } catch (error) {
      toast.error("Failed to load equipment");
    } finally {
      setLoadingEquipment(false);
    }
  };

  useEffect(() => {
    if (gym?._id) {
      fetchMembers();
      fetchEquipment();
    }
  }, [gym]);

  // ==============================
  // MEMBERS CREATE
  // ==============================
  const createMember = async () => {
    if (!memberName || !memberPhone || !memberPlan) {
      toast.error("All fields required");
      return;
    }

    try {
      setLoadingMembers(true);
      await axios.post("/api/gym-member", {
        name: memberName,
        phone: memberPhone,
        plan: memberPlan,
      });

      toast.success("Member added");
      setMemberName("");
      setMemberPhone("");
      setMemberPlan("");
      fetchMembers();
    } catch (error) {
      const err = error as AxiosError<any>;
      toast.error(err.response?.data?.message || "Failed to add member");
    } finally {
      setLoadingMembers(false);
    }
  };

  // ==============================
  // EQUIPMENT CREATE & DELETE
  // ==============================
  const toBase64 = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });

  const createEquipment = async () => {
    if (!eqName || !eqQuantity) {
      toast.error("Name & quantity required");
      return;
    }

    try {
      setLoadingEquipment(true);

      let imageBase64: string | undefined;
      if (eqImageFile) imageBase64 = await toBase64(eqImageFile);

      await axios.post("/api/equipment", {
        name: eqName,
        quantity: Number(eqQuantity),
        condition: eqCondition,
        imageFile: imageBase64,
      });

      toast.success("Equipment added");
      setEqName("");
      setEqQuantity("");
      setEqCondition("");
      setEqImageFile(null);
      fetchEquipment();
    } catch (error) {
      const err = error as AxiosError<any>;
      toast.error(err.response?.data?.message || "Failed to add equipment");
    } finally {
      setLoadingEquipment(false);
    }
  };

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


  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-gray-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Gym Management
        </h1>
        <p className="text-sm text-gray-500">
          Create and manage your gym details
        </p>
      </div>

      {/* If Gym Exists */}
      {gym ? (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Your Gym</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p>
                <span className="font-medium">Name:</span> {gym.gymname}
              </p>
              {gym.address && (
                <p>
                  <span className="font-medium">Address:</span> {gym.address}
                </p>
              )}
              {gym.phone && (
                <p>
                  <span className="font-medium">Phone:</span> {gym.phone}
                </p>
              )}
              <p className="text-sm text-green-600 font-medium">
                Gym is active ✅
              </p>
            </CardContent>
          </Card>

          {/* ================= MEMBERS ================= */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Add Member</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="Member name"
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                />
                <Input
                  placeholder="Phone number"
                  value={memberPhone}
                  onChange={(e) => setMemberPhone(e.target.value)}
                />
                <Input
                  placeholder="Plan (Monthly / Yearly)"
                  value={memberPlan}
                  onChange={(e) => setMemberPlan(e.target.value)}
                />

                <Button onClick={createMember} disabled={loadingMembers}>
                  {loadingMembers ? "Please wait..." : "Add Member"}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Members List</CardTitle>
              </CardHeader>
              <CardContent>
                {members.length === 0 ? (
                  <p className="text-gray-500">No members found</p>
                ) : (
                  <div className="space-y-3">
                    {members.map((member) => (
                      <div
                        key={member._id}
                        className="flex justify-between items-center border rounded-lg p-3"
                      >
                        <div>
                          <p className="font-medium">{member.name}</p>
                          <p className="text-sm text-gray-500">
                            {member.phone} • {member.plan}
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          onClick={() =>
                            (window.location.href = `/dashboard/members/${member._id}`)
                          }
                        >
                          Edit
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* ================= EQUIPMENT ================= */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Add Equipment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input placeholder="Equipment name" value={eqName} onChange={(e) => setEqName(e.target.value)} />
                <Input placeholder="Quantity" type="number" value={eqQuantity} onChange={(e) => setEqQuantity(e.target.value)} />
                <Input placeholder="Condition (New / good / average / poor)" value={eqCondition} onChange={(e) => setEqCondition(e.target.value)} />
                <Input type="file" accept="image/*" onChange={(e) => setEqImageFile(e.target.files?.[0] || null)} />

                <Button onClick={createEquipment} disabled={loadingEquipment}>
                  {loadingEquipment ? "Please wait..." : "Add Equipment"}
                </Button>
              </CardContent>
            </Card>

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
        </div>
      ) : (
        /* Create Gym */
        <Card className="max-w-xl">
          <CardHeader>
            <CardTitle>Create Gym</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="Gym Name"
              value={gymname}
              onChange={(e) => setGymname(e.target.value)}
            />

            <Input
              placeholder="Address (optional)"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />

            <Input
              placeholder="Phone (optional)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />

            <Button
              onClick={handleCreateGym}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Gym"
              )}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default GymPage;

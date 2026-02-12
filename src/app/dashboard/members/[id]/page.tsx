"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios, { AxiosError } from "axios";
import { toast } from "sonner";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Member {
  _id: string;
  name: string;
  phone: string;
  plan: string;
}

export default function EditMemberPage() {
  const params = useParams();
  const router = useRouter();
  const memberId = params.id as string;

  const [member, setMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [plan, setPlan] = useState("");

  // 🔹 Fetch single member
  useEffect(() => {
    const fetchMember = async () => {
      try {
        setLoading(true);
        const res = await axios.get("/api/gym-member");
        const found = res.data.data?.find(
          (m: Member) => m._id === memberId
        );

        if (!found) {
          toast.error("Member not found");
          router.push("/dashboard/members");
          return;
        }

        setMember(found);
        setName(found.name);
        setPhone(found.phone);
        setPlan(found.plan);
      } catch (error) {
        toast.error("Failed to load member");
      } finally {
        setLoading(false);
      }
    };

    fetchMember();
  }, [memberId, router]);

  // 🔹 Update member
  const updateMember = async () => {
    if (!name || !phone || !plan) {
      toast.error("All fields required");
      return;
    }

    try {
      setLoading(true);
      await axios.put(`/api/gym-member/${memberId}`, {
        name,
        phone,
        plan,
      });

      toast.success("Member updated successfully");
      router.push("/dashboard/members");
    } catch (error) {
      const err = error as AxiosError<any>;
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Delete member
  const deleteMember = async () => {
    if (!confirm("Are you sure you want to delete this member?")) return;

    try {
      setLoading(true);
      await axios.delete(`/api/gym-member/${memberId}`);

      toast.success("Member deleted");
      router.push("/dashboard/members");
    } catch (error) {
      toast.error("Failed to delete member");
    } finally {
      setLoading(false);
    }
  };

  if (!member) {
    return <p className="text-gray-500">Loading member...</p>;
  }

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-bold">Edit Member</h1>

      <Card>
        <CardHeader>
          <CardTitle>Member Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="Member name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            placeholder="Phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <Input
            placeholder="Plan (Monthly / Yearly)"
            value={plan}
            onChange={(e) => setPlan(e.target.value)}
          />

          <div className="flex gap-3">
            <Button onClick={updateMember} disabled={loading}>
              {loading ? "Updating..." : "Update Member"}
            </Button>

            <Button
              variant="destructive"
              onClick={deleteMember}
              disabled={loading}
            >
              Delete
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

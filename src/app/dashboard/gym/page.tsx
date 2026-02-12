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

const GymPage = () => {
  const [gym, setGym] = useState<Gym | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [gymname, setGymname] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");

  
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

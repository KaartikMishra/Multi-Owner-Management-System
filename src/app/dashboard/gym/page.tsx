"use client";

import { useEffect, useState } from "react";
import axios, { AxiosError } from "axios";
import { toast } from "sonner";
import { Loader2, Plus, Pencil, Trash2, Users, Package, Settings, Search, Edit3, Dumbbell } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ApiResponse } from "@/types/ApiResponse";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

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
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [memberName, setMemberName] = useState("");
  const [memberPhone, setMemberPhone] = useState("");
  const [memberPlan, setMemberPlan] = useState("");
  const [memberSearch, setMemberSearch] = useState("");

  // ====== EQUIPMENT STATE ======
  const [equipment, setEquipment] = useState<EquipmentItem[]>([]);
  const [loadingEquipment, setLoadingEquipment] = useState(false);
  const [eqModalOpen, setEqModalOpen] = useState(false);
  const [eqName, setEqName] = useState("");
  const [eqQuantity, setEqQuantity] = useState("");
  const [eqCondition, setEqCondition] = useState("New");
  const [eqImageFile, setEqImageFile] = useState<File | null>(null);
  const [eqSearch, setEqSearch] = useState("");

  useEffect(() => {
    const fetchGym = async () => {
      try {
        const response = await axios.get<ApiResponse & { data: Gym | null }>("/api/gym");
        setGym(response.data.data || null);
      } catch (error) {
        toast.error("Failed to load gym");
      } finally {
        setLoading(false);
      }
    };
    fetchGym();
  }, []);

  const handleCreateGym = async () => {
    if (!gymname.trim()) return toast.error("Gym name is required");
    setIsSubmitting(true);
    try {
      const response = await axios.post<ApiResponse & { gym: Gym }>("/api/gym", { gymname, address, phone });
      toast.success("Gym created successfully");
      setGym(response.data.gym);
    } catch (error) {
      toast.error("Failed to create gym");
    } finally {
      setIsSubmitting(false);
    }
  };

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

  const createMember = async () => {
    if (!memberName || !memberPhone || !memberPlan) return toast.error("All fields required");
    try {
      setIsSubmitting(true);
      await axios.post("/api/gym-member", { name: memberName, phone: memberPhone, plan: memberPlan });
      toast.success("Member added");
      setMemberModalOpen(false);
      setMemberName(""); setMemberPhone(""); setMemberPlan("");
      fetchMembers();
    } catch (error) {
      toast.error("Failed to add member");
    } finally {
      setIsSubmitting(false);
    }
  };

  const toBase64 = (file: File) => new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });

  const createEquipment = async () => {
    if (!eqName || !eqQuantity) return toast.error("Name & quantity required");
    try {
      setIsSubmitting(true);
      let imageBase64: string | undefined;
      if (eqImageFile) imageBase64 = await toBase64(eqImageFile);

      await axios.post("/api/equipment", {
        name: eqName, quantity: Number(eqQuantity), condition: eqCondition, imageFile: imageBase64,
      });

      toast.success("Equipment added");
      setEqModalOpen(false);
      setEqName(""); setEqQuantity(""); setEqCondition("New"); setEqImageFile(null);
      fetchEquipment();
    } catch (error) {
      toast.error("Failed to add equipment");
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteEquipment = async (id: string, closeDialog: () => void) => {
    try {
      await axios.delete(`/api/equipment/${id}`);
      toast.success("Equipment deleted");
      closeDialog();
      fetchEquipment();
    } catch (error) {
      toast.error("Failed to delete equipment");
    }
  };

  // Filtering
  const filteredMembers = members.filter(m => m.name.toLowerCase().includes(memberSearch.toLowerCase()));
  const filteredEquipment = equipment.filter(e => e.name.toLowerCase().includes(eqSearch.toLowerCase()));

  if (loading) {
    return (
      <div className="space-y-6 animate-in fade-in">
        <Skeleton className="h-10 w-64 mb-2" />
        <Skeleton className="h-5 w-96" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mt-8">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">

      {/* ================= HEADER ================= */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Gym Management</h1>
          <p className="text-slate-500 mt-1">Manage memberships, inventory, and operations for your fitness centers.</p>
        </div>
        {gym && (
          <Badge variant="success" className="w-max shadow-sm">
            System Online
          </Badge>
        )}
      </div>

      {gym ? (
        <div className="space-y-8">

          {/* ================= TOP STATS ROW ================= */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">

            <Card className="border-none shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-slate-500">Gym Profile</CardTitle>
                <div className="p-2 bg-blue-50 rounded-md"><Settings className="h-4 w-4 text-blue-600" /></div>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold text-slate-900 truncate">{gym.gymname}</div>
                <p className="text-xs text-slate-500 mt-1 truncate">{gym.phone || "No phone configured"}</p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-slate-500">Active Members</CardTitle>
                <div className="p-2 bg-indigo-50 rounded-md"><Users className="h-4 w-4 text-indigo-600" /></div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">{members.length}</div>
                <p className="text-xs text-slate-500 mt-1">Total user enrollments</p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-slate-500">Equipment Count</CardTitle>
                <div className="p-2 bg-orange-50 rounded-md"><Package className="h-4 w-4 text-orange-600" /></div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">{equipment.reduce((acc, curr) => acc + curr.quantity, 0)}</div>
                <p className="text-xs text-slate-500 mt-1">Across {equipment.length} categories</p>
              </CardContent>
            </Card>

          </div>

          <div className="w-full h-px bg-slate-200" />

          {/* ================= CONTENT GRIDS ================= */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">

            {/* ====== MEMBERS TABLE ====== */}
            <Card className="shadow-sm border-slate-200">
              <CardHeader className="flex flex-row items-center justify-between bg-slate-50/50 border-b pb-4 rounded-t-xl">
                <div>
                  <CardTitle className="text-lg">Members Directory</CardTitle>
                  <CardDescription>Manage active gym subscribers</CardDescription>
                </div>
                <Dialog open={memberModalOpen} onOpenChange={setMemberModalOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 shadow-sm"><Plus className="w-4 h-4 mr-1.5" /> Add Member</Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Register New Member</DialogTitle>
                      <DialogDescription>Enter the member's details and subscription plan to enroll them quickly.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <Input placeholder="Full Name" value={memberName} onChange={(e) => setMemberName(e.target.value)} />
                      <Input placeholder="Phone Number" value={memberPhone} onChange={(e) => setMemberPhone(e.target.value)} />
                      <Input placeholder="Membership Plan (e.g., Monthly/Annual)" value={memberPlan} onChange={(e) => setMemberPlan(e.target.value)} />
                    </div>
                    <DialogFooter>
                      <Button onClick={createMember} disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : "Complete Registration"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent className="p-0">
                <div className="p-4 border-b">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input placeholder="Search members..." className="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-indigo-500" value={memberSearch} onChange={e => setMemberSearch(e.target.value)} />
                  </div>
                </div>
                {loadingMembers ? (
                  <div className="p-6 space-y-3">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                ) : filteredMembers.length === 0 ? (
                  <div className="flex flex-col items-center justify-center p-12 text-center">
                    <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center mb-4"><Users className="h-6 w-6 text-slate-400" /></div>
                    <p className="text-base font-medium text-slate-900 mb-1">No members found</p>
                    <p className="text-sm text-slate-500">Get started by registering a new gym member.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
                    {filteredMembers.map((member) => (
                      <div key={member._id} className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors group">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold uppercase">
                            {member.name.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{member.name}</p>
                            <p className="text-xs text-slate-500">{member.phone}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <Badge variant="secondary" className="bg-slate-100 text-slate-700">{member.plan}</Badge>
                          <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => (window.location.href = `/dashboard/members/${member._id}`)}>
                            <Edit3 className="h-4 w-4 text-slate-500" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* ====== EQUIPMENT TABLE ====== */}
            <Card className="shadow-sm border-slate-200">
              <CardHeader className="flex flex-row items-center justify-between bg-slate-50/50 border-b pb-4 rounded-t-xl">
                <div>
                  <CardTitle className="text-lg">Equipment Inventory</CardTitle>
                  <CardDescription>Track machines and free weights</CardDescription>
                </div>
                <Dialog open={eqModalOpen} onOpenChange={setEqModalOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="bg-orange-600 hover:bg-orange-700 shadow-sm"><Plus className="w-4 h-4 mr-1.5" /> Log Asset</Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Add Equipment Item</DialogTitle>
                      <DialogDescription>Register a new piece of hardware into your inventory log.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <Input placeholder="Equipment Name (e.g., Treadmill)" value={eqName} onChange={(e) => setEqName(e.target.value)} />
                      <Input placeholder="Total Quantity" type="number" value={eqQuantity} onChange={(e) => setEqQuantity(e.target.value)} />
                      <select
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        value={eqCondition}
                        onChange={(e) => setEqCondition(e.target.value)}
                      >
                        <option value="New">Condition: New</option>
                        <option value="Good">Condition: Good</option>
                        <option value="Average">Condition: Average</option>
                        <option value="Poor">Condition: Poor requiring service</option>
                      </select>
                      <Input type="file" accept="image/*" onChange={(e) => setEqImageFile(e.target.files?.[0] || null)} />
                    </div>
                    <DialogFooter>
                      <Button onClick={createEquipment} disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : "Log Asset"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent className="p-0">
                <div className="p-4 border-b">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input placeholder="Search inventory..." className="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-orange-500" value={eqSearch} onChange={e => setEqSearch(e.target.value)} />
                  </div>
                </div>
                {loadingEquipment ? (
                  <div className="p-6 space-y-3">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                  </div>
                ) : filteredEquipment.length === 0 ? (
                  <div className="flex flex-col items-center justify-center p-12 text-center">
                    <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center mb-4"><Package className="h-6 w-6 text-slate-400" /></div>
                    <p className="text-base font-medium text-slate-900 mb-1">Inventory is empty</p>
                    <p className="text-sm text-slate-500">Log your first physical asset to begin tracking.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
                    {filteredEquipment.map((item) => (
                      <div key={item._id} className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors group">
                        <div className="flex items-center gap-4">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} className="h-12 w-12 rounded-md object-cover border shadow-sm" alt="Asset" />
                          ) : (
                            <div className="h-12 w-12 rounded-md bg-slate-100 border text-slate-400 flex items-center justify-center"><Package className="h-6 w-6" /></div>
                          )}
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{item.name}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="ghost" className="text-[10px] px-1.5 py-0 h-4">Qty: {item.quantity}</Badge>
                              {item.condition && (
                                <Badge variant={item.condition === 'New' || item.condition === 'Good' ? 'success' : 'warning'} className="text-[10px] px-1.5 py-0 h-4">
                                  {item.condition}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button variant="ghost" size="icon" onClick={() => (window.location.href = `/dashboard/equipment/${item._id}`)}>
                            <Edit3 className="h-4 w-4 text-slate-500" />
                          </Button>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="hover:bg-red-50 hover:text-red-600">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[400px]">
                              <DialogHeader>
                                <DialogTitle>Confirm Deletion</DialogTitle>
                                <DialogDescription>Are you sure you want to permanently delete {item.name}? This action cannot be undone.</DialogDescription>
                              </DialogHeader>
                              <DialogFooter className="mt-4">
                                <DialogTrigger asChild>
                                  <Button variant="outline">Cancel</Button>
                                </DialogTrigger>
                                <DialogTrigger asChild>
                                  <Button variant="destructive" onClick={() => deleteEquipment(item._id, () => { })}>Yes, Delete</Button>
                                </DialogTrigger>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>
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
        /* Create Gym Focus Flow */
        <div className="flex items-center justify-center mt-12">
          <Card className="w-full max-w-lg shadow-xl border-slate-200">
            <CardHeader className="text-center space-y-2 pb-6 border-b">
              <div className="mx-auto bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mb-4 shadow-sm">
                <Dumbbell className="h-8 w-8 text-indigo-600" />
              </div>
              <CardTitle className="text-2xl">Initialize Gym Instance</CardTitle>
              <CardDescription>Setup your core gym details to unlock dashboard functionalities.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Gym Name <span className="text-red-500">*</span></label>
                <Input placeholder="e.g. Iron Forge Elite" value={gymname} onChange={(e) => setGymname(e.target.value)} className="bg-slate-50" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Address Location</label>
                <Input placeholder="Local address" value={address} onChange={(e) => setAddress(e.target.value)} className="bg-slate-50" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Contact Number</label>
                <Input placeholder="Support phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="bg-slate-50" />
              </div>
              <Button className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 text-base shadow-md mt-4" onClick={handleCreateGym} disabled={isSubmitting}>
                {isSubmitting ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing...</> : "Deploy Gym Dashboard"}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default GymPage;

"use client";

import { useEffect, useState } from "react";
import axios, { AxiosError } from "axios";
import { toast } from "sonner";
import { Loader2, Plus, Pencil, Trash2, GraduationCap, Users, CalendarDays, Receipt, BookOpen, Settings, Search, Edit3, CheckCircle2 } from "lucide-react";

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
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

// ==========================================
// INTERFACES
// ==========================================
type Institute = { _id: string; name: string; address?: string; phone?: string; };
interface Student { _id: string; name: string; phone: string; course: string; batchId?: { _id: string; name: string }; }
interface Teacher { _id: string; name: string; phone: string; subjects: string[]; salary?: number; }
interface Batch { _id: string; name: string; subject: string; timing: string; teacherId?: { _id: string; name: string }; }
interface Fee { _id: string; studentId: { _id: string; name: string; course: string }; totalFee: number; paidAmount: number; status: "paid" | "partial" | "pending"; }
interface Attendance { _id: string; studentId: { _id: string; name: string; course: string }; date: string; status: "present" | "absent" | "late"; }

export default function InstitutePage() {
    // 1. Core Profile
    const [institute, setInstitute] = useState<Institute | null>(null);
    const [loading, setLoading] = useState(true);

    const [instName, setInstName] = useState("");
    const [instAddress, setInstAddress] = useState("");
    const [instPhone, setInstPhone] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // 2. Data Stores
    const [students, setStudents] = useState<Student[]>([]);
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [batches, setBatches] = useState<Batch[]>([]);
    const [fees, setFees] = useState<Fee[]>([]);
    const [attendance, setAttendance] = useState<Attendance[]>([]);

    // Search States
    const [stuSearch, setStuSearch] = useState("");
    const [teachSearch, setTeachSearch] = useState("");
    const [batchSearch, setBatchSearch] = useState("");
    const [feeSearch, setFeeSearch] = useState("");

    // 3. Modals & Forms
    const [teachModalOpen, setTeachModalOpen] = useState(false);
    const [teachForm, setTeachForm] = useState({ name: "", phone: "", subjects: "", salary: "" });

    const [batchModalOpen, setBatchModalOpen] = useState(false);
    const [batchForm, setBatchForm] = useState({ name: "", subject: "", timing: "", teacherId: "" });

    const [stuModalOpen, setStuModalOpen] = useState(false);
    const [stuForm, setStuForm] = useState({ name: "", phone: "", course: "", batchId: "" });

    const [feeModalOpen, setFeeModalOpen] = useState(false);
    const [feeForm, setFeeForm] = useState({ studentId: "", totalFee: "", paidAmount: "" });

    const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);

    // ==========================================
    // FETCHERS
    // ==========================================
    const fetchInstitute = async () => {
        try {
            const { data } = await axios.get("/api/institute");
            setInstitute(data.data || null);
        } catch { toast.error("Institute load error"); } finally { setLoading(false); }
    };

    const fetchAllData = async (instId: string) => {
        try {
            const [stData, tcData, btData, feData, atData] = await Promise.all([
                axios.get(`/api/institute-student?instituteId=${instId}`),
                axios.get(`/api/institute-teacher?instituteId=${instId}`),
                axios.get(`/api/institute-batch?instituteId=${instId}`),
                axios.get(`/api/institute-fee?instituteId=${instId}`),
                axios.get(`/api/institute-attendance?instituteId=${instId}&date=${attendanceDate}`),
            ]);
            setStudents(stData.data.data || []);
            setTeachers(tcData.data.data || []);
            setBatches(btData.data.data || []);
            setFees(feData.data.data || []);
            setAttendance(atData.data.data || []);
        } catch { toast.error("Error loading institute data"); }
    };

    useEffect(() => { fetchInstitute(); }, []);
    useEffect(() => { if (institute?._id) fetchAllData(institute._id); }, [institute, attendanceDate]);

    // ==========================================
    // INSTITUTE CREATION
    // ==========================================
    const handleCreateInstitute = async () => {
        if (!instName.trim()) return toast.error("Institute name required");
        setIsSubmitting(true);
        try {
            const { data } = await axios.post("/api/institute", { name: instName, address: instAddress, phone: instPhone });
            toast.success("Institute profile deployed!");
            setInstitute(data.data);
        } catch (err: any) { toast.error(err.response?.data?.message || "Deployment failed"); } finally { setIsSubmitting(false); }
    };

    // Filtered Logs
    const filteredTeachers = teachers.filter(t => t.name.toLowerCase().includes(teachSearch.toLowerCase()));
    const filteredBatches = batches.filter(b => b.name.toLowerCase().includes(batchSearch.toLowerCase()));
    const filteredStudents = students.filter(s => s.name.toLowerCase().includes(stuSearch.toLowerCase()));
    const filteredFees = fees.filter(f => f.studentId?.name.toLowerCase().includes(feeSearch.toLowerCase()));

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
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">

            {/* ================= HEADER ================= */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Coaching Institute</h1>
                    <p className="text-slate-500 mt-1">Manage enrollments, faculty, batches, and fee collection seamlessly.</p>
                </div>
                {institute && <Badge variant="success" className="w-max shadow-sm">System Online</Badge>}
            </div>

            {institute ? (
                <div className="space-y-8">

                    {/* ================= TOP STATS ROW ================= */}
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                        <Card className="border-none shadow-sm bg-white">
                            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                                <CardTitle className="text-sm font-medium text-slate-500">Institute Profile</CardTitle>
                                <div className="p-2 bg-blue-50 rounded-md"><Settings className="h-4 w-4 text-blue-600" /></div>
                            </CardHeader>
                            <CardContent>
                                <div className="text-xl font-bold text-slate-900 truncate">{institute.name}</div>
                                <p className="text-xs text-slate-500 mt-1 truncate">{institute.phone || "No phone configured"}</p>
                            </CardContent>
                        </Card>

                        <Card className="border-none shadow-sm bg-white">
                            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                                <CardTitle className="text-sm font-medium text-slate-500">Enrolled Students</CardTitle>
                                <div className="p-2 bg-indigo-50 rounded-md"><Users className="h-4 w-4 text-indigo-600" /></div>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-slate-900">{students.length}</div>
                                <p className="text-xs text-slate-500 mt-1">Total active enrollments</p>
                            </CardContent>
                        </Card>

                        <Card className="border-none shadow-sm bg-white">
                            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                                <CardTitle className="text-sm font-medium text-slate-500">Faculty Members</CardTitle>
                                <div className="p-2 bg-purple-50 rounded-md"><GraduationCap className="h-4 w-4 text-purple-600" /></div>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-slate-900">{teachers.length}</div>
                                <p className="text-xs text-slate-500 mt-1">Registered instructors</p>
                            </CardContent>
                        </Card>

                        <Card className="border-none shadow-sm bg-white">
                            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                                <CardTitle className="text-sm font-medium text-slate-500">Active Batches</CardTitle>
                                <div className="p-2 bg-emerald-50 rounded-md"><CalendarDays className="h-4 w-4 text-emerald-600" /></div>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-slate-900">{batches.length}</div>
                                <p className="text-xs text-slate-500 mt-1">Running schedules</p>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="w-full h-px bg-slate-200" />

                    {/* ======================= ATTENDANCE QUICK MARK ======================= */}
                    <Card className="shadow-sm border-slate-200 border-t-4 border-t-emerald-500">
                        <CardHeader className="bg-slate-50/50 border-b pb-4">
                            <div className="flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle className="text-lg">Daily Attendance Register</CardTitle>
                                    <CardDescription>Rapidly mark presence across the entire student body</CardDescription>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-sm font-medium text-slate-600">Register Date:</span>
                                    <Input type="date" className="w-40 h-9 bg-white" value={attendanceDate} onChange={(e) => setAttendanceDate(e.target.value)} />
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="p-0">
                            {students.length === 0 ? (
                                <div className="flex flex-col items-center justify-center p-10 text-center">
                                    <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center mb-4"><CheckCircle2 className="h-6 w-6 text-slate-400" /></div>
                                    <p className="text-base font-medium text-slate-900 mb-1">No Students Enrolled</p>
                                    <p className="text-sm text-slate-500">Add students to begin capturing attendance records.</p>
                                </div>
                            ) : (
                                <div className="p-4 overflow-x-auto">
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {students.map(s => {
                                            const record = attendance.find(a => a.studentId?._id === s._id);
                                            return (
                                                <div key={s._id} className="flex justify-between items-center text-sm border p-3 rounded-lg bg-white hover:border-slate-300 transition-colors shadow-sm">
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center font-bold text-slate-500 uppercase shrink-0">{s.name.charAt(0)}</div>
                                                        <div className="min-w-0">
                                                            <p className="font-semibold text-slate-900 truncate">{s.name}</p>
                                                            <p className="text-[10px] text-slate-500 truncate">{s.course} • Batch: {s.batchId?.name || "N/A"}</p>
                                                        </div>
                                                    </div>
                                                    <select
                                                        className={`text-xs p-1.5 font-medium rounded border outline-none cursor-pointer
                                                        ${record?.status === 'present' ? 'bg-green-50 text-green-700 border-green-200'
                                                                : record?.status === 'absent' ? 'bg-red-50 text-red-700 border-red-200'
                                                                    : record?.status === 'late' ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
                                                                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200'}`}
                                                        value={record?.status || ""}
                                                        onChange={async (e) => {
                                                            try {
                                                                await axios.post("/api/institute-attendance", {
                                                                    instituteId: institute._id, studentId: s._id, date: attendanceDate, status: e.target.value
                                                                });
                                                                toast.success("Record Saved");
                                                                fetchAllData(institute._id);
                                                            } catch (err) { toast.error("Failed to mark"); }
                                                        }}>
                                                        <option value="" disabled>Status...</option>
                                                        <option value="present">Present</option>
                                                        <option value="absent">Absent</option>
                                                        <option value="late">Late</option>
                                                    </select>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">

                        {/* ======================= TEACHERS ======================= */}
                        <Card className="shadow-sm border-slate-200 xl:col-span-1">
                            <CardHeader className="flex flex-row items-center justify-between bg-slate-50/50 border-b pb-4 rounded-t-xl">
                                <div>
                                    <CardTitle className="text-lg">Faculty Directory</CardTitle>
                                    <CardDescription>Manage your teaching staff</CardDescription>
                                </div>
                                <Dialog open={teachModalOpen} onOpenChange={setTeachModalOpen}>
                                    <DialogTrigger asChild>
                                        <Button size="sm" className="bg-purple-600 hover:bg-purple-700 shadow-sm"><Plus className="w-4 h-4 mr-1.5" /> Delegate Faculty</Button>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-[425px]">
                                        <DialogHeader>
                                            <DialogTitle>Register Educator</DialogTitle>
                                            <DialogDescription>Add a new instructor to the institute staff roster.</DialogDescription>
                                        </DialogHeader>
                                        <div className="grid gap-4 py-4">
                                            <Input placeholder="Full Name" value={teachForm.name} onChange={(e) => setTeachForm({ ...teachForm, name: e.target.value })} />
                                            <Input placeholder="Phone Number" value={teachForm.phone} onChange={(e) => setTeachForm({ ...teachForm, phone: e.target.value })} />
                                            <Input placeholder="Subjects (comma separated e.g. Math, Physics)" value={teachForm.subjects} onChange={(e) => setTeachForm({ ...teachForm, subjects: e.target.value })} />
                                            <Input type="number" placeholder="Monthly Salary (₹)" value={teachForm.salary} onChange={(e) => setTeachForm({ ...teachForm, salary: e.target.value })} />
                                        </div>
                                        <DialogFooter>
                                            <Button onClick={async () => {
                                                if (!teachForm.name) return toast.error("Name required");
                                                setIsSubmitting(true);
                                                try {
                                                    await axios.post("/api/institute-teacher", {
                                                        instituteId: institute._id, ...teachForm, subjects: teachForm.subjects.split(',').map(s => s.trim())
                                                    });
                                                    toast.success("Faculty added");
                                                    setTeachModalOpen(false);
                                                    setTeachForm({ name: "", phone: "", subjects: "", salary: "" });
                                                    fetchAllData(institute._id);
                                                } catch (err) { toast.error("Error adding faculty"); } finally { setIsSubmitting(false); }
                                            }} disabled={isSubmitting}>
                                                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : "Register Faculty"}
                                            </Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="p-4 border-b relative">
                                    <Search className="absolute left-7 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                    <Input placeholder="Search faculty..." className="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-purple-500" value={teachSearch} onChange={e => setTeachSearch(e.target.value)} />
                                </div>
                                {filteredTeachers.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center p-12 text-center">
                                        <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center mb-4"><GraduationCap className="h-6 w-6 text-slate-400" /></div>
                                        <p className="text-base font-medium text-slate-900 mb-1">No faculty members</p>
                                        <p className="text-sm text-slate-500">Hire your first teacher.</p>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto">
                                        {filteredTeachers.map((t) => (
                                            <div key={t._id} className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors group">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 font-bold uppercase shrink-0">{t.name.charAt(0)}</div>
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-semibold text-slate-900 truncate">{t.name}</p>
                                                        <p className="text-xs text-slate-500 truncate">{t.subjects.join(', ')}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Dialog>
                                                        <DialogTrigger asChild>
                                                            <Button variant="ghost" size="icon" className="hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></Button>
                                                        </DialogTrigger>
                                                        <DialogContent className="sm:max-w-[400px]">
                                                            <DialogHeader>
                                                                <DialogTitle>Terminate Faculty</DialogTitle>
                                                                <DialogDescription>Permanently remove {t.name} from the institute roster?</DialogDescription>
                                                            </DialogHeader>
                                                            <DialogFooter className="mt-4">
                                                                <DialogTrigger asChild><Button variant="outline">Cancel</Button></DialogTrigger>
                                                                <DialogTrigger asChild><Button variant="destructive" onClick={async () => {
                                                                    await axios.delete(`/api/institute-teacher/${t._id}`);
                                                                    toast.success("Successfully deleted");
                                                                    fetchAllData(institute._id);
                                                                }}>Yes, Delete</Button></DialogTrigger>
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

                        {/* ======================= BATCHES ======================= */}
                        <Card className="shadow-sm border-slate-200 xl:col-span-1">
                            <CardHeader className="flex flex-row items-center justify-between bg-slate-50/50 border-b pb-4 rounded-t-xl">
                                <div>
                                    <CardTitle className="text-lg">Class Batches</CardTitle>
                                    <CardDescription>Allocate schedules and instructors</CardDescription>
                                </div>
                                <Dialog open={batchModalOpen} onOpenChange={setBatchModalOpen}>
                                    <DialogTrigger asChild>
                                        <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 shadow-sm"><Plus className="w-4 h-4 mr-1.5" /> Initialize Batch</Button>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-[425px]">
                                        <DialogHeader>
                                            <DialogTitle>Create Class Schedule</DialogTitle>
                                            <DialogDescription>Spin up a new time slot assigned to a specific faculty member.</DialogDescription>
                                        </DialogHeader>
                                        <div className="grid gap-4 py-4">
                                            <Input placeholder="Batch Code (e.g. JEE-Alpha-24)" value={batchForm.name} onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })} />
                                            <Input placeholder="Subject Topic" value={batchForm.subject} onChange={(e) => setBatchForm({ ...batchForm, subject: e.target.value })} />
                                            <Input placeholder="Timing (e.g. 10:00 AM - 12:00 PM)" value={batchForm.timing} onChange={(e) => setBatchForm({ ...batchForm, timing: e.target.value })} />
                                            <select
                                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                                                value={batchForm.teacherId}
                                                onChange={(e) => setBatchForm({ ...batchForm, teacherId: e.target.value })}>
                                                <option value="">-- Delegate Faculty (Optional) --</option>
                                                {teachers.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                                            </select>
                                        </div>
                                        <DialogFooter>
                                            <Button onClick={async () => {
                                                if (!batchForm.name || !batchForm.timing) return toast.error("Name and Timing required");
                                                setIsSubmitting(true);
                                                try {
                                                    await axios.post("/api/institute-batch", { instituteId: institute._id, ...batchForm });
                                                    toast.success("Batch successfully allocated");
                                                    setBatchModalOpen(false);
                                                    setBatchForm({ name: "", subject: "", timing: "", teacherId: "" });
                                                    fetchAllData(institute._id);
                                                } catch (err) { toast.error("Error creating batch"); } finally { setIsSubmitting(false); }
                                            }} disabled={isSubmitting}>
                                                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : "Deploy Batch"}
                                            </Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="p-4 border-b relative">
                                    <Search className="absolute left-7 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                    <Input placeholder="Search batches..." className="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-indigo-500" value={batchSearch} onChange={e => setBatchSearch(e.target.value)} />
                                </div>
                                {filteredBatches.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center p-12 text-center">
                                        <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center mb-4"><CalendarDays className="h-6 w-6 text-slate-400" /></div>
                                        <p className="text-base font-medium text-slate-900 mb-1">No batches running</p>
                                        <p className="text-sm text-slate-500">Initialize a schedule cluster.</p>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto flex flex-col p-4 gap-3">
                                        {filteredBatches.map((b) => (
                                            <div key={b._id} className="relative w-full border border-slate-200 rounded-lg p-4 bg-white hover:border-indigo-300 hover:shadow-sm transition-all group overflow-hidden">
                                                <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500" />
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <h3 className="font-semibold text-slate-900">{b.name} <Badge variant="secondary" className="ml-2 font-normal">{b.subject}</Badge></h3>
                                                        <p className="text-sm font-medium text-indigo-700 mt-1">{b.timing}</p>
                                                        <div className="flex items-center gap-1.5 mt-2">
                                                            <GraduationCap className="h-3.5 w-3.5 text-slate-400" />
                                                            <span className="text-xs text-slate-500">{b.teacherId?.name ? `Led by ${b.teacherId.name}` : "Unassigned"}</span>
                                                        </div>
                                                    </div>
                                                    <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <Dialog>
                                                            <DialogTrigger asChild>
                                                                <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></Button>
                                                            </DialogTrigger>
                                                            <DialogContent className="sm:max-w-[400px]">
                                                                <DialogHeader>
                                                                    <DialogTitle>Disband Batch</DialogTitle>
                                                                    <DialogDescription>Permanently disband {b.name}? This frees up the faculty block.</DialogDescription>
                                                                </DialogHeader>
                                                                <DialogFooter className="mt-4">
                                                                    <DialogTrigger asChild><Button variant="outline">Cancel</Button></DialogTrigger>
                                                                    <DialogTrigger asChild><Button variant="destructive" onClick={async () => {
                                                                        await axios.delete(`/api/institute-batch/${b._id}`);
                                                                        toast.success("Batch Disbanded");
                                                                        fetchAllData(institute._id);
                                                                    }}>Yes, Disband</Button></DialogTrigger>
                                                                </DialogFooter>
                                                            </DialogContent>
                                                        </Dialog>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                    </div>

                    <div className="w-full h-px bg-slate-200" />

                    {/* ======================= STUDENTS AND FEES ======================= */}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">

                        {/* ====== STUDENTS ====== */}
                        <Card className="shadow-sm border-slate-200 xl:col-span-1 border-t-4 border-t-amber-500">
                            <CardHeader className="flex flex-row items-center justify-between bg-slate-50/50 border-b pb-4">
                                <div>
                                    <CardTitle className="text-lg">Student Enrollments</CardTitle>
                                    <CardDescription>Master roster of all candidate admissions</CardDescription>
                                </div>
                                <Dialog open={stuModalOpen} onOpenChange={setStuModalOpen}>
                                    <DialogTrigger asChild>
                                        <Button size="sm" className="bg-amber-600 hover:bg-amber-700 shadow-sm"><Plus className="w-4 h-4 mr-1.5" /> Enroll Student</Button>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-[425px]">
                                        <DialogHeader>
                                            <DialogTitle>Enroll Candidate</DialogTitle>
                                            <DialogDescription>Register a new student and optionally bind them to an existing batch schedule.</DialogDescription>
                                        </DialogHeader>
                                        <div className="grid gap-4 py-4">
                                            <Input placeholder="Full Legal Name" value={stuForm.name} onChange={(e) => setStuForm({ ...stuForm, name: e.target.value })} />
                                            <Input placeholder="Contact Phone" value={stuForm.phone} onChange={(e) => setStuForm({ ...stuForm, phone: e.target.value })} />
                                            <Input placeholder="Enrolled Course / Degree" value={stuForm.course} onChange={(e) => setStuForm({ ...stuForm, course: e.target.value })} />
                                            <select
                                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                                                value={stuForm.batchId}
                                                onChange={(e) => setStuForm({ ...stuForm, batchId: e.target.value })}>
                                                <option value="">-- Assign Cluster Batch (Optional) --</option>
                                                {batches.map(b => <option key={b._id} value={b._id}>{b.name} ({b.timing})</option>)}
                                            </select>
                                        </div>
                                        <DialogFooter>
                                            <Button onClick={async () => {
                                                if (!stuForm.name || !stuForm.phone) return toast.error("Required fields missing");
                                                setIsSubmitting(true);
                                                try {
                                                    await axios.post("/api/institute-student", { instituteId: institute._id, ...stuForm });
                                                    toast.success("Student assigned");
                                                    setStuModalOpen(false);
                                                    setStuForm({ name: "", phone: "", course: "", batchId: "" });
                                                    fetchAllData(institute._id);
                                                } catch (err) { toast.error("Error adding student"); } finally { setIsSubmitting(false); }
                                            }} disabled={isSubmitting}>
                                                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : "Finalize Enrollment"}
                                            </Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="p-4 border-b relative">
                                    <Search className="absolute left-7 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                    <Input placeholder="Search students..." className="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-amber-500" value={stuSearch} onChange={e => setStuSearch(e.target.value)} />
                                </div>
                                {filteredStudents.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center p-12 text-center">
                                        <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center mb-4"><Users className="h-6 w-6 text-slate-400" /></div>
                                        <p className="text-base font-medium text-slate-900 mb-1">No active enrollments</p>
                                        <p className="text-sm text-slate-500">Add candidates to track their courses.</p>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto">
                                        {filteredStudents.map((s) => (
                                            <div key={s._id} className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors group">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-bold uppercase shrink-0">{s.name.charAt(0)}</div>
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-semibold text-slate-900 truncate">{s.name}</p>
                                                        <p className="text-xs text-slate-500 truncate">{s.course} • {s.phone}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    {s.batchId?.name && <Badge variant="secondary" className="bg-slate-100 text-slate-600 hidden md:inline-flex">{s.batchId.name}</Badge>}
                                                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center">
                                                        <Dialog>
                                                            <DialogTrigger asChild>
                                                                <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></Button>
                                                            </DialogTrigger>
                                                            <DialogContent className="sm:max-w-[400px]">
                                                                <DialogHeader>
                                                                    <DialogTitle>Terminate Student</DialogTitle>
                                                                    <DialogDescription>Remove {s.name} from the master database? This action affects attendance dependencies.</DialogDescription>
                                                                </DialogHeader>
                                                                <DialogFooter className="mt-4">
                                                                    <DialogTrigger asChild><Button variant="outline">Cancel</Button></DialogTrigger>
                                                                    <DialogTrigger asChild><Button variant="destructive" onClick={async () => {
                                                                        await axios.delete(`/api/institute-student/${s._id}`);
                                                                        toast.success("Student terminated");
                                                                        fetchAllData(institute._id);
                                                                    }}>Yes, Terminate</Button></DialogTrigger>
                                                                </DialogFooter>
                                                            </DialogContent>
                                                        </Dialog>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* ====== FEE TRACKER ====== */}
                        <Card className="shadow-sm border-slate-200 xl:col-span-1 border-t-4 border-t-rose-500">
                            <CardHeader className="flex flex-row items-center justify-between bg-slate-50/50 border-b pb-4">
                                <div>
                                    <CardTitle className="text-lg">Ledger & Fees Tracker</CardTitle>
                                    <CardDescription>Monitor due collections and partial payments</CardDescription>
                                </div>
                                <Dialog open={feeModalOpen} onOpenChange={setFeeModalOpen}>
                                    <DialogTrigger asChild>
                                        <Button size="sm" className="bg-rose-600 hover:bg-rose-700 shadow-sm"><Receipt className="w-4 h-4 mr-1.5" /> Process Payment</Button>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-[425px]">
                                        <DialogHeader>
                                            <DialogTitle>Create Ledger Entry</DialogTitle>
                                            <DialogDescription>Input total required fee and partial/full deposit amount mapped to a student.</DialogDescription>
                                        </DialogHeader>
                                        <div className="grid gap-4 py-4">
                                            <select
                                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                                                value={feeForm.studentId}
                                                onChange={(e) => setFeeForm({ ...feeForm, studentId: e.target.value })}>
                                                <option value="">-- Targeted Student --</option>
                                                {students.map(s => <option key={s._id} value={s._id}>{s.name} ({s.course})</option>)}
                                            </select>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="text-xs text-slate-500 mb-1 block">Total Liability (₹)</label>
                                                    <Input type="number" placeholder="Total required" value={feeForm.totalFee} onChange={(e) => setFeeForm({ ...feeForm, totalFee: e.target.value })} />
                                                </div>
                                                <div>
                                                    <label className="text-xs text-slate-500 mb-1 block">Deposited (₹)</label>
                                                    <Input type="number" placeholder="Amount transferred" value={feeForm.paidAmount} onChange={(e) => setFeeForm({ ...feeForm, paidAmount: e.target.value })} />
                                                </div>
                                            </div>
                                        </div>
                                        <DialogFooter>
                                            <Button onClick={async () => {
                                                if (!feeForm.studentId || !feeForm.totalFee) return toast.error("Fields missing");
                                                setIsSubmitting(true);
                                                try {
                                                    await axios.post("/api/institute-fee", { instituteId: institute._id, ...feeForm });
                                                    toast.success("Ledger updated & synchronized");
                                                    setFeeModalOpen(false);
                                                    setFeeForm({ studentId: "", totalFee: "", paidAmount: "" });
                                                    fetchAllData(institute._id);
                                                } catch (err) { toast.error("Error logging fee"); } finally { setIsSubmitting(false); }
                                            }} disabled={isSubmitting}>
                                                {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : "Write Invoice Block"}
                                            </Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="p-4 border-b relative">
                                    <Search className="absolute left-7 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                    <Input placeholder="Search invoice via student name..." className="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-rose-500" value={feeSearch} onChange={e => setFeeSearch(e.target.value)} />
                                </div>
                                {filteredFees.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center p-12 text-center">
                                        <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center mb-4"><Receipt className="h-6 w-6 text-slate-400" /></div>
                                        <p className="text-base font-medium text-slate-900 mb-1">No Ledger Entries</p>
                                        <p className="text-sm text-slate-500">Awaiting your first fee allocation.</p>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto">
                                        {filteredFees.map((f) => (
                                            <div key={f._id} className="flex flex-col p-4 hover:bg-slate-50 transition-colors group">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div>
                                                        <p className="font-semibold text-sm text-slate-900">{f.studentId?.name || "Terminated"}</p>
                                                        <p className="text-[10px] text-slate-500 uppercase">{f.studentId?.course || "N/A"}</p>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Badge variant={f.status === 'paid' ? 'success' : f.status === 'partial' ? 'warning' : 'destructive'} className="uppercase px-2 h-5">
                                                            {f.status}
                                                        </Badge>
                                                        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <Dialog>
                                                                <DialogTrigger asChild>
                                                                    <Button variant="ghost" size="icon" className="h-6 w-6 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-3 w-3" /></Button>
                                                                </DialogTrigger>
                                                                <DialogContent className="sm:max-w-[400px]">
                                                                    <DialogHeader>
                                                                        <DialogTitle>Void Invoice</DialogTitle>
                                                                        <DialogDescription>Purge this invoice log completely?</DialogDescription>
                                                                    </DialogHeader>
                                                                    <DialogFooter className="mt-4">
                                                                        <DialogTrigger asChild><Button variant="outline">Cancel</Button></DialogTrigger>
                                                                        <DialogTrigger asChild><Button variant="destructive" onClick={async () => {
                                                                            await axios.delete(`/api/institute-fee/${f._id}`);
                                                                            toast.success("Ledger voided");
                                                                            fetchAllData(institute._id);
                                                                        }}>Yes, Void Entry</Button></DialogTrigger>
                                                                    </DialogFooter>
                                                                </DialogContent>
                                                            </Dialog>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Progress Bar mapped visualization */}
                                                <div className="w-full bg-slate-100 rounded-full h-2 mt-1 relative overflow-hidden">
                                                    <div
                                                        className={`h-full absolute left-0 top-0 rounded-full transition-all duration-500
                                                            ${f.status === 'paid' ? 'bg-emerald-500' : f.status === 'partial' ? 'bg-amber-500' : 'bg-red-500'}`}
                                                        style={{ width: `${Math.min((f.paidAmount / f.totalFee) * 100, 100)}%` }}
                                                    />
                                                </div>
                                                <div className="flex justify-between mt-2 text-xs">
                                                    <span className="text-slate-500">Deposited: <span className="font-semibold text-slate-800">₹{f.paidAmount}</span></span>
                                                    <span className="text-slate-500">Gross: <span className="font-semibold text-slate-800">₹{f.totalFee}</span></span>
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
                /* Create Focus Flow */
                <div className="flex items-center justify-center mt-12">
                    <Card className="w-full max-w-lg shadow-xl border-slate-200">
                        <CardHeader className="text-center space-y-2 pb-6 border-b">
                            <div className="mx-auto bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mb-4 shadow-sm">
                                <GraduationCap className="h-8 w-8 text-purple-600" />
                            </div>
                            <CardTitle className="text-2xl">Setup Framework</CardTitle>
                            <CardDescription>Deploy the master root instance for your institute operations.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4 pt-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Official Brand Name <span className="text-red-500">*</span></label>
                                <Input placeholder="e.g. Apex Knowledge Hub" value={instName} onChange={(e) => setInstName(e.target.value)} className="bg-slate-50" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Campus Address</label>
                                <Input placeholder="Block 8, Suite B" value={instAddress} onChange={(e) => setInstAddress(e.target.value)} className="bg-slate-50" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Reception Line</label>
                                <Input placeholder="HQ Contact..." value={instPhone} onChange={(e) => setInstPhone(e.target.value)} className="bg-slate-50" />
                            </div>
                            <Button className="w-full h-11 bg-purple-600 hover:bg-purple-700 text-base shadow-md mt-4" onClick={handleCreateInstitute} disabled={isSubmitting}>
                                {isSubmitting ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing...</> : "Deploy Active System"}
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
}

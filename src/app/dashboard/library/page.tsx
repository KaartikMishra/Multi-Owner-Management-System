"use client";

import { useEffect, useState } from "react";
import axios, { AxiosError } from "axios";
import { toast } from "sonner";
import { Loader2, Plus, Pencil, Trash2, Users, BookOpen, Clock, Settings, Search, Edit3, Bookmark, Library as LibraryIcon } from "lucide-react";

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

interface Book {
  _id: string;
  titile: string;
  author?: string;
  totalQuantity: number;
  availableQuantity: number;
}

interface BookIssue {
  _id: string;
  studentId: { _id: string; name: string };
  bookId: { _id: string; titile: string };
  issueDate: string;
  duedate: string;
  returnDate?: string;
  status: "issued" | "returned";
}

export default function LibraryPage() {
  const [library, setLibrary] = useState<LibraryType | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Library Creation
  const [libName, setLibName] = useState("");
  const [libAddress, setLibAddress] = useState("");
  const [libPhone, setLibPhone] = useState("");

  // STUDENTS STATE
  const [students, setStudents] = useState<StudentType[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [studentSearch, setStudentSearch] = useState("");
  const [editingStudent, setEditingStudent] = useState<StudentType | null>(null);
  const [sName, setSName] = useState("");
  const [sAddress, setSAddress] = useState("");
  const [sPhone, setSPhone] = useState("");

  // BOOKS STATE
  const [books, setBooks] = useState<Book[]>([]);
  const [loadingBooks, setLoadingBooks] = useState(false);
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [bookSearch, setBookSearch] = useState("");
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [bookForm, setBookForm] = useState({ titile: "", author: "", totalQuantity: 1, availableQuantity: 1 });

  // BOOK ISSUE STATE
  const [bookIssues, setBookIssues] = useState<BookIssue[]>([]);
  const [loadingIssues, setLoadingIssues] = useState(false);
  const [openIssueModal, setOpenIssueModal] = useState(false);
  const [issueForm, setIssueForm] = useState({ studentId: "", bookId: "", duedate: "" });

  useEffect(() => {
    const fetchLibrary = async () => {
      try {
        const res = await fetch("/api/library");
        const data = await res.json();
        if (data.success) setLibrary(data.data);
      } catch (err) {
        toast.error("Failed to load library data");
      } finally {
        setLoading(false);
      }
    };
    fetchLibrary();
  }, []);

  const fetchStudents = async (libraryId: string) => {
    setLoadingStudents(true);
    try {
      const res = await fetch(`/api/student?libraryId=${libraryId}`);
      const data = await res.json();
      if (data.success) setStudents(data.data || []);
    } finally {
      setLoadingStudents(false);
    }
  };

  const fetchBooks = async () => {
    setLoadingBooks(true);
    try {
      const res = await fetch("/api/books");
      const data = await res.json();
      if (data.success) setBooks(data.data);
    } finally {
      setLoadingBooks(false);
    }
  };

  const fetchBookIssues = async () => {
    setLoadingIssues(true);
    try {
      const res = await fetch("/api/book-issue");
      const data = await res.json();
      if (data.success) setBookIssues(data.data || []);
    } finally {
      setLoadingIssues(false);
    }
  };

  useEffect(() => {
    if (library?._id) {
      fetchStudents(library._id);
      fetchBooks();
      fetchBookIssues();
    }
  }, [library]);

  const handleCreateLibrary = async () => {
    if (!libName.trim()) return toast.error("Library name required");
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/library", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: libName, address: libAddress, phone: libPhone }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Library created successfully");
        setLibrary(data.library);
      }
    } catch (e) {
      toast.error("Failed to deploy library");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Student Actions
  const handleStudentSubmit = async () => {
    if (!library) return;
    if (!sName || !sAddress || !sPhone) return toast.error("All fields required");
    setIsSubmitting(true);

    try {
      if (editingStudent) {
        const res = await fetch(`/api/student/${editingStudent._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: sName, address: sAddress, phone: sPhone }),
        });
        if ((await res.json()).success) {
          toast.success("Student updated");
          setEditingStudent(null);
        }
      } else {
        const res = await fetch("/api/student", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: sName, address: sAddress, phone: sPhone, libraryId: library._id }),
        });
        if ((await res.json()).success) toast.success("Student registered");
      }
      setStudentModalOpen(false);
      setSName(""); setSAddress(""); setSPhone("");
      fetchStudents(library._id);
    } catch (e) {
      toast.error("Action failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteStudent = async (id: string, closeDialog: () => void) => {
    try {
      await fetch(`/api/student/${id}`, { method: "DELETE" });
      toast.success("Student removed");
      closeDialog();
      if (library) fetchStudents(library._id);
    } catch (e) {
      toast.error("Failed to delete student");
    }
  };

  // Book Actions
  const resetBookForm = () => {
    setBookForm({ titile: "", author: "", totalQuantity: 1, availableQuantity: 1 });
    setEditingBook(null);
  };

  const handleBookSubmit = async () => {
    if (!bookForm.titile) return toast.error("Book title required");
    setIsSubmitting(true);
    try {
      if (editingBook) {
        await fetch(`/api/books/${editingBook._id}`, {
          method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(bookForm),
        });
        toast.success("Book updated");
      } else {
        await fetch("/api/books", {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(bookForm),
        });
        toast.success("Book registered");
      }
      setBookModalOpen(false);
      resetBookForm();
      fetchBooks();
    } catch (err) {
      toast.error("Failed to save book");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBookDelete = async (id: string, closeDialog: () => void) => {
    try {
      await fetch(`/api/books/${id}`, { method: "DELETE" });
      toast.success("Book deleted");
      closeDialog();
      fetchBooks();
    } catch (err) {
      toast.error("Failed to delete book");
    }
  };

  const handleBookEdit = (book: Book) => {
    setEditingBook(book);
    setBookForm({ titile: book.titile, author: book.author || "", totalQuantity: book.totalQuantity, availableQuantity: book.availableQuantity });
    setBookModalOpen(true);
  };

  // Issue Actions
  const resetIssueForm = () => setIssueForm({ studentId: "", bookId: "", duedate: "" });

  const handleIssueSubmit = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/book-issue", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(issueForm),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Book issued successfully");
        setOpenIssueModal(false);
        resetIssueForm();
        fetchBookIssues();
        fetchBooks();
      } else {
        toast.error(data.message || "Failed to issue book");
      }
    } catch (err) {
      toast.error("Transaction failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReturnBook = async (issueId: string, closeDialog: () => void) => {
    try {
      const res = await fetch(`/api/book-issue/${issueId}`, { method: "PUT" });
      const data = await res.json();
      if (data.success) {
        toast.success("Book successfully returned");
        closeDialog();
        fetchBookIssues();
        fetchBooks();
      } else {
        toast.error(data.message || "Failed to return book");
      }
    } catch (err) {
      toast.error("Update failed");
    }
  };

  const filteredStudents = students.filter(s => s.name.toLowerCase().includes(studentSearch.toLowerCase()));
  const filteredBooks = books.filter(b => b.titile.toLowerCase().includes(bookSearch.toLowerCase()));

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
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Library Management</h1>
          <p className="text-slate-500 mt-1">Manage books, students, and circulation records smoothly.</p>
        </div>
        {library && <Badge variant="success" className="w-max shadow-sm">System Online</Badge>}
      </div>

      {library ? (
        <div className="space-y-8">

          {/* ================= TOP STATS ROW ================= */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card className="border-none shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-slate-500">Branch Profile</CardTitle>
                <div className="p-2 bg-blue-50 rounded-md"><Settings className="h-4 w-4 text-blue-600" /></div>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold text-slate-900 truncate">{library.name}</div>
                <p className="text-xs text-slate-500 mt-1 truncate">{library.phone || "No phone configured"}</p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-slate-500">Registered Students</CardTitle>
                <div className="p-2 bg-amber-50 rounded-md"><Users className="h-4 w-4 text-amber-600" /></div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">{students.length}</div>
                <p className="text-xs text-slate-500 mt-1">Total active reading members</p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-slate-500">Book Directory</CardTitle>
                <div className="p-2 bg-indigo-50 rounded-md"><BookOpen className="h-4 w-4 text-indigo-600" /></div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">{books.length}</div>
                <p className="text-xs text-slate-500 mt-1">Unique catalog titles</p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-slate-500">Active Circulations</CardTitle>
                <div className="p-2 bg-emerald-50 rounded-md"><Clock className="h-4 w-4 text-emerald-600" /></div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">{bookIssues.filter(i => i.status === "issued").length}</div>
                <p className="text-xs text-slate-500 mt-1">Currently issued out</p>
              </CardContent>
            </Card>
          </div>

          <div className="w-full h-px bg-slate-200" />

          {/* ================= DATA SECTIONS ================= */}

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">

            {/* ====== STUDENTS ====== */}
            <Card className="shadow-sm border-slate-200 xl:col-span-1">
              <CardHeader className="flex flex-row items-center justify-between bg-slate-50/50 border-b pb-4 rounded-t-xl">
                <div>
                  <CardTitle className="text-lg">Students Directory</CardTitle>
                  <CardDescription>Library membership records</CardDescription>
                </div>
                <Dialog open={studentModalOpen} onOpenChange={(open) => { setStudentModalOpen(open); if (!open) setEditingStudent(null); }}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="bg-amber-600 hover:bg-amber-700 shadow-sm"><Plus className="w-4 h-4 mr-1.5" /> Add Student</Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>{editingStudent ? "Edit Student" : "Register Student"}</DialogTitle>
                      <DialogDescription>Input the student's personal details to grant them library circulation privileges.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <Input placeholder="Full Name" value={sName} onChange={(e) => setSName(e.target.value)} />
                      <Input placeholder="Home Address" value={sAddress} onChange={(e) => setSAddress(e.target.value)} />
                      <Input placeholder="Phone Number" value={sPhone} onChange={(e) => setSPhone(e.target.value)} />
                    </div>
                    <DialogFooter>
                      <Button onClick={handleStudentSubmit} disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : editingStudent ? "Update" : "Register"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent className="p-0">
                <div className="p-4 border-b relative">
                  <Search className="absolute left-7 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input placeholder="Search students..." className="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-amber-500" value={studentSearch} onChange={e => setStudentSearch(e.target.value)} />
                </div>
                {loadingStudents ? (
                  <div className="p-6 space-y-3"><Skeleton className="h-12 w-full" /><Skeleton className="h-12 w-full" /></div>
                ) : filteredStudents.length === 0 ? (
                  <div className="flex flex-col items-center justify-center p-12 text-center">
                    <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center mb-4"><Users className="h-6 w-6 text-slate-400" /></div>
                    <p className="text-base font-medium text-slate-900 mb-1">No students found</p>
                    <p className="text-sm text-slate-500">Register new library members here.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto">
                    {filteredStudents.map((student) => (
                      <div key={student._id} className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors group">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-bold uppercase shrink-0">
                            {student.name.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">{student.name}</p>
                            <p className="text-xs text-slate-500 truncate">{student.phone} • {student.address}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button variant="ghost" size="icon" onClick={() => {
                            setEditingStudent(student);
                            setSName(student.name); setSAddress(student.address); setSPhone(student.phone);
                            setStudentModalOpen(true);
                          }}>
                            <Edit3 className="h-4 w-4 text-slate-500" />
                          </Button>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[400px]">
                              <DialogHeader>
                                <DialogTitle>Confirm Deletion</DialogTitle>
                                <DialogDescription>Are you sure you want to completely remove {student.name} from the directory?</DialogDescription>
                              </DialogHeader>
                              <DialogFooter className="mt-4">
                                <DialogTrigger asChild><Button variant="outline">Cancel</Button></DialogTrigger>
                                <DialogTrigger asChild><Button variant="destructive" onClick={() => handleDeleteStudent(student._id, () => { })}>Yes, Delete</Button></DialogTrigger>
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

            {/* ====== BOOKS ====== */}
            <Card className="shadow-sm border-slate-200 xl:col-span-1 border-t-4 border-t-indigo-500">
              <CardHeader className="flex flex-row items-center justify-between bg-slate-50/50 border-b pb-4">
                <div>
                  <CardTitle className="text-lg">Books Catalog</CardTitle>
                  <CardDescription>Track library asset stock</CardDescription>
                </div>
                <Dialog open={bookModalOpen} onOpenChange={(open) => { setBookModalOpen(open); if (!open) resetBookForm(); }}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 shadow-sm"><Plus className="w-4 h-4 mr-1.5" /> Source Book</Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>{editingBook ? "Edit Title" : "Add Book to Catalog"}</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <Input placeholder="Book Title" value={bookForm.titile} onChange={(e) => setBookForm({ ...bookForm, titile: e.target.value })} />
                      <Input placeholder="Author / Publication" value={bookForm.author} onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })} />
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs text-slate-500 mb-1 block">Total Qty</label>
                          <Input type="number" placeholder="Total" value={bookForm.totalQuantity} onChange={(e) => setBookForm({ ...bookForm, totalQuantity: Number(e.target.value) })} />
                        </div>
                        <div>
                          <label className="text-xs text-slate-500 mb-1 block">Available Qty</label>
                          <Input type="number" placeholder="Available" value={bookForm.availableQuantity} onChange={(e) => setBookForm({ ...bookForm, availableQuantity: Number(e.target.value) })} />
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button onClick={handleBookSubmit} disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : "Save Book Profile"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent className="p-0">
                <div className="p-4 border-b relative">
                  <Search className="absolute left-7 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input placeholder="Search collection..." className="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-indigo-500" value={bookSearch} onChange={e => setBookSearch(e.target.value)} />
                </div>
                {loadingBooks ? (
                  <div className="p-6 space-y-3"><Skeleton className="h-12 w-full" /><Skeleton className="h-12 w-full" /></div>
                ) : filteredBooks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center p-12 text-center">
                    <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center mb-4"><Bookmark className="h-6 w-6 text-slate-400" /></div>
                    <p className="text-base font-medium text-slate-900 mb-1">Catalog is empty</p>
                    <p className="text-sm text-slate-500">Source your first book inside the database.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                          <TableHead>Title</TableHead>
                          <TableHead className="w-24 text-center">Stock</TableHead>
                          <TableHead className="w-20 text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredBooks.map((book) => (
                          <TableRow key={book._id} className="group hover:bg-slate-50 transition-colors">
                            <TableCell>
                              <p className="font-semibold text-sm text-slate-900">{book.titile}</p>
                              <p className="text-xs text-slate-500">{book.author}</p>
                            </TableCell>
                            <TableCell className="text-center">
                              <Badge variant={book.availableQuantity > 0 ? "secondary" : "warning"} className="text-[10px] w-full justify-center">
                                {book.availableQuantity} / {book.totalQuantity}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right p-2">
                              <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => handleBookEdit(book)}><Edit3 className="h-4 w-4 text-slate-500" /></Button>
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button size="icon" variant="ghost" className="h-8 w-8 hover:text-red-600"><Trash2 className="h-4 w-4" /></Button>
                                  </DialogTrigger>
                                  <DialogContent className="sm:max-w-[400px]">
                                    <DialogHeader>
                                      <DialogTitle>Confirm Deletion</DialogTitle>
                                      <DialogDescription>Permanently remove {book.titile}?</DialogDescription>
                                    </DialogHeader>
                                    <DialogFooter className="mt-4">
                                      <DialogTrigger asChild><Button variant="outline">Cancel</Button></DialogTrigger>
                                      <DialogTrigger asChild><Button variant="destructive" onClick={() => handleBookDelete(book._id, () => { })}>Yes, Delete</Button></DialogTrigger>
                                    </DialogFooter>
                                  </DialogContent>
                                </Dialog>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* ====== BOOK ISSUES (CIRCULATIONS) ====== */}
          <Card className="shadow-sm border-slate-200">
            <CardHeader className="flex flex-row items-center justify-between bg-slate-50/50 border-b pb-4 rounded-t-xl">
              <div>
                <CardTitle className="text-lg">Circulation Desk</CardTitle>
                <CardDescription>Track book issuance and returns</CardDescription>
              </div>
              <Dialog open={openIssueModal} onOpenChange={setOpenIssueModal}>
                <DialogTrigger asChild>
                  <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 shadow-sm"><Settings className="w-4 h-4 mr-1.5" /> Issue Out</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[450px]">
                  <DialogHeader>
                    <DialogTitle>Issue Book to Student</DialogTitle>
                    <DialogDescription>Select the book and reading member tracking data.</DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <select
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      value={issueForm.studentId}
                      onChange={(e) => setIssueForm({ ...issueForm, studentId: e.target.value })}
                    >
                      <option value="">-- Assign Student --</option>
                      {students.map((s) => (
                        <option key={s._id} value={s._id}>{s.name} ({s.phone})</option>
                      ))}
                    </select>
                    <select
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      value={issueForm.bookId}
                      onChange={(e) => setIssueForm({ ...issueForm, bookId: e.target.value })}
                    >
                      <option value="">-- Select Available Book --</option>
                      {books.filter(b => b.availableQuantity > 0).map((b) => (
                        <option key={b._id} value={b._id}>{b.titile} (Qty: {b.availableQuantity})</option>
                      ))}
                    </select>
                    <div>
                      <label className="text-xs text-slate-500 mb-1 block">Expected Due Date</label>
                      <Input type="date" value={issueForm.duedate} onChange={(e) => setIssueForm({ ...issueForm, duedate: e.target.value })} />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button onClick={handleIssueSubmit} disabled={isSubmitting || !issueForm.studentId || !issueForm.bookId || !issueForm.duedate}>
                      {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : "Confirm Issuance"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent className="p-0">
              {loadingIssues ? (
                <div className="p-6 space-y-3"><Skeleton className="h-12 w-full" /><Skeleton className="h-12 w-full" /></div>
              ) : bookIssues.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 text-center">
                  <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center mb-4"><Clock className="h-6 w-6 text-slate-400" /></div>
                  <p className="text-base font-medium text-slate-900 mb-1">No Active Circulations</p>
                  <p className="text-sm text-slate-500">All books are present in the library.</p>
                </div>
              ) : (
                <div className="max-h-[500px] overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                        <TableHead>Student</TableHead>
                        <TableHead>Book Details</TableHead>
                        <TableHead>Dates</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {bookIssues.map((issue) => {
                        const isLate = new Date(issue.duedate) < new Date() && issue.status === "issued";
                        return (
                          <TableRow key={issue._id} className="hover:bg-slate-50 transition-colors">
                            <TableCell className="font-medium text-slate-900">{issue.studentId?.name || "Terminated Student"}</TableCell>
                            <TableCell className="text-slate-700">{issue.bookId?.titile || "Removed Book"}</TableCell>
                            <TableCell>
                              <div className="flex flex-col text-xs space-y-1">
                                <span className="text-slate-500">Issued: {new Date(issue.issueDate).toLocaleDateString()}</span>
                                <span className={isLate ? "text-red-600 font-semibold" : "text-slate-700 font-medium"}>Due: {new Date(issue.duedate).toLocaleDateString()}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={issue.status === "returned" ? "success" : isLate ? "destructive" : "warning"}>
                                {issue.status === "issued" && isLate ? "OVERDUE" : issue.status.toUpperCase()}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              {issue.status === "issued" && (
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button size="sm" variant="outline" className="text-xs">Process Return</Button>
                                  </DialogTrigger>
                                  <DialogContent className="sm:max-w-[400px]">
                                    <DialogHeader>
                                      <DialogTitle>Return Book</DialogTitle>
                                      <DialogDescription>Mark {issue.bookId?.titile} as securely returned to the library by {issue.studentId?.name}?</DialogDescription>
                                    </DialogHeader>
                                    <DialogFooter className="mt-4">
                                      <DialogTrigger asChild><Button variant="outline">Cancel</Button></DialogTrigger>
                                      <DialogTrigger asChild><Button onClick={() => handleReturnBook(issue._id, () => { })}>Confirm Returned</Button></DialogTrigger>
                                    </DialogFooter>
                                  </DialogContent>
                                </Dialog>
                              )}
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        /* Create Library Focus Flow */
        <div className="flex items-center justify-center mt-12">
          <Card className="w-full max-w-lg shadow-xl border-slate-200">
            <CardHeader className="text-center space-y-2 pb-6 border-b">
              <div className="mx-auto bg-amber-100 w-16 h-16 rounded-full flex items-center justify-center mb-4 shadow-sm">
                <LibraryIcon className="h-8 w-8 text-amber-600" />
              </div>
              <CardTitle className="text-2xl">Initialize Library Instance</CardTitle>
              <CardDescription>Setup your core library details to start managing assets.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Library Name <span className="text-red-500">*</span></label>
                <Input placeholder="e.g. Central State Library" value={libName} onChange={(e) => setLibName(e.target.value)} className="bg-slate-50" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Address Location</label>
                <Input placeholder="Local address" value={libAddress} onChange={(e) => setLibAddress(e.target.value)} className="bg-slate-50" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Contact Number</label>
                <Input placeholder="Support phone" value={libPhone} onChange={(e) => setLibPhone(e.target.value)} className="bg-slate-50" />
              </div>
              <Button className="w-full h-11 bg-amber-600 hover:bg-amber-700 text-base shadow-md mt-4" onClick={handleCreateLibrary} disabled={isSubmitting}>
                {isSubmitting ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing...</> : "Deploy Library Dashboard"}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

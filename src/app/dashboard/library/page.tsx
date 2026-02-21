"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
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
import { Pencil, Trash2, Plus } from "lucide-react";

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
  const [students, setStudents] = useState<StudentType[]>([]);
  const [loading, setLoading] = useState(true);

  const [creatingStudent, setCreatingStudent] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentType | null>(null);

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");

  // BOOKS STATE
  const [books, setBooks] = useState<Book[]>([]);
  const [openBookModal, setOpenBookModal] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [bookForm, setBookForm] = useState({
    titile: "",
    author: "",
    totalQuantity: 1,
    availableQuantity: 1,
  });

  // BOOK ISSUE STATE
  const [bookIssues, setBookIssues] = useState<BookIssue[]>([]);
  const [openIssueModal, setOpenIssueModal] = useState(false);
  const [issueForm, setIssueForm] = useState({
    studentId: "",
    bookId: "",
    duedate: "",
  });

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
  // FETCH BOOKS
  // ==============================
  const fetchBooks = async () => {
    try {
      const res = await fetch("/api/books");
      const data = await res.json();
      if (data.success) setBooks(data.data);
    } catch (err) {
      console.error("Fetch books error", err);
    }
  };

  // ==============================
  // FETCH BOOK ISSUES
  // ==============================
  const fetchBookIssues = async () => {
    try {
      const res = await fetch("/api/book-issue");
      const data = await res.json();
      if (data.success) setBookIssues(data.data || []);
    } catch (err) {
      console.error("Fetch book issues error", err);
    }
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
    if (library?._id) {
      fetchStudents(library._id);
      fetchBooks();
      fetchBookIssues();
    }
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

  // ==============================
  // BOOK FUNCTIONS
  // ==============================
  const resetBookForm = () => {
    setBookForm({ titile: "", author: "", totalQuantity: 1, availableQuantity: 1 });
    setEditingBook(null);
  };

  const handleBookSubmit = async () => {
    try {
      if (editingBook) {
        await fetch(`/api/books/${editingBook._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(bookForm),
        });
      } else {
        await fetch("/api/books", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(bookForm),
        });
      }

      setOpenBookModal(false);
      resetBookForm();
      fetchBooks();
    } catch (err) {
      console.error("Save book error", err);
    }
  };

  const handleBookEdit = (book: Book) => {
    setEditingBook(book);
    setBookForm({
      titile: book.titile,
      author: book.author || "",
      totalQuantity: book.totalQuantity,
      availableQuantity: book.availableQuantity,
    });
    setOpenBookModal(true);
  };

  const handleBookDelete = async (id: string) => {
    if (!confirm("Delete this book?")) return;

    try {
      await fetch(`/api/books/${id}`, { method: "DELETE" });
      fetchBooks();
    } catch (err) {
      console.error("Delete error", err);
    }
  };

  // ==============================
  // BOOK ISSUE FUNCTIONS
  // ==============================
  const resetIssueForm = () => {
    setIssueForm({ studentId: "", bookId: "", duedate: "" });
  };

  const handleIssueSubmit = async () => {
    try {
      const res = await fetch("/api/book-issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(issueForm),
      });

      const data = await res.json();
      if (data.success) {
        setOpenIssueModal(false);
        resetIssueForm();
        fetchBookIssues();
        fetchBooks(); // Refresh book quantities
      } else {
        alert(data.message || "Failed to issue book");
      }
    } catch (err) {
      console.error("Issue book error", err);
    }
  };

  const handleReturnBook = async (issueId: string) => {
    if (!confirm("Mark this book as returned?")) return;

    try {
      const res = await fetch(`/api/book-issue/${issueId}`, { method: "PUT" });
      const data = await res.json();

      if (data.success) {
        fetchBookIssues();
        fetchBooks(); // Refresh book quantities
      } else {
        alert(data.message || "Failed to return book");
      }
    } catch (err) {
      console.error("Return error", err);
    }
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
              <Input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
              <Input placeholder="Address" value={address} onChange={(e) => setAddress(e.target.value)} required />
              <Input placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} required />
              <Button type="submit">Save</Button>
            </form>
          )}

          {/* ===== EDIT FORM ===== */}
          {editingStudent && (
            <form onSubmit={handleUpdateStudent} className="space-y-3 border p-3 rounded">
              <p className="font-semibold">Edit Student</p>

              <Input value={name} onChange={(e) => setName(e.target.value)} required />
              <Input value={address} onChange={(e) => setAddress(e.target.value)} required />
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} required />

              <div className="flex gap-2">
                <Button type="submit">Update</Button>
                <Button type="button" variant="secondary" onClick={() => {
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
            students.map((s) => (
              <div key={s._id} className="border rounded p-3 flex justify-between">
                <div>
                  <p className="font-semibold">{s.name}</p>
                  <p>{s.address}</p>
                  <p>{s.phone}</p>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => {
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
                    onClick={() => handleDeleteStudent(s._id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))
          )}

        </CardContent>
      </Card>

      {/* ================= BOOKS ================= */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Library Books</CardTitle>

          <Dialog open={openBookModal} onOpenChange={setOpenBookModal}>
            <DialogTrigger asChild>
              <Button onClick={resetBookForm}>
                <Plus className="w-4 h-4 mr-2" /> Add Book
              </Button>
            </DialogTrigger>

            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingBook ? "Edit Book" : "Add New Book"}
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4">
                <Input
                  placeholder="Book Title"
                  value={bookForm.titile}
                  onChange={(e) => setBookForm({ ...bookForm, titile: e.target.value })}
                />

                <Input
                  placeholder="Author"
                  value={bookForm.author}
                  onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                />

                <Input
                  type="number"
                  placeholder="Total Quantity"
                  value={bookForm.totalQuantity}
                  onChange={(e) =>
                    setBookForm({ ...bookForm, totalQuantity: Number(e.target.value) })
                  }
                />

                <Input
                  type="number"
                  placeholder="Available Quantity"
                  value={bookForm.availableQuantity}
                  onChange={(e) =>
                    setBookForm({
                      ...bookForm,
                      availableQuantity: Number(e.target.value),
                    })
                  }
                />
              </div>

              <DialogFooter>
                <Button onClick={handleBookSubmit}>
                  {editingBook ? "Update Book" : "Create Book"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>

        <CardContent>
          {books.length === 0 ? (
            <p>No books found</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Available</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {books.map((book) => (
                  <TableRow key={book._id}>
                    <TableCell className="font-medium">{book.titile}</TableCell>
                    <TableCell>{book.author}</TableCell>
                    <TableCell>{book.totalQuantity}</TableCell>
                    <TableCell>{book.availableQuantity}</TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        size="icon"
                        variant="outline"
                        onClick={() => handleBookEdit(book)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>

                      <Button
                        size="icon"
                        variant="destructive"
                        onClick={() => handleBookDelete(book._id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* ================= BOOK ISSUES ================= */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Issued Books</CardTitle>

          <Dialog open={openIssueModal} onOpenChange={setOpenIssueModal}>
            <DialogTrigger asChild>
              <Button onClick={resetIssueForm}>
                <Plus className="w-4 h-4 mr-2" /> Issue Book
              </Button>
            </DialogTrigger>

            <DialogContent>
              <DialogHeader>
                <DialogTitle>Issue Book to Student</DialogTitle>
              </DialogHeader>

              <div className="space-y-4">
                <select
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={issueForm.studentId}
                  onChange={(e) => setIssueForm({ ...issueForm, studentId: e.target.value })}
                >
                  <option value="">Select Student</option>
                  {students.map((s) => (
                    <option key={s._id} value={s._id}>{s.name} ({s.phone})</option>
                  ))}
                </select>

                <select
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={issueForm.bookId}
                  onChange={(e) => setIssueForm({ ...issueForm, bookId: e.target.value })}
                >
                  <option value="">Select Book</option>
                  {books.filter(b => b.availableQuantity > 0).map((b) => (
                    <option key={b._id} value={b._id}>{b.titile} ({b.availableQuantity} available)</option>
                  ))}
                </select>

                <div className="space-y-1">
                  <label className="text-sm text-gray-500">Due Date</label>
                  <Input
                    type="date"
                    value={issueForm.duedate}
                    onChange={(e) => setIssueForm({ ...issueForm, duedate: e.target.value })}
                  />
                </div>
              </div>

              <DialogFooter>
                <Button onClick={handleIssueSubmit} disabled={!issueForm.studentId || !issueForm.bookId || !issueForm.duedate}>
                  Issue Book
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>

        <CardContent>
          {bookIssues.length === 0 ? (
            <p className="text-gray-500">No books are currently issued.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Book</TableHead>
                  <TableHead>Issue Date</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {bookIssues.map((issue) => (
                  <TableRow key={issue._id}>
                    <TableCell className="font-medium">{issue.studentId?.name || "Unknown"}</TableCell>
                    <TableCell>{issue.bookId?.titile || "Unknown"}</TableCell>
                    <TableCell>{new Date(issue.issueDate).toLocaleDateString()}</TableCell>
                    <TableCell className={new Date(issue.duedate) < new Date() && issue.status === "issued" ? "text-red-500 font-medium" : ""}>
                      {new Date(issue.duedate).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${issue.status === "returned" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                        }`}>
                        {issue.status.toUpperCase()}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      {issue.status === "issued" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleReturnBook(issue._id)}
                        >
                          Return Book
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

    </div>
  );
}

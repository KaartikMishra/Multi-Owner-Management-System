"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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

interface Book {
  _id: string;
  titile: string;
  author?: string;
  totalQuantity: number;
  availableQuantity: number;
}

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  const [open, setOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);

  const [form, setForm] = useState({
    titile: "",
    author: "",
    totalQuantity: 1,
    availableQuantity: 1,
  });

  const fetchBooks = async () => {
    try {
      const res = await fetch("/api/books");
      const data = await res.json();
      if (data.success) setBooks(data.data);
    } catch (err) {
      console.error("Fetch books error", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const resetForm = () => {
    setForm({ titile: "", author: "", totalQuantity: 1, availableQuantity: 1 });
    setEditingBook(null);
  };

  const handleSubmit = async () => {
    try {
      if (editingBook) {
        await fetch(`/api/books/${editingBook._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
      } else {
        await fetch("/api/books", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
      }

      setOpen(false);
      resetForm();
      fetchBooks();
    } catch (err) {
      console.error("Save book error", err);
    }
  };

  const handleEdit = (book: Book) => {
    setEditingBook(book);
    setForm({
      titile: book.titile,
      author: book.author || "",
      totalQuantity: book.totalQuantity,
      availableQuantity: book.availableQuantity,
    });
    setOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this book?")) return;

    try {
      await fetch(`/api/books/${id}`, { method: "DELETE" });
      fetchBooks();
    } catch (err) {
      console.error("Delete error", err);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <Card className="shadow-lg rounded-2xl">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl font-semibold">Library Books</CardTitle>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  resetForm();
                }}
              >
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
                  value={form.titile}
                  onChange={(e) => setForm({ ...form, titile: e.target.value })}
                />

                <Input
                  placeholder="Author"
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                />

                <Input
                  type="number"
                  placeholder="Total Quantity"
                  value={form.totalQuantity}
                  onChange={(e) =>
                    setForm({ ...form, totalQuantity: Number(e.target.value) })
                  }
                />

                <Input
                  type="number"
                  placeholder="Available Quantity"
                  value={form.availableQuantity}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      availableQuantity: Number(e.target.value),
                    })
                  }
                />
              </div>

              <DialogFooter>
                <Button onClick={handleSubmit}>
                  {editingBook ? "Update Book" : "Create Book"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>

        <CardContent>
          {loading ? (
            <p>Loading books...</p>
          ) : books.length === 0 ? (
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
                        onClick={() => handleEdit(book)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>

                      <Button
                        size="icon"
                        variant="destructive"
                        onClick={() => handleDelete(book._id)}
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
    </div>
  );
}

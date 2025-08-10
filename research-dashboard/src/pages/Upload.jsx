import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";

export default function Upload() {
  const [formData, setFormData] = useState({
    title: "",
    authors: "",
    department: "",
    year: "",
    file: null,
  });

  const handleChange = (e) => {
    if (e.target.name === "file") {
      setFormData({ ...formData, file: e.target.files[0] });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const toBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.file) {
      toast.error("Please select a PDF file");
      return;
    }

    const base64File = await toBase64(formData.file);

    const body = {
      title: formData.title,
      authors: JSON.stringify(formData.authors.split(",").map((a) => a.trim())),
      department: formData.department,
      year: formData.year,
      file: base64File,
    };

    try {
      const token = localStorage.getItem("token");
      await axios.post("http://localhost:5000/api/papers/upload", body, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      toast.success("Paper uploaded successfully!");
      setFormData({
        title: "",
        authors: "",
        department: "",
        year: "",
        file: null,
      });
    } catch (err) {
      toast.error(err.response?.data?.message || "Upload failed");
    }
  };
  return (
    <div className="max-w-lg mx-auto bg-white p-6 rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4">Upload New Research Paper</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          name="title"
          placeholder="Title"
          value={formData.title}
          onChange={handleChange}
          className="w-full p-2 border rounded"
          required
        />
        <input
          type="text"
          name="authors"
          placeholder="Authors (comma separated)"
          value={formData.authors}
          onChange={handleChange}
          className="w-full p-2 border rounded"
          required
        />
        <input
          type="text"
          name="department"
          placeholder="Department"
          value={formData.department}
          onChange={handleChange}
          className="w-full p-2 border rounded"
          required
        />
        <input
          type="number"
          name="year"
          placeholder="Year"
          value={formData.year}
          onChange={handleChange}
          className="w-full p-2 border rounded"
          required
        />
        <input
          type="file"
          name="file"
          accept="application/pdf"
          onChange={handleChange}
          className="w-full"
          required
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Upload
        </button>
      </form>
    </div>
  );
}

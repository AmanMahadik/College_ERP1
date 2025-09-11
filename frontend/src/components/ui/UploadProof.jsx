import React, { useState, useRef, useEffect } from "react";
import { Upload, FileText } from "lucide-react";
import axios from "axios";
import { useAuth } from "../../hooks/useAuth";

const UploadProof = () => {
  const { user } = useAuth();
  const [file, setFile] = useState(null);
  const [reason, setReason] = useState("Medical");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [student, setStudent] = useState(null);
  const fileInputRef = useRef();

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const token = user?.token || localStorage.getItem("token");
        if (!token) throw new Error("No token found, please login again");

        const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.message || "Failed to fetch student data");
        }

        const data = await res.json();
        setStudent(data);
      } catch (err) {
        console.error("Error fetching student:", err.message);
      }
    };

    fetchStudent();
  }, [user]);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const openFileDialog = () => {
    fileInputRef.current.click();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return alert("Please select a file");
    if (!student?.studentId) return alert("Student ID missing, please re-login");
    if (!description.trim()) return alert("Please provide an explanation");

    setLoading(true);

    const token = user?.token || localStorage.getItem("token");
    const formData = new FormData();
    formData.append("proof", file);
    formData.append("reason", reason);
    formData.append("description", description);
    formData.append("studentId", student.studentId);

    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/attendance/submit-proof`,
        formData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      alert(res.data.message || "Uploaded successfully");
      setFile(null);
      setDescription("");
    } catch (error) {
      console.error(error.response?.data || error.message);
      alert(error.response?.data?.message || "Upload failed. Try again.");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-100 p-6">
      <div className="w-full max-w-lg bg-white p-8 rounded-2xl shadow-2xl border border-gray-200">
        <h2 className="text-3xl font-extrabold text-center text-gray-800 mb-2">
          Attendance Shortage Form
        </h2>
        <p className="text-sm text-gray-600 text-center mb-6">
          Your attendance is{" "}
          <span className="text-red-600 font-semibold">below 75%</span>. Please
          provide a valid reason & upload proof.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Reason Dropdown */}
          <div>
            <label className="block mb-2 text-gray-700 font-medium">
              Reason
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-blue-400 outline-none"
            >
              <option value="Medical">Medical</option>
              <option value="Other">Other (Affidavit)</option>
            </select>
          </div>

          {/* Explanation Textarea */}
          <div>
            <label className="block mb-2 text-gray-700 font-medium">
              Explanation
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="Write your explanation..."
              className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-blue-400 outline-none resize-none"
              required
            />
          </div>

          {/* File Upload */}
          <div>
            <label className="block mb-2 text-gray-700 font-medium">
              Upload Proof
            </label>
            <div
              onClick={openFileDialog}
              className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-xl cursor-pointer hover:bg-gray-50 transition"
            >
              <Upload className="w-10 h-10 mb-2 text-blue-500" />
              <span className="text-gray-500">
                {file ? "File selected" : "Click or drag file here"}
              </span>
              <input
                type="file"
                name="proof"
                accept=".jpg,.png,.pdf"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
            {file && (
              <p className="mt-3 text-green-600 flex items-center gap-2">
                <FileText className="w-4 h-4" /> {file.name}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:opacity-90 transition disabled:opacity-50"
          >
            {loading ? "Uploading..." : "Submit Proof"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UploadProof;

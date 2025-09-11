import React, { useState, useEffect } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import mitLogo from "../../assets/mit_logo.png";
import axios from "axios";

const Student = () => {
  const { user, logout } = useAuth(); // user contains token
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // For attendance form
  const [reason, setReason] = useState("Medical");
  const [file, setFile] = useState(null);
  const [submitMsg, setSubmitMsg] = useState("");
  const [showForm, setShowForm] = useState(false); // Toggle form visibility

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const token = user?.token || localStorage.getItem("token");
        if (!token) throw new Error("No token found, please login again");

        const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.message || "Failed to fetch student data");
        }

        const data = await res.json();
        setStudent({ ...data }); // force new object reference

        // alert(`Student data fetched successfully for ${data.firstName} ${data.lastName}`);
      } catch (err) {
        console.error(err);
        setError(err.message);
        setStudent(null);
      } finally {
        setLoading(false);
      }
    };

    fetchStudent();
  }, [user]);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  if (!file) {
    alert("Please upload a document as proof.");
    return;
  }

  if (!student?.studentId) {
    alert("Student ID missing, please re-login");
    return;
  }

  const token = user?.token || localStorage.getItem("token");
  const formData = new FormData();
  formData.append("studentId", student.studentId);
  formData.append("reason", reason);
  formData.append("proof", file);

  for (let [key, value] of formData.entries()) {
    console.log(key, value);
  }

  try {
    const res = await axios.post(
      `${import.meta.env.VITE_API_URL}/attendance/submit-proof`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          
        },
      }
    );

    setSubmitMsg(res.data.message || "Proof submitted successfully!");
    setFile(null);
  } catch (err) {
    console.error(err.response?.data || err.message);
    setSubmitMsg(
      `Error: ${err.response?.data?.message || "Failed to submit proof"}`
    );
  }
};

  // Add this debug log
  console.log("Student state in Student.jsx:", student);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        {/* MIT Logo */}
        <div className="flex justify-center mb-6">
          <img src={mitLogo} alt="MIT Logo" className="h-20 w-auto" />
        </div>

        {loading ? (
          <p className="text-center mt-10">Loading student data...</p>
        ) : error ? (
          <p className="text-center mt-10 text-red-600">{error}</p>
        ) : student ? (
          <> 
            {/* Student Card */}
            <div className="bg-white shadow-lg rounded-xl overflow-hidden mb-6">
              <div className="bg-blue-600 p-6 text-white text-center">
                <h1 className="text-2xl font-bold">{student.firstName} {student.lastName}</h1>
                <p className="mt-1 text-sm">Department: {student.department || "N/A"}</p>
                <p className="mt-1 text-sm">Student ID: {student.studentId || "N/A"}</p>
                <p className="mt-1 text-sm">Attendance: {student.attendance}%</p>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-600 font-semibold">Email</p>
                    <p className="text-gray-800">{student.email}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 font-semibold">Role</p>
                    <p className="text-gray-800 capitalize">{student.role}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Show Form Button if attendance < 75% */}
            {typeof student.attendance === "number" && student.attendance < 75 && (
              <div className="mb-6 text-center">
                <button
                  onClick={() => setShowForm(!showForm)}
                  className="bg-yellow-500 text-white py-2 px-6 rounded-lg shadow hover:bg-yellow-600 transition duration-200"
                >
                  {showForm ? "Hide Attendance Form" : "Show Attendance Form"}
                </button>
              </div>
            )}

            {/* Attendance form */}
            {showForm && typeof student.attendance === "number" && student.attendance < 75 && (
              <div className="bg-white shadow-lg rounded-xl p-6">
                <h2 className="text-xl font-bold mb-4 text-red-600">
                  Your attendance is below 75%
                </h2>
                <p className="mb-4 text-gray-700">
                  Please provide a reason and upload proof to explain your low attendance.
                </p>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Reason</label>
                    <select
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="w-full border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Medical">Medical</option>
                      <option value="Affidavit">Affidavit</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Upload Document</label>
                    <input
                      type="file"
                      onChange={handleFileChange}
                      className="w-full border-gray-300 rounded-lg p-2"
                      accept=".pdf,.jpg,.png"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-blue-600 text-white py-2 px-6 rounded-lg shadow hover:bg-blue-700 transition duration-200"
                  >
                    Submit Proof
                  </button>
                  {submitMsg && <p className="text-green-600 mt-2">{submitMsg}</p>}
                </form>
              </div>
            )}

            
          </>
        ) : (
          <p className="text-center mt-10 text-red-600">Failed to load student data.</p>
        )}

        {/* Logout Button */}
        <div className="text-center mt-6">
          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
            className="bg-red-600 text-white py-2 px-6 rounded-lg shadow hover:bg-red-700 transition duration-200"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Student;
